import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    tickets: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  // createdAt is the date and time of booking
  { timestamps: true },
)

// "My bookings" finds a user's bookings, newest first, so index exactly that
bookingSchema.index({ user: 1, createdAt: -1 })

export default mongoose.model('Booking', bookingSchema)