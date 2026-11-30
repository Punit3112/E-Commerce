import React, { useContext, useState } from 'react'
import axios from 'axios'
import { Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ShopContext } from '../context/ShopContext'

const Login = () => {
  const { token, setToken, backendUrl } = useContext(ShopContext)
  const navigate = useNavigate()
  const [currentState, setCurrentState] = useState('Sign Up')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const onSubmitHandler = async (event) => {
    event.preventDefault()

    if (!backendUrl) {
      toast.error('VITE_BACKEND_URL is not configured')
      return
    }

    const isSignUp = currentState === 'Sign Up'
    const endpoint = isSignUp ? '/api/user/register' : '/api/user/login'
    const credentials = isSignUp ? { name, email, password } : { email, password }

    try {
      const response = await axios.post(`${backendUrl}${endpoint}`, credentials)

      if (!response.data?.success || typeof response.data.token !== 'string') {
        toast.error(response.data?.message || 'Unable to authenticate')
        return
      }

      localStorage.setItem('token', response.data.token)
      setToken(response.data.token)
      navigate('/')
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Unable to authenticate',
      )
    }
  }

  if (token) {
    return <Navigate to="/" replace />
  }

  return (
    <form
      onSubmit={onSubmitHandler}
      className="mx-auto mt-14 flex w-[90%] flex-col items-center gap-4 text-gray-800 sm:max-w-96"
    >
      <div className="mb-2 mt-10 inline-flex items-center gap-2">
        <p className="prata-regular text-3xl">{currentState}</p>
        <hr className="h-[1.5px] w-8 border-none bg-gray-800" />
      </div>

      {currentState !== 'Login' && (
        <input
          className="w-full border border-gray-800 px-3 py-2"
          type="text"
          name="name"
          placeholder="Name"
          aria-label="Name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      )}
      <input
        className="w-full border border-gray-800 px-3 py-2"
        type="email"
        name="email"
        placeholder="Email"
        aria-label="Email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <input
        className="w-full border border-gray-800 px-3 py-2"
        type="password"
        name="password"
        placeholder="Password"
        aria-label="Password"
        autoComplete={currentState === 'Login' ? 'current-password' : 'new-password'}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        minLength={currentState === 'Sign Up' ? 8 : undefined}
        required
      />

      <div className="mt-[-8px] flex w-full justify-between text-sm">
        <button type="button" className="cursor-pointer">
          Forgot your password?
        </button>
        {currentState === 'Login' ? (
          <button type="button" onClick={() => setCurrentState('Sign Up')} className="cursor-pointer">
            Create account
          </button>
        ) : (
          <button type="button" onClick={() => setCurrentState('Login')} className="cursor-pointer">
            Login Here
          </button>
        )}
      </div>

      <button className="mt-2 bg-black px-8 py-2 font-light text-white" type="submit">
        {currentState}
      </button>
    </form>
  )
}

export default Login