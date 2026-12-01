import mongoose from 'mongoose'
import { createHmac, timingSafeEqual } from 'node:crypto'
import Razorpay from 'razorpay'
import Stripe from 'stripe'
import orderModel from '../models/orderModel.js'
import productModel from '../models/productModel.js'
import userModel from '../models/userModel.js'

const deliveryFee = 10
const addressFields = [
  'firstName',
  'lastName',
  'email',
  'street',
  'city',
  'state',
  'zipcode',
  'country',
  'phone'
]
const orderStatuses = [
  'Order Placed',
  'Packing',
  'Shipped',
  'Out for delivery',
  'Delivered',
  'Cancelled'
]

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) return null
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) return null

  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret
  }
}

const validateAddress = (submittedAddress) => {
  if (!submittedAddress || typeof submittedAddress !== 'object' || Array.isArray(submittedAddress)) {
    return { error: 'Delivery address is required' }
  }

  const address = {}
  for (const field of addressFields) {
    const value = submittedAddress[field]
    if (typeof value !== 'string' || !value.trim()) {
      return { error: `A valid ${field} is required` }
    }
    address[field] = value.trim()
  }
  return { address }
}

const buildOrderData = async (userId) => {
  const user = await userModel.findById(userId).select('cartData')
  if (!user) return { error: 'User not found', status: 404 }

  const cartData =
    user.cartData && typeof user.cartData === 'object' && !Array.isArray(user.cartData)
      ? user.cartData
      : {}
  const cartLines = []

  for (const [productId, sizes] of Object.entries(cartData)) {
    if (!mongoose.isValidObjectId(productId) || !sizes || typeof sizes !== 'object' || Array.isArray(sizes)) {
      return { error: 'The cart contains invalid items', status: 409 }
    }

    for (const [size, quantity] of Object.entries(sizes)) {
      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        return { error: 'The cart contains an invalid quantity', status: 409 }
      }
      cartLines.push({ productId, size, quantity })
    }
  }

  if (cartLines.length === 0) return { error: 'Your cart is empty', status: 400 }

  const productIds = [...new Set(cartLines.map((item) => item.productId))]
  const products = await productModel.find({ _id: { $in: productIds } }).lean()
  const productsById = new Map(products.map((product) => [product._id.toString(), product]))

  if (products.length !== productIds.length) {
    return { error: 'A product in your cart is no longer available', status: 409 }
  }

  const items = []
  for (const cartLine of cartLines) {
    const product = productsById.get(cartLine.productId)
    const productSizes = Array.isArray(product.sizes) ? product.sizes : []
    if (
      (productSizes.length === 0 && cartLine.size !== '') ||
      (productSizes.length > 0 && !productSizes.includes(cartLine.size))
    ) {
      return {
        error: `${product.name} is no longer available in size ${cartLine.size || 'N/A'}`,
        status: 409
      }
    }

    items.push({
      productId: product._id,
      name: product.name,
      image: product.image[0],
      price: product.price,
      quantity: cartLine.quantity,
      size: cartLine.size
    })
  }

  const amount = items.reduce(
    (total, item) => total + item.price * item.quantity,
    deliveryFee
  )
  return { items, amount }
}

const placeOrder = async (req, res) => {
  const { address: submittedAddress, paymentMethod } = req.body ?? {}
  if (paymentMethod !== 'cod') {
    return res.status(400).json({
      success: false,
      message: 'Invalid payment method'
    })
  }

  const addressResult = validateAddress(submittedAddress)
  if (addressResult.error) {
    return res.status(400).json({ success: false, message: addressResult.error })
  }

  try {
    const orderData = await buildOrderData(req.userId)
    if (orderData.error) {
      return res.status(orderData.status || 400).json({
        success: false,
        message: orderData.error
      })
    }

    const order = await orderModel.create({
      userId: req.userId,
      items: orderData.items,
      amount: orderData.amount,
      address: addressResult.address,
      paymentMethod,
      payment: false,
      date: Date.now()
    })

    await userModel.updateOne({ _id: req.userId }, { $set: { cartData: {} } })
    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order
    })
  } catch (error) {
    console.error('Unable to place order:', error)
    return res.status(500).json({ success: false, message: 'Unable to place order' })
  }
}

