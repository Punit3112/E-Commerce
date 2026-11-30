import React, {useContext} from 'react'
import { Link } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'

const ProductItem = ({ id, name, price, image }) => {

    const {currency} = useContext(ShopContext)
  return (
    <Link to={`/product/${id}`} className='text-gray-700 cursor-pointer'>
      <div className="overflow-hidden">
        <img src={image[0]} alt={name} className="hover:scale-110 transition duration-300" />
      </div>
      <p className="pt-3 pb-1 text-sm">{name}</p>
      <p className="text-sm font-medium">{currency}{price.toFixed(2)}</p>
    </Link>
  )
}

export default ProductItem
