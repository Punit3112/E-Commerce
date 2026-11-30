import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { backendUrl } from '../App'
import { assets } from '../assets/assets'

const Add = ({ token }) => {
  const [images, setImages] = useState([null, null, null, null])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('Men')
  const [subCategory, setSubCategory] = useState('Topwear')
  const [bestSeller, setBestSeller] = useState(false)
  const [sizes, setSizes] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const imagePreviewUrls = useRef([null, null, null, null])

  useEffect(() => {
    return () => {
      imagePreviewUrls.current.forEach((url) => {
        if (url) URL.revokeObjectURL(url)
      })
    }
  }, [])

  const handleImageChange = (event, imageIndex) => {
    const file = event.target.files?.[0]
    if (!file) return

    const previewUrl = URL.createObjectURL(file)
    const previousPreviewUrl = imagePreviewUrls.current[imageIndex]

    if (previousPreviewUrl) URL.revokeObjectURL(previousPreviewUrl)
    imagePreviewUrls.current[imageIndex] = previewUrl

    setImages((currentImages) => {
      const updatedImages = [...currentImages]
      updatedImages[imageIndex] = { file, previewUrl }
      return updatedImages
    })
    event.target.value = ''
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    setSubmitError('')

    if (!backendUrl) {
      setSubmitError('VITE_BACKEND_URL is not configured')
      return
    }

    if (!images.some(Boolean)) {
      setSubmitError('Upload at least one product image')
      return
    }

    const formData = new FormData()
    formData.append('name', name)
    formData.append('description', description)
    formData.append('price', price)
    formData.append('category', category)
    formData.append('subCategory', subCategory)
    formData.append('bestseller', String(bestSeller))
    formData.append('sizes', JSON.stringify(sizes))
    images.forEach((image, index) => {
      if (image) formData.append(`image${index + 1}`, image.file)
    })

    setIsSubmitting(true)
    try {
      const response = await axios.post(`${backendUrl}/api/product/add`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.data?.success) {
        setSubmitError(response.data?.message || 'Unable to add product')
        return
      }

      toast.success(response.data.message || 'Product added successfully')
      setImages([null, null, null, null])
      imagePreviewUrls.current.forEach((url) => {
        if (url) URL.revokeObjectURL(url)
      })
      imagePreviewUrls.current.fill(null)
      setName('')
      setDescription('')
      setPrice('')
      setCategory('Men')
      setSubCategory('Topwear')
      setBestSeller(false)
      setSizes([])
    } catch (requestError) {
      setSubmitError(
        requestError.response?.data?.message ||
          requestError.message ||
          'Unable to add product',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="flex flex-col w-full items-start gap-3" onSubmit={onSubmitHandler}>
      <div>
        <p className="mb-2">Upload Image</p>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((imageNumber) => (
            <label htmlFor={`image${imageNumber}`} key={imageNumber}>
              <img
                className="w-20"
                src={images[imageNumber - 1]?.previewUrl || assets.upload_area}
                alt={`Product image ${imageNumber}`}
              />
              <input
                type="file"
                id={`image${imageNumber}`}
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => handleImageChange(event, imageNumber - 1)}
                hidden
              />
            </label>
          ))}
        </div>
      </div>

      <div className="w-full">
        <p className="mb-2">Product name</p>
        <input
          className="w-full max-w-[500px] px-3 py-2"
          type="text"
          placeholder="Type here"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </div>

      <div className="w-full">
        <p className="mb-2">Product description</p>
        <textarea
          className="w-full max-w-[500px] px-3 py-2"
          placeholder="Write description here"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-2 w-full sm:gap-8">
        <div>
          <p className="mb-2">Product category</p>
          <select
            className="w-full px-3 py-2"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="Kids">Kids</option>
          </select>
        </div>

        <div>
          <p className="mb-2">Sub category</p>
          <select
            className="w-full px-3 py-2"
            value={subCategory}
            onChange={(event) => setSubCategory(event.target.value)}
          >
            <option value="Topwear">Topwear</option>
            <option value="Bottomwear">Bottomwear</option>
            <option value="Winterwear">Winterwear</option>
          </select>
        </div>

        <div>
          <p className="mb-2">Product Price</p>
          <input
            className="w-full px-3 py-2 sm:w-[120px]"
            type="number"
            placeholder="25"
            min="0"
            step="any"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <p className="mb-2">Product Sizes</p>
        <div className="flex gap-3">
          {['S', 'M', 'L', 'XL', 'XXL'].map((size) => {
            const isSelected = sizes.includes(size)

            return (
              <button
                className={`px-3 py-1 cursor-pointer ${
                  isSelected ? 'bg-black text-white' : 'bg-slate-200'
                }`}
                type="button"
                key={size}
                aria-pressed={isSelected}
                onClick={() =>
                  setSizes((currentSizes) =>
                    currentSizes.includes(size)
                      ? currentSizes.filter((selectedSize) => selectedSize !== size)
                      : [...currentSizes, size],
                  )
                }
              >
                {size}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex gap-2 mt-2">
        <input
          type="checkbox"
          id="bestseller"
          checked={bestSeller}
          onChange={(event) => setBestSeller(event.target.checked)}
        />
        <label className="cursor-pointer" htmlFor="bestseller">
          Add to bestseller
        </label>
      </div>

      {submitError && (
        <p className="text-sm text-red-600" role="alert">
          {submitError}
        </p>
      )}
      <button
        type="submit"
        className="w-28 py-3 mt-4 bg-black text-white"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'ADDING...' : 'ADD'}
      </button>
    </form>
  )
}

export default Add