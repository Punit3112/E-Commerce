import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'

const Order = () => {
  const { backendUrl, currency, token } = useContext(ShopContext)
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [trackingOrderId, setTrackingOrderId] = useState('')

  useEffect(() => {
    if (!token) {
      setOrders([])
      setIsLoading(false)
      return
    }

    if (!backendUrl) {
      const message = 'VITE_BACKEND_URL is not configured'
      setLoadError(message)
      toast.error(message)
      setIsLoading(false)
      return
    }

    const controller = new AbortController()

    const fetchOrders = async () => {
      setIsLoading(true)
      setLoadError('')

      try {
        const response = await axios.post(
          `${backendUrl}/api/order/userorders`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal
          }
        )

        if (!response.data?.success || !Array.isArray(response.data.orders)) {
          throw new Error(response.data?.message || 'Unable to load orders')
        }

        setOrders(response.data.orders)
      } catch (error) {
        if (axios.isCancel(error)) return

        const message =
          error.response?.data?.message || error.message || 'Unable to load orders'
        setLoadError(message)
        toast.error(message)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    fetchOrders()
    return () => controller.abort()
  }, [backendUrl, token])

  const getDisplayStatus = (status) => {
    if (status === 'Order Placed') return 'Ready to ship'
    return status || 'Processing'
  }

  const getPaymentMethod = (method) => {
    const labels = {
      cod: 'COD',
      stripe: 'Stripe',
      razorpay: 'Razorpay'
    }
    return labels[method?.toLowerCase()] || method || 'Unknown'
  }

  const getOrderDate = (date) => {
    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) return ''

    return `${parsedDate.getDate()}, ${parsedDate.toLocaleDateString('en-US', {
      month: 'short'
    })}, ${parsedDate.getFullYear()}`
  }

  const displayOrders = orders.filter(
    (order) => order.paymentMethod === 'cod' || order.payment
  )

  const trackOrder = async (orderId) => {
    if (!backendUrl) {
      toast.error('VITE_BACKEND_URL is not configured')
      return
    }

    setTrackingOrderId(orderId)
    try {
      const response = await axios.post(
        `${backendUrl}/api/order/userorders`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (!response.data?.success || !Array.isArray(response.data.orders)) {
        throw new Error(response.data?.message || 'Unable to refresh order status')
      }

      setOrders(response.data.orders)
      const latestOrder = response.data.orders.find(
        (order) => order._id === orderId
      )

      if (!latestOrder) {
        throw new Error('Order not found')
      }

      toast.info(`Current order status: ${getDisplayStatus(latestOrder.status)}`)
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Unable to refresh order status'
      )
    } finally {
      setTrackingOrderId('')
    }
  }

  return (
    <div className="border-t pt-16">
      <div className="text-2xl">
        <Title title1="MY" title2="ORDERS" />
      </div>

      {!token ? (
        <p className="text-gray-600">
          Please <Link to="/login" className="underline">sign in</Link> to view your orders.
        </p>
      ) : isLoading ? (
        <p role="status">Loading your orders...</p>
      ) : loadError ? (
        <p role="alert">{loadError}</p>
      ) : displayOrders.length === 0 ? (
        <p className="text-gray-600">You haven&apos;t placed any orders yet.</p>
      ) : (
        <div className="border-t">
          {displayOrders.flatMap((order) =>
            (Array.isArray(order.items) ? order.items : []).map((item, index) => {
              const status = getDisplayStatus(order.status)

              return (
                <div
                  key={`${order._id}-${item.productId}-${index}`}
                  className="grid grid-cols-1 items-center gap-4 border-b py-4 text-sm text-gray-700 sm:grid-cols-[minmax(0,2fr)_minmax(150px,1fr)_112px]"
                >
                  <div className="flex min-w-0 items-start gap-5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-[84px] w-[72px] shrink-0 bg-gray-100 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-medium sm:text-base">{item.name}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-600">
                        <p className="text-base text-gray-800">
                          {currency}{Number(item.price).toFixed(2)}
                        </p>
                        <p>Quantity: {item.quantity}</p>
                        {item.size && <p>Size: {item.size}</p>}
                      </div>
                      <p className="mt-2 text-gray-500">Date: {getOrderDate(order.date)}</p>
                      <p className="mt-1 text-gray-500">
                        Payment: {getPaymentMethod(order.paymentMethod)}
                      </p>
                    </div>
                  </div>

                  <p className="flex items-center gap-2 text-gray-600">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        order.status === 'Cancelled'
                          ? 'bg-red-500'
                          : order.status === 'Delivered'
                            ? 'bg-gray-400'
                            : 'bg-green-500'
                      }`}
                    />
                    {status}
                  </p>

                  <button
                    type="button"
                    className="w-fit border border-gray-200 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60 sm:justify-self-end sm:text-sm"
                    disabled={trackingOrderId === order._id}
                    onClick={() => trackOrder(order._id)}
                  >
                    {trackingOrderId === order._id ? 'Checking...' : 'Track Order'}
                  </button>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}

export default Order
