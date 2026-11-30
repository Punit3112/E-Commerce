import express from 'express'
import {
  placeOrder,
  allOrders,
  userOrders,
  updateStatus,
  placeOrderStripe,
  verifyStripe,
  cancelStripe,
  placeOrderRazorpay,
  verifyRazorpay
} from '../controllers/orderController.js'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/auth.js'

const orderRouter = express.Router()

orderRouter.post('/place', authUser, placeOrder)
orderRouter.post('/stripe/place', authUser, placeOrderStripe)
orderRouter.post('/stripe/verify', authUser, verifyStripe)
orderRouter.post('/stripe/cancel', authUser, cancelStripe)
orderRouter.post('/razorpay/place', authUser, placeOrderRazorpay)
orderRouter.post('/razorpay/verify', authUser, verifyRazorpay)
orderRouter.post('/userorders', authUser, userOrders)
orderRouter.post('/list', adminAuth, allOrders)
orderRouter.post('/status', adminAuth, updateStatus)

export default orderRouter
