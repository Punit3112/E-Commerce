import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import ProductItem from './ProductItem'
import Title from './Title'

const RelatedProduct = ({ category, subCategory, productId }) => {
    const { products } = useContext(ShopContext)
    const relatedProducts = products
      .filter((product) =>
        product._id !== productId &&
        product.category === category &&
        product.subCategory === subCategory
      )
      .slice(0, 5)

  return (
    <div className="my-20">
      <div className="py-8 text-center text-3xl">
        <Title title1="RELATED" title2="PRODUCTS" />
      </div>
      <div className="grid grid-cols-2 gap-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {relatedProducts.map((product) => (
          <ProductItem
            key={product._id}
            id={product._id}
            name={product.name}
            price={product.price}
            image={product.image}
          />
        ))}
      </div>
    </div>
  )
}

export default RelatedProduct
