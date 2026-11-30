import mongoose from 'mongoose'
import productModel from '../models/productModel.js'
import userModel from '../models/userModel.js'

const getCartData = (cartData) =>
  cartData && typeof cartData === 'object' && !Array.isArray(cartData)
    ? { ...cartData }
    : {}

const isValidSize = (product, size) => {
  const productSizes = Array.isArray(product.sizes) ? product.sizes : []
  return productSizes.length === 0 ? size === '' : productSizes.includes(size)
}

const getUserCart = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId).select('cartData')
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    return res.json({ success: true, cartData: getCartData(user.cartData) })
  } catch (error) {
    console.error('Unable to load user cart:', error)
    return res.status(500).json({ success: false, message: 'Unable to load cart' })
  }
}

const addToCart = async (req, res) => {
  const { itemId, size = '' } = req.body ?? {}
  if (typeof itemId !== 'string' || !mongoose.isValidObjectId(itemId) || typeof size !== 'string') {
    return res.status(400).json({ success: false, message: 'A valid product and size are required' })
  }

  try {
    const [user, product] = await Promise.all([
      userModel.findById(req.userId).select('cartData'),
      productModel.findById(itemId).select('sizes')
    ])

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }
    if (!isValidSize(product, size)) {
      return res.status(400).json({ success: false, message: 'Invalid product size' })
    }

    const cartData = getCartData(user.cartData)
    const itemSizes =
      cartData[itemId] && typeof cartData[itemId] === 'object' && !Array.isArray(cartData[itemId])
        ? { ...cartData[itemId] }
        : {}
    const currentQuantity = Number(itemSizes[size] ?? 0)
    itemSizes[size] = (Number.isSafeInteger(currentQuantity) && currentQuantity > 0
      ? currentQuantity
      : 0) + 1
    cartData[itemId] = itemSizes

    await userModel.updateOne({ _id: req.userId }, { $set: { cartData } })
    return res.json({ success: true, message: 'Added to cart' })
  } catch (error) {
    console.error('Unable to add item to cart:', error)
    return res.status(500).json({ success: false, message: 'Unable to add item to cart' })
  }
}

const updateCart = async (req, res) => {
  const { itemId, size = '', quantity } = req.body ?? {}
  if (
    typeof itemId !== 'string' ||
    !mongoose.isValidObjectId(itemId) ||
    typeof size !== 'string' ||
    !Number.isSafeInteger(quantity) ||
    quantity < 0
  ) {
    return res.status(400).json({ success: false, message: 'Invalid cart item or quantity' })
  }

  try {
    const user = await userModel.findById(req.userId).select('cartData')
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    if (quantity > 0) {
      const product = await productModel.findById(itemId).select('sizes')
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' })
      }
      if (!isValidSize(product, size)) {
        return res.status(400).json({ success: false, message: 'Invalid product size' })
      }
    }

    const cartData = getCartData(user.cartData)
    const itemSizes =
      cartData[itemId] && typeof cartData[itemId] === 'object' && !Array.isArray(cartData[itemId])
        ? { ...cartData[itemId] }
        : {}

    if (quantity === 0) {
      delete itemSizes[size]
      if (Object.keys(itemSizes).length === 0) {
        delete cartData[itemId]
      } else {
        cartData[itemId] = itemSizes
      }
    } else {
      itemSizes[size] = quantity
      cartData[itemId] = itemSizes
    }

    await userModel.updateOne({ _id: req.userId }, { $set: { cartData } })
    return res.json({ success: true, message: quantity === 0 ? 'Removed from cart' : 'Cart updated' })
  } catch (error) {
    console.error('Unable to update user cart:', error)
    return res.status(500).json({ success: false, message: 'Unable to update cart' })
  }
}

export { getUserCart, addToCart, updateCart }
