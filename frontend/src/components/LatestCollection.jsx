import React, {useState, useEffect} from 'react'
import { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title'
import ProductItem from './ProductItem'

const LatestCollection = () => {

    const { products } = useContext(ShopContext)
    const [latestProducts, setLatestProducts] = useState([])

     useEffect(() => {
        const latest = products.slice(0, 10)
        setLatestProducts(latest)
    }, [products])
    
  return (
    <div className="my-10">
        <div className="text-center py-8 text-3xl">
            <Title title1="Latest" title2="Collection" />
        </div>
        <p className="w-3/4 text-gray-600 m-auto text-xs sm:text-sm md:text-base">
            Discover our latest collection of products, designed to meet all your needs and preferences. Lorem ipsum dolor sit amet consectetur adipisicing elit. Eligendi similique labore adipisci possimus illo nemo earum nam quisquam, eaque, maiores enim.
        </p>
        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 pt-10">
            {latestProducts.map((product, index) => (
                <ProductItem
                    key={index}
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

export default LatestCollection
