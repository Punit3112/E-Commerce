import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { backendUrl } from '../App'

const List = ({ token }) => {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [deletingId, setDeletingId] = useState('')

  useEffect(() => {
    let isActive = true

    const fetchList = async () => {
      if (!backendUrl) {
        const message = 'VITE_BACKEND_URL is not configured'
        setListError(message)
        toast.error(message)
        setIsLoading(false)
        return
      }

      try {
        const response = await axios.get(`${backendUrl}/api/product/list`)

        if (!response.data?.success || !Array.isArray(response.data.products)) {
          throw new Error(response.data?.message || 'Unable to load products')
        }

        if (isActive) setProducts(response.data.products)
      } catch (error) {
        if (isActive) {
          const message =
            error.response?.data?.message || error.message || 'Unable to load products'
          setListError(message)
          toast.error(message)
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    fetchList()
    return () => {
      isActive = false
    }
  }, [])

  const handleRemove = async (product) => {
    if (!window.confirm(`Remove "${product.name}"?`)) return

    setDeletingId(product._id)
    try {
      const response = await axios.post(
        `${backendUrl}/api/product/remove`,
        { id: product._id },
        { headers: { Authorization: `Bearer ${token}` } },
      )

      if (!response.data?.success) {
        toast.error(response.data?.message || 'Unable to remove product')
        return
      }

      setProducts((currentProducts) =>
        currentProducts.filter((currentProduct) => currentProduct._id !== product._id),
      )
      toast.success(response.data.message || 'Product removed')
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Unable to remove product',
      )
    } finally {
      setDeletingId('')
    }
  }

  return (
    <>
      <p className="mb-2">All Products List</p>

      <div className="flex flex-col gap-2">
        <div className="hidden md:grid md:grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center gap-2 py-1 px-2 border border-gray-200 bg-gray-100 text-sm">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b className="text-center">Action</b>
        </div>

        {isLoading ? (
          <p role="status">Loading products...</p>
        ) : listError ? (
          <p role="alert">{listError}</p>
        ) : products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map((product) => (
            <div
              className="grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center gap-2 py-1 px-2 border border-gray-200 text-sm"
              key={product._id}
            >
              <div className="w-12 h-12 flex items-center justify-center">
                <img
                  className="max-w-full max-h-full object-contain"
                  src={product.image?.[0]}
                  alt={product.name}
                />
              </div>
              <p className="truncate">{product.name}</p>
              <p className="hidden md:block">{product.category}</p>
              <p className="hidden md:block">${product.price}</p>
              <button
                className="cursor-pointer text-right md:text-center text-lg text-gray-500 hover:text-black disabled:opacity-50"
                type="button"
                aria-label={`Remove ${product.name}`}
                disabled={Boolean(deletingId)}
                onClick={() => handleRemove(product)}
              >
                X
              </button>
            </div>
          ))
        )}
      </div>
    </>
  )
}

export default List
