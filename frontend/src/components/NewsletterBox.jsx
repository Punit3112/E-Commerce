import React from 'react'

const NewsletterBox = ({
  title = 'Subscribe now and get 10% off your first order!',
  description = 'Stay updated with our latest news and exclusive offers.'
}) => {
  const onSubmitHandler = (event) => {
    event.preventDefault()
  }

  return (
    <div className="text-center">
      <p className="text-2xl font-medium text-gray-800">{title}</p>
      <p className="text-gray-400 mt-3">{description}</p>
      <form onSubmit={onSubmitHandler} className="w-full sm:w-1/2 flex items-center mx-auto gap-3 pl-3 border my-6">
        <input type="email" placeholder="Enter your email" className="w-full sm:flex-1 outline-none" required />
        <button type="submit" className="text-white bg-black text-xs px-10 py-4">Subscribe</button>
      </form>
    </div>
  )
}

export default NewsletterBox
