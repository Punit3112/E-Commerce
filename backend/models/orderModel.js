import mongoose from 'mongoose'

const addressSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipcode: { type: String, required: true },
  country: { type: String, required: true },
  phone: { type: String, required: true }
}, { _id: false })

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  size: { type: String, default: '' }
}, { _id: false })

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
  items: {
    type: [orderItemSchema],
    required: true,
    validate: (items) => items.length > 0
  },
  amount: { type: Number, required: true, min: 0 },
  address: { type: addressSchema, required: true },
  status: {
    type: String,
    enum: ['Pending Payment', 'Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered', 'Cancelled'],
    default: 'Order Placed'
  },
  paymentMethod: { type: String, enum: ['cod', 'stripe', 'razorpay'], required: true },
  payment: { type: Boolean, default: false },
  razorpayOrderId: { type: String, default: null },
  date: { type: Number, required: true }
})

const orderModel = mongoose.models.order || mongoose.model('order', orderSchema)

export default orderModel
