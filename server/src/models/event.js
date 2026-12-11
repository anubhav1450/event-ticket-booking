import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema({
  eventCode: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true },
  venue: { type: String, required: true },
  category: { type: String, required: true },
  date: { type: Date, required: true },
  price: { type: Number, required: true, min: 0 },
  seats: { type: Number, required: true, min: 0 },
})

export default mongoose.model('Event', eventSchema)