import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import CartTotal from '../components/CartTotal'

const Cart = () => {
  const { cartItems, products, currency, updateCartQuantity, removeFromCart } = useContext(ShopContext)
  const items = cartItems.map((cartItem) => ({
    ...cartItem,
    product: products.find((product) => product._id === cartItem.productId)
  })).filter((item) => item.product)

  return (
    <div className="border-t pt-14">
      <Title title1="YOUR" title2="CART" />
      {items.length === 0 ? (
        <p className="text-gray-600">
          Your cart is empty. <Link to="/collections" className="underline">Browse products</Link>
        </p>
      ) : (
        <>
          <div>
            {items.map(({ product, size, quantity }) => (
              <div
                key={`${product._id}-${size}`}
                className="grid grid-cols-[4fr_0.5fr_0.5fr] items-center gap-4 border-t border-b py-4 text-gray-700 sm:grid-cols-[4fr_2fr_0.5fr]"
              >
                <div className="flex items-start gap-6">
                  <img src={product.image[0]} alt={product.name} className="w-16 sm:w-20" />
                  <div>
                    <p className="text-xs font-medium sm:text-lg">{product.name}</p>
                    <div className="mt-2 flex items-center gap-5">
                      <p>{currency}{product.price.toFixed(2)}</p>
                      {size && <p className="border bg-slate-50 px-2 py-1 sm:px-3 sm:py-1">{size}</p>}
                    </div>
                  </div>
                </div>
                <input
                  className="max-w-10 border px-1 py-1 sm:max-w-20 sm:px-2"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(event) => updateCartQuantity(product._id, size, event.target.value)}
                  aria-label={`Quantity for ${product.name}${size ? `, size ${size}` : ''}`}
                />
                <button
                  type="button"
                  className="justify-self-end border-0 bg-transparent p-0"
                  onClick={() => removeFromCart(product._id, size)}
                  aria-label={`Remove ${product.name}${size ? `, size ${size}` : ''} from cart`}
                >
                  <img src={assets.bin_icon} alt="" className="mr-4 w-4 cursor-pointer sm:w-5" />
                </button>
              </div>
            ))}
          </div>
          <div className="my-20 flex justify-end">
            <div className="w-full sm:w-[450px]">
              <CartTotal />
              <div className="w-full text-end">
                <Link
                  to="/place-order"
                  className="my-8 inline-block bg-black px-8 py-3 text-sm text-white"
                >
                  PROCEED TO CHECKOUT
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Cart