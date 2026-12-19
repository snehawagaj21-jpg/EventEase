
const express = require('express')
const router = express.Router()

const Event = require('../models/Event')
const Registration = require('../models/Registration')

// Register for an event
router.post('/', async (req, res) => {
  try {
    const { eventId, attendeeName, attendeeEmail } = req.body

    if (!eventId || !attendeeName || !attendeeEmail) {
      return res.status(400).json({
        message: 'All fields are required'
      })
    }

    const normalizedEmail = attendeeEmail.trim().toLowerCase()

    const event = await Event.findById(eventId)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    // Prevent duplicate registration
    const existingRegistration = await Registration.findOne({
      event: eventId,
      attendeeEmail: normalizedEmail
    })

    if (existingRegistration) {
      return res.status(409).json({
        message: 'You are already registered for this event'
      })
    }

    // Check available seats
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gt: 0 }
      },
      {
        $inc: { availableSeats: -1 }
      },
      { new: true }
    )

    if (!updatedEvent) {
      return res.status(400).json({
        message: 'Sorry, this event is full'
      })
    }

    try {
      const registration = await Registration.create({
        event: eventId,
        attendeeName: attendeeName.trim(),
        attendeeEmail: normalizedEmail
      })

      res.status(201).json({
        message: 'Registration successful',
        registration,
        availableSeats: updatedEvent.availableSeats
      })
    } catch (error) {
      // Restore seat if registration could not be saved
      await Event.updateOne(
        { _id: eventId },
        { $inc: { availableSeats: 1 } }
      )

      if (error.code === 11000) {
        return res.status(409).json({
          message: 'You are already registered for this event'
        })
      }

      throw error
    }
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})

// View registrations
router.get('/', async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate('event', 'title date location')
      .sort({ createdAt: -1 })

    res.json(registrations)
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})

module.exports = router
