import React, { useContext, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import Title from '../components/Title'
import CartTotal from '../components/CartTotal'
import { assets } from '../assets/assets'
import { ShopContext } from '../context/ShopContext'

const loadRazorpayScript = () => new Promise((resolve) => {
  if (window.Razorpay) {
    resolve(true)
    return
  }

  const script = document.createElement('script')
  script.src = 'https://checkout.razorpay.com/v1/checkout.js'
  script.onload = () => resolve(true)
  script.onerror = () => resolve(false)
  document.body.appendChild(script)
})

const PlaceOrder = () => {
  const { cartItems, clearCart, backendUrl, token } = useContext(ShopContext)
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: ''
  })
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inputClassName = 'w-full rounded border border-gray-300 px-3.5 py-1.5'

  const onChangeHandler = (event) => {
    const { name, value } = event.target
    setFormData((currentData) => ({ ...currentData, [name]: value }))
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault()

    if (!token) {
      toast.error('Please sign in before placing an order')
      navigate('/login')
      return
    }
    if (!backendUrl) {
      toast.error('VITE_BACKEND_URL is not configured')
      return
    }
    if (cartItems.length === 0) {
      toast.error('Your cart is empty')
      navigate('/cart')
      return
    }
    if (!['cod', 'stripe', 'razorpay'].includes(paymentMethod)) {
      toast.error('Invalid payment method')
      return
    }

    setIsSubmitting(true)
    try {
      if (paymentMethod === 'stripe') {
        const response = await axios.post(
          `${backendUrl}/api/order/stripe/place`,
          { address: formData },
          { headers: { Authorization: `Bearer ${token}` } }
        )

        if (!response.data?.success || !response.data.sessionUrl) {
          toast.error(response.data?.message || 'Unable to start Stripe checkout')
          return
        }

        window.location.assign(response.data.sessionUrl)
        return
      }

      if (paymentMethod === 'razorpay') {
        const response = await axios.post(
          `${backendUrl}/api/order/razorpay/place`,
          { address: formData },
          { headers: { Authorization: `Bearer ${token}` } }
        )

        if (
          !response.data?.success ||
          !response.data.keyId ||
          !response.data.razorpayOrder?.id
        ) {
          toast.error(response.data?.message || 'Unable to start Razorpay checkout')
          return
        }

        const scriptLoaded = await loadRazorpayScript()
        if (!scriptLoaded) {
          toast.error('Unable to load Razorpay checkout')
          return
        }

        const checkout = new window.Razorpay({
          key: response.data.keyId,
          amount: response.data.razorpayOrder.amount,
          currency: response.data.razorpayOrder.currency,
          name: 'Forever',
          description: 'Order payment',
          order_id: response.data.razorpayOrder.id,
          prefill: {
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            email: formData.email,
            contact: formData.phone
          },
          handler: async (paymentResponse) => {
            try {
              const verificationResponse = await axios.post(
                `${backendUrl}/api/order/razorpay/verify`,
                { orderId: response.data.orderId, ...paymentResponse },
                { headers: { Authorization: `Bearer ${token}` } }
              )

              if (!verificationResponse.data?.success) {
                throw new Error(
                  verificationResponse.data?.message ||
                  'Unable to verify Razorpay payment'
                )
              }

              clearCart()
              toast.success(verificationResponse.data.message || 'Payment verified')
              navigate('/orders')
            } catch (error) {
              toast.error(
                error.response?.data?.message ||
                error.message ||
                'Unable to verify Razorpay payment'
              )
            }
          },
          modal: {
            ondismiss: () => toast.info('Razorpay checkout was closed')
          },
          theme: { color: '#000000' }
        })

        checkout.on('payment.failed', (event) => {
          toast.error(
            event.error?.description || 'Razorpay payment failed'
          )
        })
        checkout.open()
        return
      }

      const response = await axios.post(
        `${backendUrl}/api/order/place`,
        { address: formData, paymentMethod },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (!response.data?.success) {
        toast.error(response.data?.message || 'Unable to place order')
        return
      }

      clearCart()
      toast.success(response.data.message || 'Order placed successfully')
      navigate('/orders')
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Unable to place order'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex min-h-[80vh] flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:pt-14"
    >
      <div className="flex w-full flex-col gap-4 sm:max-w-[480px]">
        <div className="my-3 text-xl sm:text-2xl">
          <Title title1="DELIVERY" title2="INFORMATION" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClassName} type="text" name="firstName" placeholder="First name" aria-label="First name" value={formData.firstName} onChange={onChangeHandler} required />
          <input className={inputClassName} type="text" name="lastName" placeholder="Last name" aria-label="Last name" value={formData.lastName} onChange={onChangeHandler} required />
        </div>
        <input className={inputClassName} type="email" name="email" placeholder="Email address" aria-label="Email address" value={formData.email} onChange={onChangeHandler} required />
        <input className={inputClassName} type="text" name="street" placeholder="Street" aria-label="Street" value={formData.street} onChange={onChangeHandler} required />
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClassName} type="text" name="city" placeholder="City" aria-label="City" value={formData.city} onChange={onChangeHandler} required />
          <input className={inputClassName} type="text" name="state" placeholder="State" aria-label="State" value={formData.state} onChange={onChangeHandler} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClassName} type="text" name="zipcode" placeholder="Zipcode" aria-label="Zipcode" value={formData.zipcode} onChange={onChangeHandler} required />
          <input className={inputClassName} type="text" name="country" placeholder="Country" aria-label="Country" value={formData.country} onChange={onChangeHandler} required />
        </div>
        <input className={inputClassName} type="tel" name="phone" placeholder="Phone" aria-label="Phone" value={formData.phone} onChange={onChangeHandler} required />
      </div>

      <div className="mt-8">
        <div className="mt-8 min-w-80">
          <CartTotal />
        </div>
        <div className="mt-12">
          <div className="mb-3 text-xl sm:text-2xl">
            <Title title1="PAYMENT" title2="METHOD" />
          </div>
          <div className="flex flex-col gap-3 lg:flex-row">
            <label
              className="flex cursor-pointer items-center gap-3 border px-3 py-2"
            >
              <input
                className="sr-only"
                type="radio"
                name="paymentMethod"
                value="stripe"
                checked={paymentMethod === 'stripe'}
                onChange={() => setPaymentMethod('stripe')}
              />
              <span className={`h-3.5 w-3.5 rounded-full border ${paymentMethod === 'stripe' ? 'bg-green-400' : ''}`} />
              <img className="mx-1 h-5" src={assets.stripe_logo} alt="Stripe" />
            </label>
            <label className="flex cursor-pointer items-center gap-3 border px-3 py-2">
              <input
                className="sr-only"
                type="radio"
                name="paymentMethod"
                value="razorpay"
                checked={paymentMethod === 'razorpay'}
                onChange={() => setPaymentMethod('razorpay')}
              />
              <span className={`h-3.5 w-3.5 rounded-full border ${paymentMethod === 'razorpay' ? 'bg-green-400' : ''}`} />
              <img className="mx-1 h-5" src={assets.razorpay_logo} alt="Razorpay" />
            </label>
            <label className="flex cursor-pointer items-center gap-3 border px-3 py-2">
              <input
                className="sr-only"
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
              />
              <span className={`h-3.5 w-3.5 rounded-full border ${paymentMethod === 'cod' ? 'bg-green-400' : ''}`} />
              <span className="mx-4 whitespace-nowrap text-sm font-medium text-gray-500">CASH ON DELIVERY</span>
            </label>
          </div>
          <p className="mt-2 text-xs text-gray-500">Online payments are securely processed by Stripe or Razorpay.</p>
        </div>
        <div className="mt-8 w-full text-end">
          <button
            type="submit"
            disabled={isSubmitting || cartItems.length === 0}
            className="bg-black px-16 py-3 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default PlaceOrder