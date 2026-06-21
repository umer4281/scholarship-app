import mongoose from 'mongoose'

const ApplicationSchema = new mongoose.Schema({
  scholarshipId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  essay: { type: String },
}, { timestamps: true })

const Application = mongoose.models.Application || mongoose.model('Application', ApplicationSchema)

export default Application
