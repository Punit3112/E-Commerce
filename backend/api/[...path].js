import mongoose from 'mongoose'
import app from '../app.js'
import connectDB from '../config/mongodb.js'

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

const handler = async (req, res) => {
  try {
    await ensureDatabaseConnection()
  } catch (error) {
    console.error('Unable to connect to the database:', error)
    return res.status(503).json({
      success: false,
      message: 'Database is unavailable'
    })
  }

  return app(req, res)
}

export default handler
