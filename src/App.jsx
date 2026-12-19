
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [attendeeName, setAttendeeName] = useState('')
  const [attendeeEmail, setAttendeeEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Authentication states
  const [authMode, setAuthMode] = useState('')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authRole, setAuthRole] = useState('attendee')
  const [authMessage, setAuthMessage] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  // Organizer states
  const [showCreateEvent, setShowCreateEvent] = useState(false)
  const [eventTitle, setEventTitle] = useState('')
  const [eventDescription, setEventDescription] = useState('')
  const [eventCategory, setEventCategory] = useState('Technology')
  const [eventDate, setEventDate] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [eventSeats, setEventSeats] = useState('')
  const [eventMessage, setEventMessage] = useState('')
  const [eventSubmitting, setEventSubmitting] = useState(false)

  // Load events
  const loadEvents = () => {
    fetch('http://localhost:5000/api/events')
      .then((response) => {
        if (!response.ok) throw new Error('Failed to load events')
        return response.json()
      })
      .then((data) => {
        setEvents(data)
        setLoading(false)
        setError('')
      })
      .catch(() => {
        setError('Unable to load events. Please try again.')
        setLoading(false)
      })
  }

  useEffect(() => {
    loadEvents()
  }, [])

  // Event search and category filter
  const categories = [
    'All',
    ...new Set(events.map((event) => event.category))
  ]

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || event.category === category

    return matchesSearch && matchesCategory
  })

  // Event registration
  const handleRegistration = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')

    try {
      const response = await fetch(
        'http://localhost:5000/api/registrations',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventId: selectedEvent._id,
            attendeeName,
            attendeeEmail
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed')
      }

      setMessage('Registration successful! Your seat is confirmed.')
      setAttendeeName('')
      setAttendeeEmail('')
      setSelectedEvent(null)
      loadEvents()
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Signup and Login
  const handleAuth = async (e) => {
    e.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')

    try {
      const endpoint = authMode === 'signup' ? 'signup' : 'login'

      const body = authMode === 'signup'
        ? {
            name: authName,
            email: authEmail,
            password: authPassword,
            role: authRole
          }
        : {
            email: authEmail,
            password: authPassword
          }

      const response = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      if (authMode === 'signup') {
        setAuthMessage('Signup successful! Please login now.')
        setAuthMode('login')
        setAuthPassword('')
      } else {
        localStorage.setItem('eventeaseToken', data.token)
        setCurrentUser(data.user)
        setAuthMessage('Login successful!')
        setAuthMode('')
        setAuthName('')
        setAuthEmail('')
        setAuthPassword('')
      }
    } catch (err) {
      setAuthMessage(err.message)
    } finally {
      setAuthLoading(false)
    }
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('eventeaseToken')
    setCurrentUser(null)
    setShowCreateEvent(false)
    setAuthMessage('You have logged out successfully.')
  }

  // Organizer: Create Event
  const handleCreateEvent = async (e) => {
    e.preventDefault()
    setEventSubmitting(true)
    setEventMessage('')

    try {
      const token = localStorage.getItem('eventeaseToken')

      const response = await fetch(
        'http://localhost:5000/api/events',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: eventTitle,
            description: eventDescription,
            category: eventCategory,
            date: eventDate,
            location: eventLocation,
            totalSeats: Number(eventSeats),
            availableSeats: Number(eventSeats)
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create event')
      }

      setEventMessage('Event created successfully!')

      setEventTitle('')
      setEventDescription('')
      setEventCategory('Technology')
      setEventDate('')
      setEventLocation('')
      setEventSeats('')
      setShowCreateEvent(false)

      loadEvents()
    } catch (err) {
      setEventMessage(err.message)
    } finally {
      setEventSubmitting(false)
    }
  }

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <h2 className="logo">
          Event<span>Ease.</span>
        </h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#events">Explore Events</a>
          <a href="#about">About</a>

          {currentUser?.role === 'organizer' && (
            <a href="#organizer">Organizer Dashboard</a>
          )}
        </div>

        <div className="nav-buttons">
          {currentUser ? (
            <>
              <span>Hi, {currentUser.name}</span>
              <button className="login" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login"
                onClick={() => {
                  setAuthMode('login')
                  setAuthMessage('')
                }}
              >
                Login
              </button>

              <button
                className="signup"
                onClick={() => {
                  setAuthMode('signup')
                  setAuthMessage('')
                }}
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="tagline">YOUR EVENTS, YOUR EXPERIENCE</p>

          <h1>
            Discover Events.
            <br />
            Create <span>Memories.</span>
          </h1>

          <p className="description">
            Find exciting events, connect with people
            and make every moment memorable.
          </p>

          <a href="#events" className="explore-btn">
            Explore Events →
          </a>
        </div>

        <div className="hero-card">
          <div className="event-icon">🎉</div>
          <h2>Make Every Event Special</h2>
          <p>Discover something exciting happening around you.</p>

          <div className="event-stats">
            <div><strong>Events</strong><small>Discover</small></div>
            <div><strong>People</strong><small>Connect</small></div>
            <div><strong>Memories</strong><small>Create</small></div>
          </div>
        </div>
      </section>

      {/* Login and Signup */}
      {authMode && (
        <section className="registration-form">
          <h2>
            {authMode === 'signup'
              ? 'Create Your Account'
              : 'Welcome Back'}
          </h2>

          <form onSubmit={handleAuth}>
            {authMode === 'signup' && (
              <>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required
                />

                <select
                  value={authRole}
                  onChange={(e) => setAuthRole(e.target.value)}
                >
                  <option value="attendee">Attendee</option>
                  <option value="organizer">Organizer</option>
                </select>
              </>
            )}

            <input
              type="email"
              placeholder="Enter your email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Enter your password (minimum 8 characters)"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              minLength={8}
              required
            />

            <button type="submit" disabled={authLoading}>
              {authLoading
                ? 'Please wait...'
                : authMode === 'signup'
                  ? 'Create Account'
                  : 'Login'}
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('')
                setAuthMessage('')
              }}
            >
              Cancel
            </button>
          </form>

          <p>
            {authMode === 'signup'
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'signup' ? 'login' : 'signup')
                setAuthMessage('')
              }}
            >
              {authMode === 'signup' ? 'Login' : 'Sign Up'}
            </button>
          </p>

          {authMessage && <p>{authMessage}</p>}
        </section>
      )}

      {/* Organizer Dashboard */}
      {currentUser?.role === 'organizer' && (
        <section className="registration-form" id="organizer">
          <p className="tagline">ORGANIZER PANEL</p>
          <h2>Welcome, {currentUser.name}!</h2>
          <p>Manage your events and create new experiences.</p>

          <button
            onClick={() => {
              setShowCreateEvent(!showCreateEvent)
              setEventMessage('')
            }}
          >
            {showCreateEvent ? 'Close Form' : '+ Create New Event'}
          </button>

          {showCreateEvent && (
            <form onSubmit={handleCreateEvent}>
              <input
                type="text"
                placeholder="Event Title"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                required
              />

              <textarea
                placeholder="Event Description"
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
                required
              />

              <select
                value={eventCategory}
                onChange={(e) => setEventCategory(e.target.value)}
              >
                <option value="Technology">Technology</option>
                <option value="Education">Education</option>
                <option value="Music">Music</option>
                <option value="Sports">Sports</option>
                <option value="Business">Business</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Other">Other</option>
              </select>

              <label>Event Date</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
              />

              <input
                type="text"
                placeholder="Event Location"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Total Seats"
                value={eventSeats}
                onChange={(e) => setEventSeats(e.target.value)}
                min="1"
                required
              />

              <button type="submit" disabled={eventSubmitting}>
                {eventSubmitting ? 'Creating Event...' : 'Create Event'}
              </button>
            </form>
          )}

          {eventMessage && <p>{eventMessage}</p>}
        </section>
      )}

      {/* Events Section */}
      <section className="events-section" id="events">
        <p className="tagline">WHAT'S HAPPENING?</p>
        <h2>Explore Upcoming Events</h2>
        <p>Find your next unforgettable experience.</p>

        <div className="event-filters">
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === 'All' ? 'All Categories' : item}
              </option>
            ))}
          </select>
        </div>

        <div className="event-grid">
          {loading && <p>Loading events...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && filteredEvents.length === 0 && (
            <p>No matching events found.</p>
          )}

          {filteredEvents.map((event) => (
            <div className="event-item" key={event._id}>
              <div className="event-emoji">🎉</div>
              <h3>{event.title}</h3>
              <p>{event.category} · {event.location}</p>
              <p>{event.description}</p>
              <p>{new Date(event.date).toLocaleDateString('en-IN')}</p>
              <p>Available Seats: {event.availableSeats}</p>

              <button
                disabled={event.availableSeats <= 0}
                onClick={() => {
                  setSelectedEvent(event)
                  setMessage('')
                }}
              >
                {event.availableSeats > 0 ? 'Register Now' : 'Event Full'}
              </button>
            </div>
          ))}
        </div>

        {message && <p className="registration-message">{message}</p>}

        {/* Registration Form */}
        {selectedEvent && (
          <div className="registration-form">
            <h2>Register for {selectedEvent.title}</h2>

            <form onSubmit={handleRegistration}>
              <input
                type="text"
                placeholder="Enter your full name"
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                required
              />

              <input
                type="email"
                placeholder="Enter your email"
                value={attendeeEmail}
                onChange={(e) => setAttendeeEmail(e.target.value)}
                required
              />

              <button type="submit" disabled={submitting}>
                {submitting ? 'Registering...' : 'Confirm Registration'}
              </button>

              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
              >
                Cancel
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer id="about">
        <h2>EventEase.</h2>
        <p>Create. Discover. Register. Celebrate.</p>
        <p>© 2026 EventEase. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
