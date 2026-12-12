import 'dotenv/config'
import mongoose from 'mongoose'
import { createAdminUser } from '../src/services/authService.js'

const [name, email, password] = process.argv.slice(2)

if (!name || !email || !password) {
  console.log('Usage: npm run seed:admin -- "Admin Name" admin@example.com password')
  process.exit(1)
}

await mongoose.connect(process.env.MONGO_URI)
await createAdminUser({ name, email, password })
console.log(`Admin created: ${email}`)
await mongoose.disconnect()