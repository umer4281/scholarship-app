import mongoose from 'mongoose'

const ScholarshipSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  amount: { type: String, required: true },
  deadline: { type: String },
  description: { type: String },
}, { timestamps: true })

const Scholarship = mongoose.models.Scholarship || mongoose.model('Scholarship', ScholarshipSchema)

export default Scholarship
