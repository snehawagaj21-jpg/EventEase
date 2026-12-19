
const mongoose = require('mongoose')

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    attendeeName: {
      type: String,
      required: true,
      trim: true
    },
    attendeeEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    }
  },
  { timestamps: true }
)

// Prevent duplicate registration for the same event
registrationSchema.index(
  { event: 1, attendeeEmail: 1 },
  { unique: true }
)

module.exports = mongoose.model('Registration', registrationSchema)
