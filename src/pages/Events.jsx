import { useEffect, useState } from 'react'

function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://localhost:5000/api/events')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load events')
        return response.json()
      })
      .then((data) => {
        setEvents(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  return (
    <div className="page-container">
      <section className="events-section">
        <h1>Explore Upcoming Events</h1>
        <p>Discover exciting events happening around you.</p>

        {loading && <p>Loading events...</p>}
        {error && <p>{error}</p>}

        <div className="event-grid">
          {events.map((event) => (
            <div className="event-item" key={event._id}>
              <h3>{event.title}</h3>
              <p>{event.category} · {event.location}</p>
              <p>{event.description}</p>
              <p>{new Date(event.date).toLocaleDateString('en-IN')}</p>
              <p>Available Seats: {event.availableSeats}</p>
            </div>
          ))}
        </div>

        {!loading && !error && events.length === 0 && (
          <p>No events available yet.</p>
        )}
      </section>
    </div>
  )
}

export default Events