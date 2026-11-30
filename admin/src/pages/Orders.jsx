import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { backendUrl } from '../App'
import { assets } from '../assets/assets'

const orderStatuses = [
  'Order Placed',
  'Packing',
  'Shipped',
  'Out for delivery',
  'Delivered',
  'Cancelled'
]

const formatDate = (date) => {
  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime())
    ? 'Unknown date'
    : parsedDate.toLocaleDateString('en-US')
}

const formatAmount = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(Number(amount))

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [updatingIds, setUpdatingIds] = useState(() => new Set())

  useEffect(() => {
    const controller = new AbortController()

    const fetchOrders = async () => {
      if (!backendUrl) {
        const message = 'VITE_BACKEND_URL is not configured'
        setLoadError(message)
        toast.error(message)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setLoadError('')

      try {
        const response = await axios.post(
          `${backendUrl}/api/order/list`,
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
  }, [token])

  const updateOrderStatus = async (orderId, status) => {
    if (!backendUrl) {
      toast.error('VITE_BACKEND_URL is not configured')
      return
    }

    setUpdatingIds((currentIds) => new Set(currentIds).add(orderId))

    try {
      const response = await axios.post(
        `${backendUrl}/api/order/status`,
        { orderId, status },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (!response.data?.success || !response.data.order) {
        throw new Error(response.data?.message || 'Unable to update order status')
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      )
      toast.success(response.data.message || 'Order status updated')
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Unable to update order status'
      )
    } finally {
      setUpdatingIds((currentIds) => {
        const nextIds = new Set(currentIds)
        nextIds.delete(orderId)
        return nextIds
      })
    }
  }

  return (
    <div>
      <p className="mb-3">Order Page</p>

      {isLoading ? (
        <p role="status">Loading orders...</p>
      ) : loadError ? (
        <p role="alert">{loadError}</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => {
            const address = order.address || {}
            const items = Array.isArray(order.items) ? order.items : []
            const displayStatus =
              order.paymentMethod !== 'cod' && !order.payment
                ? 'Pending Payment'
                : order.status

            return (
              <article
                key={order._id}
                className="admin-order-card grid grid-cols-1 items-start gap-4 border border-gray-200 bg-white px-5 py-6 sm:px-7 sm:py-7"
              >
                <div className="flex h-11 w-11 items-center justify-center border border-gray-200">
                  <img
                    className="h-8 w-8 object-contain"
                    src={assets.parcel_icon}
                    alt=""
                  />
                </div>

                <div className="min-w-0">
                  <div className="mb-3">
                    {items.map((item, index) => (
                      <p key={`${item.productId}-${index}`} className="font-medium leading-5">
                        {item.name} x {item.quantity}
                        {item.size ? ` ${item.size}` : ''}
                      </p>
                    ))}
                  </div>
                  <p className="font-medium">
                    {address.firstName} {address.lastName}
                  </p>
                  <p>{address.street}</p>
                  <p>
                    {[address.city, address.state, address.country, address.zipcode]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  <p>{address.phone}</p>
                </div>

                <div className="space-y-1">
                  <p>Items : {items.length}</p>
                  <p>Method : {order.paymentMethod === 'cod' ? 'COD' : order.paymentMethod}</p>
                  <p>Payment : {order.payment ? 'Paid' : 'Pending'}</p>
                  <p>Date : {formatDate(order.date)}</p>
                </div>

                <p className="font-medium">{formatAmount(order.amount)}</p>

                <label className="sr-only" htmlFor={`order-status-${order._id}`}>
                  Status for order {order._id}
                </label>
                <select
                  id={`order-status-${order._id}`}
                  value={displayStatus}
                  disabled={
                    updatingIds.has(order._id) ||
                    (order.paymentMethod !== 'cod' && !order.payment)
                  }
                  title={
                    order.paymentMethod !== 'cod' && !order.payment
                      ? 'Status updates are unavailable until online payment is confirmed'
                      : undefined
                  }
                  onChange={(event) => updateOrderStatus(order._id, event.target.value)}
                  className="w-full cursor-pointer px-2 py-2 font-medium text-gray-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {displayStatus === 'Pending Payment' && (
                    <option value="Pending Payment">Pending Payment</option>
                  )}
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Orders
