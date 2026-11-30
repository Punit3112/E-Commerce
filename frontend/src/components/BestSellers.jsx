import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import ProductItem from './ProductItem'
import Title from './Title'

const BestSellers = () => {
  const { products } = useContext(ShopContext)
  const bestSellers = products.filter((product) => product.bestseller).slice(0, 5)

  return (
    <div className="my-10">
      <div className="text-center py-8 text-3xl">
        <Title title1="Best" title2="Sellers" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 pt-10">
        {bestSellers.map((product) => (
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

export default BestSellers