const placeOrderStripe = async (req, res) => {
  const { address: submittedAddress } = req.body ?? {}
  const addressResult = validateAddress(submittedAddress)
  if (addressResult.error) {
    return res.status(400).json({ success: false, message: addressResult.error })
  }

  const stripe = getStripe()
  if (!stripe) {
    return res.status(503).json({
      success: false,
      message: 'Stripe is not configured on the server'
    })
  }

  let pendingOrderId = null

  try {
    const orderData = await buildOrderData(req.userId)
    if (orderData.error) {
      return res.status(orderData.status || 400).json({
        success: false,
        message: orderData.error
      })
    }

    const order = await orderModel.create({
      userId: req.userId,
      items: orderData.items,
      amount: orderData.amount,
      address: addressResult.address,
      paymentMethod: 'stripe',
      payment: false,
      status: 'Pending Payment',
      date: Date.now()
    })
    pendingOrderId = order._id

    const lineItems = orderData.items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.size ? `${item.name} - ${item.size}` : item.name,
          images: item.image ? [item.image] : []
        },
        unit_amount: Math.round(Number(item.price) * 100)
      },
      quantity: item.quantity
    }))

    lineItems.push({
      price_data: {
        currency: 'usd',
        product_data: { name: 'Delivery Charges' },
        unit_amount: deliveryFee * 100
      },
      quantity: 1
    })

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:4200').replace(/\/$/, '')
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      allowed_payment_method_types: ['card'],
      line_items: lineItems,
      success_url: `${frontendUrl}/verify?session_id={CHECKOUT_SESSION_ID}&orderId=${order._id}`,
      cancel_url: `${frontendUrl}/verify?session_id={CHECKOUT_SESSION_ID}&orderId=${order._id}&cancelled=true`,
      metadata: {
        orderId: order._id.toString(),
        userId: req.userId
      },
      customer_email: addressResult.address.email
    })

    return res.status(201).json({
      success: true,
      sessionUrl: session.url,
      orderId: order._id
    })
  } catch (error) {
    if (pendingOrderId) {
      await orderModel.deleteOne({
        _id: pendingOrderId,
        userId: req.userId,
        paymentMethod: 'stripe',
        payment: false
      })
    }
    console.error('Unable to create Stripe checkout:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to start Stripe checkout'
    })
  }
}

const verifyStripe = async (req, res) => {
  const { sessionId, orderId } = req.body ?? {}
  if (
    typeof sessionId !== 'string' ||
    !sessionId ||
    !mongoose.isValidObjectId(orderId)
  ) {
    return res.status(400).json({ success: false, message: 'Invalid Stripe session or order id' })
  }

  const stripe = getStripe()
  if (!stripe) {
    return res.status(503).json({ success: false, message: 'Stripe is not configured on the server' })
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (
      session.payment_status !== 'paid' ||
      session.metadata?.orderId !== orderId ||
      session.metadata?.userId !== req.userId
    ) {
      return res.status(409).json({
        success: false,
        message: 'Payment could not be verified'
      })
    }

    const order = await orderModel.findOne({
      _id: orderId,
      userId: req.userId,
      paymentMethod: 'stripe'
    })
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }
    if (session.amount_total !== Math.round(order.amount * 100)) {
      return res.status(409).json({
        success: false,
        message: 'Payment amount does not match the order'
      })
    }

    if (!order.payment) {
      order.payment = true
      order.status = 'Order Placed'
      await order.save()
      await userModel.updateOne({ _id: req.userId }, { $set: { cartData: {} } })
    }

    return res.json({
      success: true,
      message: 'Payment verified successfully',
      order
    })
  } catch (error) {
    console.error('Unable to verify Stripe payment:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to verify payment'
    })
  }
}

const cancelStripe = async (req, res) => {
  const { sessionId, orderId } = req.body ?? {}
  if (
    typeof sessionId !== 'string' ||
    !sessionId ||
    !mongoose.isValidObjectId(orderId)
  ) {
    return res.status(400).json({ success: false, message: 'Invalid Stripe session or order id' })
  }

  const stripe = getStripe()
  if (!stripe) {
    return res.status(503).json({ success: false, message: 'Stripe is not configured on the server' })
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (
      session.metadata?.orderId !== orderId ||
      session.metadata?.userId !== req.userId
    ) {
      return res.status(403).json({ success: false, message: 'Invalid Stripe session' })
    }

    await orderModel.deleteOne({
      _id: orderId,
      userId: req.userId,
      paymentMethod: 'stripe',
      payment: false
    })
    return res.json({ success: true, message: 'Stripe checkout cancelled' })
  } catch (error) {
    console.error('Unable to cancel Stripe checkout:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to cancel checkout'
    })
  }
}

const placeOrderRazorpay = async (req, res) => {
  const { address: submittedAddress } = req.body ?? {}
  const addressResult = validateAddress(submittedAddress)
  if (addressResult.error) {
    return res.status(400).json({ success: false, message: addressResult.error })
  }

  const razorpay = getRazorpay()
  if (!razorpay) {
    return res.status(503).json({
      success: false,
      message: 'Razorpay is not configured on the server'
    })
  }

  let pendingOrderId = null

  try {
    const orderData = await buildOrderData(req.userId)
    if (orderData.error) {
      return res.status(orderData.status || 400).json({
        success: false,
        message: orderData.error
      })
    }

    const order = await orderModel.create({
      userId: req.userId,
      items: orderData.items,
      amount: orderData.amount,
      address: addressResult.address,
      paymentMethod: 'razorpay',
      payment: false,
      status: 'Pending Payment',
      date: Date.now()
    })
    pendingOrderId = order._id

    const razorpayOrder = await razorpay.client.orders.create({
      amount: Math.round(orderData.amount * 100),
      currency: 'USD',
      receipt: order._id.toString(),
      notes: {
        orderId: order._id.toString(),
        userId: req.userId
      }
    })

    order.razorpayOrderId = razorpayOrder.id
    await order.save()

    return res.status(201).json({
      success: true,
      keyId: razorpay.keyId,
      orderId: order._id,
      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency
      }
    })
  } catch (error) {
    if (pendingOrderId) {
      await orderModel.deleteOne({
        _id: pendingOrderId,
        userId: req.userId,
        paymentMethod: 'razorpay',
        payment: false
      })
    }
    console.error('Unable to create Razorpay checkout:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to start Razorpay checkout'
    })
  }
}

