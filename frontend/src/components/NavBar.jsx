import React, {useContext, useState} from 'react'
import { assets } from '../assets/assets'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'

function NavBar() {

  const [visible, setVisible] = useState(false)
  const { setShowSearch, cartItems, token, setToken } = useContext(ShopContext)
  const navigate = useNavigate()
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
    navigate('/login')
  }

  return (
    <div className="flex justify-between items-center py-5 font-medium">
      
      <Link to="/"><img src={assets.logo} alt="Logo" className="w-36" /></Link>
      
      <ul className="hidden sm:flex gap-5 text-sm text-gray-700">
        <NavLink to="/" className="flex flex-col items-center gap-1">
          <p>HOME</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></NavLink>
        <NavLink to="/collections" className="flex flex-col items-center gap-1">
          <p>COLLECTIONS</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></NavLink>
        <NavLink to="/about" className="flex flex-col items-center gap-1">
          <p>ABOUT</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></NavLink>
        <NavLink to="/contact" className="flex flex-col items-center gap-1">
          <p>CONTACT</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" /></NavLink>
      </ul>

      <div className="flex gap-6 items-center">
        <img onClick={() => setShowSearch(true)} src={assets.search_icon} alt="" className="w-5 cursor-pointer" />
        <div className="group relative">
         <Link to={token ? '/orders' : '/login'}><img src={assets.profile_icon} alt="" className="w-5 cursor-pointer" /></Link>
          {token && (
            <div className="absolute pt-4 right-0 hidden group-hover:block dropdown-menu">
              <div className="flex flex-col gap-2 bg-slate-100 text-gray-500 rounded px-5 py-3 w-36">
                <p className="cursor-pointer hover:text-black">My Profile</p>
                <Link to="/orders" className="cursor-pointer hover:text-black">Orders</Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer text-left hover:text-black"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
        <Link to="/cart" className="relative">
          <img src={assets.cart_icon} alt="" className="w-5 min-w-5 cursor-pointer" />
          {cartCount > 0 && (
            <p className="absolute bg-black text-white rounded-full aspect-square text-center right-[-5px] bottom-[-5px] w-4 text-[8px] leading-4">
              {cartCount}
            </p>
          )}
        </Link>
        <img onClick={()=>setVisible(true)} src={assets.menu_icon} alt="" className="w-5 cursor-pointer sm:hidden" />
      </div>
        {/* Mobile Menu */}
      <div className={`absolute top-0 right-0 bottom-0 ${visible? 'w-full' : 'w-0'} transition-all duration-300 bg-white`}>
        <div className="text-gray-600 flex flex-col">
          <div onClick={()=>setVisible(false)} className="flex items-center gap-4 p-3 cursor-pointer">
            <img src={assets.dropdown_icon} alt="" className="h-4 rotate-180 " />
            <p>Back</p>
          </div>
          <NavLink onClick={()=>setVisible(false)} to="/" className="pl-6 py-2 border-b">HOME</NavLink>
          <NavLink onClick={()=>setVisible(false)} to="/collections" className="pl-6 py-2 border-b">COLLECTIONS</NavLink>
          <NavLink onClick={()=>setVisible(false)} to="/about" className="pl-6 py-2 border-b">ABOUT</NavLink>
          <NavLink onClick={()=>setVisible(false)} to="/contact" className="pl-6 py-2 border-b">CONTACT</NavLink>
        </div>
      </div>
    </div>
  )
}

export default NavBar
