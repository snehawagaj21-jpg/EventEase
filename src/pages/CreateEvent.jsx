
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function CreateEvent() {
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Technology')
  const [date, setDate] = useState('')
  const [location, setLocation] = useState('')
  const [seats, setSeats] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleCreate = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const token = localStorage.getItem('eventeaseToken')

      if (!token) {
        navigate('/login')
        return
      }

      const response = await fetch('http://localhost:5000/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          category,
          date,
          location,
          totalSeats: Number(seats),
          availableSeats: Number(seats)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Event creation failed')
      }

      setMessage('Event created successfully!')
      setTitle('')
      setDescription('')
      setCategory('Technology')
      setDate('')
      setLocation('')
      setSeats('')

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <section className="dashboard-page">
        <h1>Create New Event</h1>
        <p>Share your event with the EventEase community.</p>

        <form onSubmit={handleCreate}>
          <input
            placeholder="Event Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Event Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Technology</option>
            <option>Education</option>
            <option>Music</option>
            <option>Sports</option>
            <option>Business</option>
            <option>Entertainment</option>
            <option>Other</option>
          </select>

          <label>Event Date</label>
          <input
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <input
            placeholder="Event Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Total Seats"
            min="1"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Event'}
          </button>
        </form>

        {message && <p>{message}</p>}
      </section>
    </div>
  )
}

export default CreateEvent
