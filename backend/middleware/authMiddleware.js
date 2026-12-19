
const jwt = require('jsonwebtoken')
const User = require('../models/User')

// Verify login token
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Please login first'
      })
    }

    const token = authHeader.split(' ')[1]

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({
        message: 'User not found'
      })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token'
    })
  }
}

// Allow only organizers
const organizerOnly = (req, res, next) => {
  if (req.user && req.user.role === 'organizer') {
    return next()
  }

  return res.status(403).json({
    message: 'Access denied. Organizers only.'
  })
}

module.exports = { protect, organizerOnly }
