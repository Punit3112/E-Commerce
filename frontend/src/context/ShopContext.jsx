import { createContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

export const ShopContext = createContext()

const cartDataToItems = (cartData) =>
    Object.entries(cartData).flatMap(([productId, sizeQuantities]) => {
        if (!sizeQuantities || typeof sizeQuantities !== 'object' || Array.isArray(sizeQuantities)) {
            return []
        }

        return Object.entries(sizeQuantities)
            .map(([size, quantity]) => ({ productId, size, quantity: Number(quantity) }))
            .filter((item) => Number.isSafeInteger(item.quantity) && item.quantity > 0)
    })

const ShopContextProvider = (props) => {

    const currency = '$'
    const deliveryFee = 10
    const backendUrl = import.meta.env.VITE_BACKEND_URL
    const [products, setProducts] = useState([])
    const [search, setSearch] = useState('')
    const [showSearch, setShowSearch] = useState(false)
    const [cartItems, setCartItems] = useState([])
    const [token, setToken] = useState(localStorage.getItem('token') || null)

    useEffect(() => {
        if (!backendUrl) {
            toast.error('VITE_BACKEND_URL is not configured')
            return
        }

        const controller = new AbortController()

        const getProductsData = async () => {
            try {
                const response = await axios.get(`${backendUrl}/api/product/list`, {
                    signal: controller.signal
                })

                if (!response.data?.success || !Array.isArray(response.data.products)) {
                    toast.error(response.data?.message || 'Unable to load products')
                    return
                }

                setProducts(response.data.products)
            } catch (error) {
                if (axios.isCancel(error)) {
                    return
                }

                toast.error(
                    error.response?.data?.message ||
                    error.message ||
                    'Unable to load products'
                )
            }
        }

        getProductsData()
        return () => controller.abort()
    }, [backendUrl])

    useEffect(() => {
        if (!token) {
            setCartItems([])
            return
        }

        if (!backendUrl) {
            toast.error('VITE_BACKEND_URL is not configured')
            return
        }

        const controller = new AbortController()

        const getUserCart = async () => {
            try {
                const response = await axios.post(
                    `${backendUrl}/api/cart/get`,
                    {},
                    {
                        headers: { Authorization: `Bearer ${token}` },
                        signal: controller.signal
                    }
                )

                if (
                    !response.data?.success ||
                    !response.data.cartData ||
                    typeof response.data.cartData !== 'object' ||
                    Array.isArray(response.data.cartData)
                ) {
                    toast.error(response.data?.message || 'Unable to load your cart')
                    return
                }

                setCartItems(cartDataToItems(response.data.cartData))
            } catch (error) {
                if (axios.isCancel(error)) {
                    return
                }

                toast.error(
                    error.response?.data?.message ||
                    error.message ||
                    'Unable to load your cart'
                )
            }
        }

        getUserCart()
        return () => controller.abort()
    }, [backendUrl, token])

    const addToCart = async (productId, size = '') => {
        const product = products.find((item) => item._id === productId)
        if (!product || (product.sizes?.length && !product.sizes.includes(size))) {
            return false
        }

        if (!token) {
            toast.error('Please sign in to add items to your cart')
            return false
        }
        if (!backendUrl) {
            toast.error('VITE_BACKEND_URL is not configured')
            return false
        }

        try {
            const response = await axios.post(
                `${backendUrl}/api/cart/add`,
                { itemId: productId, size },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (!response.data?.success) {
                toast.error(response.data?.message || 'Unable to add item to cart')
                return false
            }

            setCartItems((currentItems) => {
                const existingItem = currentItems.find(
                    (item) => item.productId === productId && item.size === size
                )

                if (existingItem) {
                    return currentItems.map((item) =>
                        item.productId === productId && item.size === size
                            ? { ...item, quantity: item.quantity + 1 }
                            : item
                    )
                }

                return [...currentItems, { productId, size, quantity: 1 }]
            })

            return true
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                'Unable to add item to cart'
            )
            return false
        }
    }

    const updateCartQuantity = async (productId, size, quantity) => {
        const nextQuantity = Number(quantity)
        if (!Number.isInteger(nextQuantity) || nextQuantity < 1) {
            return
        }

        if (!token || !backendUrl) {
            toast.error(!backendUrl ? 'VITE_BACKEND_URL is not configured' : 'Please sign in to update your cart')
            return
        }

        try {
            const response = await axios.post(
                `${backendUrl}/api/cart/update`,
                { itemId: productId, size, quantity: nextQuantity },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (!response.data?.success) {
                toast.error(response.data?.message || 'Unable to update cart')
                return
            }

            setCartItems((currentItems) => currentItems.map((item) =>
                item.productId === productId && item.size === size
                    ? { ...item, quantity: nextQuantity }
                    : item
            ))
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                'Unable to update cart'
            )
        }
    }

    const removeFromCart = async (productId, size) => {
        if (!token || !backendUrl) {
            toast.error(!backendUrl ? 'VITE_BACKEND_URL is not configured' : 'Please sign in to update your cart')
            return
        }

        try {
            const response = await axios.post(
                `${backendUrl}/api/cart/update`,
                { itemId: productId, size, quantity: 0 },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (!response.data?.success) {
                toast.error(response.data?.message || 'Unable to remove item from cart')
                return
            }

            setCartItems((currentItems) =>
                currentItems.filter(
                    (item) => item.productId !== productId || item.size !== size
                )
            )
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                'Unable to remove item from cart'
            )
        }
    }

    const getCartAmount = () =>
        cartItems.reduce((total, item) => {
            const product = products.find((entry) => entry._id === item.productId)
            return product ? total + product.price * item.quantity : total
        }, 0)

    const clearCart = () => setCartItems([])

    const value = {
        products,
        currency,
        deliveryFee,
        search,
        setSearch,
        showSearch,
        setShowSearch,
        cartItems,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        getCartAmount,
        clearCart,
        backendUrl,
        setToken,
        token
    }

    return <ShopContext.Provider value={value}>
        {props.children}
    </ShopContext.Provider>
}

export default ShopContextProvider