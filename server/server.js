import 'dotenv/config'
import mongoose from 'mongoose'
import app from './src/app.js'

await mongoose.connect(process.env.MONGO_URI)
app.listen(3000, () => console.log('Server running on port 3000'))