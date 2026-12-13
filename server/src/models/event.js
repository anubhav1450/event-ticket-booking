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
// Indexes: MongoDB can then find and sort events without reading every one.
// - date: every list only wants upcoming events, sorted by date, and search can filter by date range
// - category, venue, name: the fields people search by. Note that our search is "contains"
//   (a case-insensitive regex), which MongoDB cannot answer from an index alone, so these
//   help exact and "starts with" lookups and will matter more if the search changes.
eventSchema.index({ date: 1 })
eventSchema.index({ category: 1 })
eventSchema.index({ venue: 1 })
eventSchema.index({ name: 1 })

export default mongoose.model('Event', eventSchema)