console.log("EVENT ROUTES FILE LOADED");
const express = require("express");
const router = express.Router();

const Event = require("../models/Event");
const { protect, organizerOnly } = require("../middleware/authMiddleware");

// Get all events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (error) {
    console.log("GET EVENTS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// Create event - Organizers only
router.post("/", protect, organizerOnly, async (req, res) => {
  try {
    console.log("CREATE EVENT ROUTE HIT:", req.body);

    const {
      title,
      description,
      category,
      date,
      location,
      totalSeats
    } = req.body;

    const seats = Number(totalSeats);

    console.log("SEATS VALUE:", seats);

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      !Number.isInteger(seats) ||
      seats < 1
    ) {
      return res.status(400).json({
        message: "Please provide all event details and valid total seats."
      });
    }

    const newEvent = new Event({
      title: title,
      description: description,
      category: category,
      date: date,
      location: location,
      totalSeats: seats,
      availableSeats: seats
    });

    console.log("NEW EVENT DATA:", newEvent.toObject());

    const savedEvent = await newEvent.save();

    console.log("EVENT CREATED SUCCESSFULLY:", savedEvent);

    res.status(201).json(savedEvent);

  } catch (error) {
    console.log("CREATE EVENT ERROR:", error);

    res.status(400).json({
      message: error.message
    });
  }
});

module.exports = router;
