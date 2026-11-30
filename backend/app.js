import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import configureCloudinary from './config/cloudinary.js'
import connectDB from './config/mongodb.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'

const backendDirectory = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(backendDirectory, '.env') })

configureCloudinary()

const allowedOrigins = [
  process.env.FRONTEND_URL,
  process.env.ADMIN_URL,
  'http://localhost:5173',
  'http://localhost:5174'
]
  .filter(Boolean)
  .map((origin) => origin.replace(/\/$/, ''))

const app = express()
let connectionPromise

const ensureDatabaseConnection = async () => {
  if (mongoose.connection.readyState === 1) return

  if (!connectionPromise) {
    connectionPromise = connectDB().catch((error) => {
      connectionPromise = null
      throw error
    })
  }

  await connectionPromise
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }
    return callback(new Error('Origin is not allowed by CORS'))
  }
}))
app.use(async (req, res, next) => {
  try {
    await ensureDatabaseConnection()
    next()
  } catch (error) {
    console.error('Unable to connect to the database:', error)
    res.status(503).json({
      success: false,
      message: 'Database is unavailable'
    })
  }
})
app.use(express.json())
app.use('/api/user', userRouter)
app.use('/api/product', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)

app.get('/', (req, res) => {
  res.send('API Working')
})

app.get('/api/health', (req, res) => {
  res.send('API Working')
})

export default app