const verifyRazorpay = async (req, res) => {
  const {
    orderId,
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    razorpay_signature: razorpaySignature
  } = req.body ?? {}

  if (
    !mongoose.isValidObjectId(orderId) ||
    typeof razorpayOrderId !== 'string' ||
    typeof razorpayPaymentId !== 'string' ||
    typeof razorpaySignature !== 'string'
  ) {
    return res.status(400).json({ success: false, message: 'Invalid Razorpay payment details' })
  }

  const razorpay = getRazorpay()
  if (!razorpay) {
    return res.status(503).json({
      success: false,
      message: 'Razorpay is not configured on the server'
    })
  }

  try {
    const expectedSignature = createHmac('sha256', razorpay.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex')
    const expectedSignatureBuffer = Buffer.from(expectedSignature)
    const providedSignatureBuffer = Buffer.from(razorpaySignature)

    if (
      expectedSignatureBuffer.length !== providedSignatureBuffer.length ||
      !timingSafeEqual(expectedSignatureBuffer, providedSignatureBuffer)
    ) {
      return res.status(409).json({ success: false, message: 'Razorpay signature verification failed' })
    }

    const order = await orderModel.findOne({
      _id: orderId,
      userId: req.userId,
      paymentMethod: 'razorpay',
      razorpayOrderId
    })
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    const expectedAmount = Math.round(order.amount * 100)
    let payment = await razorpay.client.payments.fetch(razorpayPaymentId)
    if (
      payment.order_id !== razorpayOrderId ||
      payment.amount !== expectedAmount ||
      payment.currency?.toUpperCase() !== 'USD' ||
      !['authorized', 'captured'].includes(payment.status)
    ) {
      return res.status(409).json({
        success: false,
        message: 'Razorpay payment does not match this order'
      })
    }

    if (payment.status === 'authorized' && !payment.captured) {
      payment = await razorpay.client.payments.capture(
        razorpayPaymentId,
        expectedAmount,
        'USD'
      )
    }

    if (payment.status !== 'captured' || !payment.captured) {
      return res.status(409).json({
        success: false,
        message: 'Razorpay payment has not been captured'
      })
    }

    if (!order.payment) {
      order.payment = true
      order.status = 'Order Placed'
      await order.save()
      await userModel.updateOne({ _id: req.userId }, { $set: { cartData: {} } })
    }

    return res.json({
      success: true,
      message: 'Payment verified successfully',
      order
    })
  } catch (error) {
    console.error('Unable to verify Razorpay payment:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to verify Razorpay payment'
    })
  }
}

const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({}).sort({ date: -1 }).lean()
    return res.json({ success: true, orders })
  } catch (error) {
    console.error('Unable to load orders:', error)
    return res.status(500).json({ success: false, message: 'Unable to load orders' })
  }
}

const userOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({
      userId: req.userId,
      $or: [
        { paymentMethod: 'cod' },
        { payment: true }
      ]
    }).sort({ date: -1 }).lean()
    return res.json({ success: true, orders })
  } catch (error) {
    console.error('Unable to load user orders:', error)
    return res.status(500).json({ success: false, message: 'Unable to load orders' })
  }
}

const updateStatus = async (req, res) => {
  const { orderId, status } = req.body ?? {}
  if (!mongoose.isValidObjectId(orderId) || !orderStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'A valid order id and status are required' })
  }

  try {
    const order = await orderModel.findById(orderId)
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }
    if (order.paymentMethod !== 'cod' && !order.payment) {
      return res.status(409).json({
        success: false,
        message: 'Cannot update an order before online payment is confirmed'
      })
    }

    order.status = status
    await order.save()

    return res.json({ success: true, message: 'Order status updated', order })
  } catch (error) {
    console.error('Unable to update order status:', error)
    return res.status(500).json({ success: false, message: 'Unable to update order status' })
  }
}

export {
  placeOrder,
  placeOrderStripe,
  verifyStripe,
  cancelStripe,
  placeOrderRazorpay,
  verifyRazorpay,
  allOrders,
  userOrders,
  updateStatus
}
