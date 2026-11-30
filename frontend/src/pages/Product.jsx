import React, { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets'
import RelatedProduct from '../components/RelatedProduct'
import { toast } from 'react-toastify'

const Product = () => {
  const { products, currency, addToCart } = useContext(ShopContext)
  const { id: productId } = useParams()
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')

  const product = products.find((item) => item._id === productId)

  useEffect(() => {
    setSelectedImageIndex(0)
    setSelectedSize('')
  }, [productId])

  if (!product) {
    return (
      <div className="border-t py-20 text-center">
        <p className="mb-4 text-gray-700">Product not found.</p>
        <Link to="/collections" className="underline">Back to collection</Link>
      </div>
    )
  }

  const images = product.image ?? []
  const selectedImage = images[selectedImageIndex] ?? images[0]

  const handleAddToCart = async () => {
    if (product.sizes?.length && !selectedSize) {
      toast.error('Please select product size')
      return
    }

    const added = await addToCart(product._id, selectedSize)
    if (added) {
      toast.success('Product added to cart')
    }
  }

  return (
    <div className="border-t-2 pt-10 transition-opacity ease-in duration-500">
      <div className="flex flex-col gap-12 sm:flex-row">
        <div className="flex flex-1 flex-col-reverse gap-3 sm:flex-row">
          <div className="flex w-full gap-2 overflow-x-auto sm:w-[18.7%] sm:flex-col sm:overflow-x-hidden sm:overflow-y-auto">
            {images.map((image, index) => (
              <button
                key={`${product._id}-${image}`}
                type="button"
                onClick={() => setSelectedImageIndex(index)}
                aria-label={`View image ${index + 1} of ${product.name}`}
                aria-pressed={selectedImageIndex === index}
                className="w-1/4 shrink-0 sm:w-full"
              >
                <img src={image} alt="" className="w-full" />
              </button>
            ))}
          </div>
          <div className="w-full sm:flex-1">
            {selectedImage && (
              <img src={selectedImage} alt={product.name} className="w-full" />
            )}
          </div>
        </div>

        <div className="flex-1">
          <h1 className="text-2xl font-medium">{product.name}</h1>
          <div className="mt-2 flex items-center gap-1" aria-label="Rated 4 out of 5 based on 122 reviews">
            {[...Array(4)].map((_, index) => (
              <img key={index} src={assets.star_icon} alt="" className="w-3.5" />
            ))}
            <img src={assets.star_dull_icon} alt="" className="w-3.5" />
            <span className="ml-2 text-sm text-gray-600">(122)</span>
          </div>
          <p className="mt-5 text-3xl font-medium">{currency}{product.price.toFixed(2)}</p>
          <p className="mt-5 text-gray-600">{product.description}</p>

          {product.sizes?.length > 0 && (
            <div className="mt-8">
              <p className="mb-4">Select size</p>
              <div className="flex gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={`border px-4 py-2 ${selectedSize === size ? 'border-orange-500 bg-orange-100' : 'border-gray-300 bg-gray-100'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button type="button" onClick={handleAddToCart} className="mt-8 bg-black px-8 py-3 text-sm text-white active:bg-gray-700">
            ADD TO CART
          </button>
          <hr className="mt-8 sm:w-4/5" />
          <div className="mt-5 flex flex-col gap-1 text-sm text-gray-500">
            <p>100% Original product.</p>
            <p>Cash on delivery is available on this product.</p>
            <p>Easy return and exchange policy within 7 days.</p>
          </div>
        </div>
      </div>

      <div className="mt-20">
        <div className="flex">
          <b className="border px-5 py-3 text-sm">Description</b>
          <p className="border px-5 py-3 text-sm">Reviews (122)</p>
        </div>
        <div className="flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500">
          <p>
            An e-commerce website is an online platform that facilitates the buying and selling of products and services over the internet.
          </p>
          <p>
            E-commerce websites typically display products with images, descriptions, and prices, allowing customers to browse and purchase online.
          </p>
        </div>
      </div>

      <RelatedProduct
        category={product.category}
        subCategory={product.subCategory}
        productId={product._id}
      />
    </div>
  )
}

export default Product
