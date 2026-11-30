import React, { useContext, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets'
import Title from '../components/Title'
import ProductItem from '../components/ProductItem'

const Collection = () => {

  const {products, search} = useContext(ShopContext)
  const [showFilter, setShowFilter] = useState(false)
  const [categories, setCategories] = useState([])
  const [subCategories, setSubCategories] = useState([])
  const [sortType, setSortType] = useState('relevant')

  const toggleCategory = (value) => {
    setCategories((selectedCategories) =>
      selectedCategories.includes(value)
        ? selectedCategories.filter((category) => category !== value)
        : [...selectedCategories, value]
    )
  }

  const toggleSubCategory = (value) => {
    setSubCategories((selectedSubCategories) =>
      selectedSubCategories.includes(value)
        ? selectedSubCategories.filter((subCategory) => subCategory !== value)
        : [...selectedSubCategories, value]
    )
  }

  const normalizedSearch = search.trim().toLowerCase()

  const filterProducts = products.filter((product) => {
    const matchesCategory =
      categories.length === 0 || categories.includes(product.category)
    const matchesSubCategory =
      subCategories.length === 0 || subCategories.includes(product.subCategory)
    const matchesSearch =
      normalizedSearch === '' || product.name.toLowerCase().includes(normalizedSearch)

    return matchesCategory && matchesSubCategory && matchesSearch
  })

  if (sortType === 'price-low') {
    filterProducts.sort((a, b) => a.price - b.price)
  } else if (sortType === 'price-high') {
    filterProducts.sort((a, b) => b.price - a.price)
  }

  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:gap-10 border-t pt-10">
      <div className="min-w-60">
        <p className="flex my-2 gap-2 items-center cursor-pointer text-xl" onClick={() => setShowFilter(!showFilter)}>
          FILTERS
          <img className={`h-3 sm:hidden ${showFilter ? 'rotate-90' : ''}`} src={assets.dropdown_icon} alt="" srcset="" />
        </p>
        <div className={`border border-gray-300 pl-5 mt-6 py-3 ${showFilter ? '' : 'hidden'} sm:block`}>
          <p className="mb-3 text-sm font-medium">CATEGORIES</p>
          <div className="flex flex-col gap-2 text-sm text-gray-700 font-light">
              <label className="flex gap-2"><input className="w-3" type="checkbox" name="category" value="Men" checked={categories.includes('Men')} onChange={() => toggleCategory('Men')} />Men</label>
              <label className="flex gap-2"><input className="w-3" type="checkbox" name="category" value="Women" checked={categories.includes('Women')} onChange={() => toggleCategory('Women')} />Women</label>
              <label className="flex gap-2"><input className="w-3" type="checkbox" name="category" value="Kids" checked={categories.includes('Kids')} onChange={() => toggleCategory('Kids')} />Kids</label>
          </div>
        </div>

        <div className={`border border-gray-300 pl-5 my-6 py-3 ${showFilter ? '' : 'hidden'} sm:block`}>
          <p className="mb-3 text-sm font-medium">TYPE</p>
          <div className="flex flex-col gap-2 text-sm text-gray-700 font-light">
              <label className="flex gap-2"><input className="w-3" type="checkbox" name="subCategory" value="Topwear" checked={subCategories.includes('Topwear')} onChange={() => toggleSubCategory('Topwear')} />Topwear</label>
              <label className="flex gap-2"><input className="w-3" type="checkbox" name="subCategory" value="Bottomwear" checked={subCategories.includes('Bottomwear')} onChange={() => toggleSubCategory('Bottomwear')} />Bottomwear</label>
              <label className="flex gap-2"><input className="w-3" type="checkbox" name="subCategory" value="Winterwear" checked={subCategories.includes('Winterwear')} onChange={() => toggleSubCategory('Winterwear')} />Winterwear</label>
          </div>
        </div>
      </div>

    {/* Right Side */}

    <div className="flex-1">
      <div className='flex justify-between text-base sm:text-2xl mb-4'>
          <Title title1="ALL" title2="COLLECTION"/>
          <select
            value={sortType}
            onChange={(event) => setSortType(event.target.value)}
            className="border border-gray-300 text-sm px-2"
          >
            <option value="relevant">Sort: By Relevant</option>
            <option value="price-low">Sort: Price - Low to High</option>
            <option value="price-high">Sort: Price - High to Low</option>
          </select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">
        {filterProducts.map((product) => (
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
    </div>
  )
}

export default Collection