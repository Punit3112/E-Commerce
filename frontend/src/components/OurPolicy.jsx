import React from 'react'
import { assets } from '../assets/assets'

const OurPolicy = () => {
  return (
    <div className="flex flex-col sm:flex-row gap-12 sm:gap-2 justify-around text-center py-20 text-xs sm:text-sm md:text-base text-gray-700">
      <div>
        <img className="w-12 m-auto mb-5" src={assets.exchange_icon} alt="Our Policy" />
        <p className="font-semibold">Easy Exchange Policy</p>
        <p className="text-gray-400">We offer a hassle-free exchange process for all our products.</p>
      </div>
      <div>
        <img className="w-12 m-auto mb-5" src={assets.quality_icon} alt="Our Policy" />
        <p className="font-semibold">Quality Guarantee</p>
        <p className="text-gray-400">We stand behind our products with a comprehensive quality guarantee.</p>
      </div>
      <div>
        <img className="w-12 m-auto mb-5" src={assets.support_img} alt="Our Policy" />
        <p className="font-semibold">Best Customer Service</p>
        <p className="text-gray-400">We provide exceptional customer support to ensure your satisfaction.</p>
      </div>
    </div>
  )
}

export default OurPolicy
