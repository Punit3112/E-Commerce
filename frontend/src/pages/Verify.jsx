import { useContext, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ShopContext } from '../context/ShopContext'

const Verify = () => {
  const { backendUrl, token, clearCart } = useContext(ShopContext)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const handled = useRef(false)
  const [message, setMessage] = useState('Verifying payment...')

  useEffect(() => {
    if (handled.current) return
    handled.current = true

    const sessionId = searchParams.get('session_id')
    const orderId = searchParams.get('orderId')
    const cancelled = searchParams.get('cancelled') === 'true'

    if (!token) {
      navigate('/login')
      return
    }
    if (!backendUrl || !sessionId || !orderId) {
      setMessage('This payment verification link is invalid.')
      return
    }

    const processPayment = async () => {
      try {
        const endpoint = cancelled
          ? '/api/order/stripe/cancel'
          : '/api/order/stripe/verify'
        const response = await axios.post(
          `${backendUrl}${endpoint}`,
          { sessionId, orderId },
          { headers: { Authorization: `Bearer ${token}` } }
        )

        if (!response.data?.success) {
          throw new Error(response.data?.message || 'Unable to process Stripe checkout')
        }

        if (cancelled) {
          toast.info('Payment cancelled')
          navigate('/cart')
          return
        }

        clearCart()
        toast.success(response.data.message || 'Payment verified')
        navigate('/orders')
      } catch (error) {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          'Unable to process Stripe checkout'
        setMessage(errorMessage)
        toast.error(errorMessage)
      }
    }

    processPayment()
  }, [backendUrl, clearCart, navigate, searchParams, token])

  return (
    <div className="border-t py-20 text-center">
      <p role="status" className="text-gray-700">{message}</p>
    </div>
  )
}

export default Verify
