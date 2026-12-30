import { useEffect, useState } from 'react'
import './App.css'

const INITIAL_BUSES = [
  {
    id: 'BUS-101',
    name: 'CloudExpress Volvo AC',
    type: 'AC Sleeper',
    origin: 'Chennai',
    destination: 'Bengaluru',
    departure: '22:00',
    arrival: '04:30',
    price: 750,
    boardingPoints: ['Koyambedu CMBT', 'Guindy', 'Perungalathur'],
    droppingPoints: ['Electronic City', 'Silk Board', 'Majestic'],
    sold: ['A1', 'A2', 'B4'],
    blocked: ['D2'],
  },
  {
    id: 'BUS-102',
    name: 'SkyLine Multi-Axle',
    type: 'Non-AC Semi-Sleeper',
    origin: 'Chennai',
    destination: 'Hyderabad',
    departure: '21:30',
    arrival: '07:45',
    price: 1100,
    boardingPoints: ['Koyambedu CMBT', 'Madhavaram'],
    droppingPoints: ['LB Nagar', 'Kukatpally', 'Ameerpet'],
    sold: ['A3', 'C2'],
    blocked: ['D4'],
  },
  {
    id: 'BUS-103',
    name: 'AeroBus Express',
    type: 'AC Seater',
    origin: 'Bengaluru',
    destination: 'Coimbatore',
    departure: '23:00',
    arrival: '05:00',
    price: 650,
    boardingPoints: ['Majestic', 'Madiwala', 'Bommasandra'],
    droppingPoints: ['Gandhipuram', 'Ukkadam'],
    sold: ['B1'],
    blocked: ['C3'],
  },
]

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F']
const TRENDING = [
  ['Chennai', 'Bengaluru'],
  ['Chennai', 'Hyderabad'],
  ['Bengaluru', 'Coimbatore'],
]

export default function App() {
  const [theme, setTheme] = useState('light')
  const [tab, setTab] = useState('tickets')
  const [buses, setBuses] = useState(INITIAL_BUSES)
  const [bookings, setBookings] = useState([])
  const [toast, setToast] = useState('')

  // Search state
  const [fromCity, setFromCity] = useState('')
  const [toCity, setToCity] = useState('')
  const [travelDate, setTravelDate] = useState('2026-12-31')

  // Booking view state
  const [selectedBusId, setSelectedBusId] = useState(null)
  const [selectedSeats, setSelectedSeats] = useState([])
  const [boarding, setBoarding] = useState('')
  const [dropping, setDropping] = useState('')
  const [passengerName, setPassengerName] = useState('')
  const [passengerPhone, setPassengerPhone] = useState('')

  // Operator add-bus form
  const [newBus, setNewBus] = useState({
    name: '',
    type: 'AC Sleeper',
    origin: '',
    destination: '',
    departure: '21:00',
    arrival: '05:00',
    price: 800,
  })

  const selectedBus = buses.find((b) => b.id === selectedBusId) || null

  const filteredBuses = buses.filter(
    (b) =>
      b.origin.toLowerCase().includes(fromCity.toLowerCase()) &&
      b.destination.toLowerCase().includes(toCity.toLowerCase())
  )

  function openBus(bus) {
    setSelectedBusId(bus.id)
    setSelectedSeats([])
    setBoarding(bus.boardingPoints[0])
    setDropping(bus.droppingPoints[0])
    setToast('')
  }

  function toggleSeat(seat) {
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat]
    )
  }

  function handleBook(e) {
    e.preventDefault()
    if (!selectedBus || !selectedSeats.length || !passengerName.trim()) return

    const serviceFee = 20 * selectedSeats.length
    const subtotal = selectedBus.price * selectedSeats.length
    const total = subtotal + serviceFee
    const ticketId = `CB-${1001 + bookings.length}`

    setBuses((prev) =>
      prev.map((b) =>
        b.id === selectedBus.id
          ? { ...b, sold: [...b.sold, ...selectedSeats] }
          : b
      )
    )

    setBookings((prev) => [
      {
        id: ticketId,
        busId: selectedBus.id,
        busName: selectedBus.name,
        route: `${selectedBus.origin} → ${selectedBus.destination}`,
        date: travelDate,
        departure: selectedBus.departure,
        boarding,
        dropping,
        seats: [...selectedSeats],
        passengerName,
        passengerPhone,
        total,
        status: 'Confirmed',
      },
      ...prev,
    ])

    setToast(`Booking Confirmed! Ticket ${ticketId} • Seats ${selectedSeats.join(', ')}`)
    setSelectedSeats([])
    setPassengerName('')
    setPassengerPhone('')
    setSelectedBusId(null)
  }

  function cancelBooking(ticketId) {
    const ticket = bookings.find((b) => b.id === ticketId)
    if (!ticket || ticket.status === 'Cancelled') return

    // Release seats back to Available
    setBuses((prev) =>
      prev.map((b) =>
        b.id === ticket.busId
          ? { ...b, sold: b.sold.filter((s) => !ticket.seats.includes(s)) }
          : b
      )
    )

    setBookings((prev) =>
      prev.map((b) => (b.id === ticketId ? { ...b, status: 'Cancelled' } : b))
    )
    setToast(`Ticket ${ticketId} cancelled. Seats ${ticket.seats.join(', ')} are available again.`)
  }

  function handleAddBus(e) {
    e.preventDefault()
    if (!newBus.name || !newBus.origin || !newBus.destination) return

    const created = {
      id: `BUS-${101 + buses.length}`,
      ...newBus,
      price: Number(newBus.price),
      boardingPoints: [`${newBus.origin} Central`],
      droppingPoints: [`${newBus.destination} Central`],
      sold: [],
      blocked: [],
    }
    setBuses((prev) => [...prev, created])
    setNewBus({ name: '', type: 'AC Sleeper', origin: '', destination: '', departure: '21:00', arrival: '05:00', price: 800 })
    setToast(`Added ${created.name} (${created.origin} → ${created.destination})`)
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed')
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.total, 0)
  const seatsSold = confirmedBookings.reduce((sum, b) => sum + b.seats.length, 0)

  const subtotal = selectedBus ? selectedSeats.length * selectedBus.price : 0
  const serviceFee = selectedSeats.length * 20
  const grandTotal = subtotal + serviceFee

  return (
    <div data-theme={theme} style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div className="app">
        {/* Top Pill Navbar */}
        <nav className="navbar">
          <div className="brand">CloudBus</div>
          <div className="nav-pills">
            <button
              className={`pill ${tab === 'tickets' ? 'active' : ''}`}
              onClick={() => { setTab('tickets'); setSelectedBusId(null) }}
            >
              Buy Tickets
            </button>
            <button
              className={`pill ${tab === 'bookings' ? 'active' : ''}`}
              onClick={() => setTab('bookings')}
            >
              My Bookings ({bookings.length})
            </button>
            <button
              className={`pill ${tab === 'operator' ? 'active' : ''}`}
              onClick={() => setTab('operator')}
            >
              Operator Dashboard
            </button>
          </div>
          <button
            className="theme-btn"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          >
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </nav>

        {toast && <div className="toast">{toast}</div>}

        {/* 1. PASSENGER SEARCH & LIST */}
        {tab === 'tickets' && !selectedBus && (
          <>
            <div className="card">
              <h2>Find your bus</h2>
              <p className="muted">Search routes, pick travel dates, and book seats instantly.</p>
              <div className="search-grid">
                <input
                  className="input"
                  placeholder="From city"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="To city"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                />
                <input
                  className="input"
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                />
                <button
                  className="btn btn-accent"
                  onClick={() => { setFromCity(''); setToCity('') }}
                >
                  Clear
                </button>
              </div>
              <div className="chips">
                {TRENDING.map(([o, d]) => (
                  <button
                    key={`${o}-${d}`}
                    className="chip"
                    onClick={() => { setFromCity(o); setToCity(d) }}
                  >
                    {o} → {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="stack">
              {filteredBuses.map((bus) => {
                const available = 24 - bus.sold.length - bus.blocked.length
                return (
                  <div className="card bus-row" key={bus.id}>
                    <div>
                      <h3>
                        {bus.name}
                        <span className="badge">{bus.type}</span>
                      </h3>
                      <p className="muted" style={{ marginTop: 4 }}>
                        {bus.origin} → {bus.destination} • {bus.departure} – {bus.arrival} • {available} seats left
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <strong style={{ fontSize: '1.3rem' }}>₹{bus.price}</strong>
                      <button className="btn btn-green" onClick={() => openBus(bus)}>
                        Select Seats
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* SPLIT SEAT SELECTION VIEW */}
        {tab === 'tickets' && selectedBus && (
          <>
            <button className="btn btn-ghost" onClick={() => setSelectedBusId(null)}>
              ← Back to Buses
            </button>

            <div className="booking-split">
              <div className="card">
                <h2>{selectedBus.name}</h2>
                <p className="muted">{selectedBus.type} • Travel Date: {travelDate}</p>

                <div className="route-banner">
                  <div>
                    <div className="muted">Departure</div>
                    <strong>{selectedBus.departure}</strong>
                    <div className="muted">{selectedBus.origin}</div>
                  </div>
                  <strong>→</strong>
                  <div style={{ textAlign: 'right' }}>
                    <div className="muted">Arrival</div>
                    <strong>{selectedBus.arrival}</strong>
                    <div className="muted">{selectedBus.destination}</div>
                  </div>
                </div>

                <div className="stack" style={{ marginTop: 12 }}>
                  <div>
                    <label className="muted">Boarding Point</label>
                    <select className="select" value={boarding} onChange={(e) => setBoarding(e.target.value)}>
                      {selectedBus.boardingPoints.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="muted">Dropping Point</label>
                    <select className="select" value={dropping} onChange={(e) => setDropping(e.target.value)}>
                      {selectedBus.droppingPoints.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="legend">
                  <span className="legend-item"><span className="dot" style={{ background: 'var(--sold)' }} /> Sold</span>
                  <span className="legend-item"><span className="dot" style={{ background: 'var(--blocked)' }} /> Blocked</span>
                  <span className="legend-item"><span className="dot" style={{ background: 'var(--accent-green)' }} /> Selected</span>
                  <span className="legend-item"><span className="dot" style={{ background: 'var(--available)', border: '1px solid #999' }} /> Available</span>
                </div>

                <div className="seat-layout-wrap">
                  <div className="seat-grid">
                    {ROWS.map((row) =>
                      [1, 2, 'aisle', 3, 4].map((col, idx) => {
                        if (col === 'aisle') return <div key={`${row}-a-${idx}`} />
                        const seat = `${row}${col}`
                        const isSold = selectedBus.sold.includes(seat)
                        const isBlocked = selectedBus.blocked.includes(seat)
                        const isSelected = selectedSeats.includes(seat)
                        return (
                          <button
                            key={seat}
                            disabled={isSold || isBlocked}
                            onClick={() => toggleSeat(seat)}
                            className={`seat ${isSold ? 'sold' : isBlocked ? 'blocked' : isSelected ? 'selected' : 'available'}`}
                          >
                            {seat}
                          </button>
                        )
                      })
                    )}
                  </div>

                  <div>
                    <div className="fare-row">
                      <span className="muted">Your Seats</span>
                      <strong>{selectedSeats.length ? selectedSeats.join(', ') : '-'}</strong>
                    </div>
                    <div className="fare-row">
                      <span className="muted">Per Seat Fare</span>
                      <strong>₹{selectedBus.price}</strong>
                    </div>
                    <div className="fare-row">
                      <span className="muted">Service Charge</span>
                      <strong>₹{serviceFee}</strong>
                    </div>
                    <div className="fare-total">
                      <span>Subtotal</span>
                      <span>₹{grandTotal}</span>
                    </div>

                    <form onSubmit={handleBook} className="stack" style={{ marginTop: 8 }}>
                      <input
                        className="input"
                        placeholder="Passenger Name"
                        value={passengerName}
                        onChange={(e) => setPassengerName(e.target.value)}
                        required
                      />
                      <input
                        className="input"
                        placeholder="Contact Number"
                        value={passengerPhone}
                        onChange={(e) => setPassengerPhone(e.target.value)}
                        required
                      />
                      <button className="btn btn-green" type="submit" disabled={!selectedSeats.length}>
                        Buy Now
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 2. BOOKING MANAGEMENT */}
        {tab === 'bookings' && (
          <div className="stack">
            {bookings.length === 0 ? (
              <div className="card">
                <p className="muted">No bookings yet. Go to Buy Tickets to book your first ride!</p>
              </div>
            ) : (
              bookings.map((t) => (
                <div className="card bus-row" key={t.id}>
                  <div>
                    <h3>
                      {t.busName}
                      <span className="badge">{t.id}</span>
                      <span className="badge">{t.status}</span>
                    </h3>
                    <p className="muted" style={{ marginTop: 4 }}>
                      {t.route} • {t.date} • {t.departure} • Seats: <strong>{t.seats.join(', ')}</strong>
                    </p>
                    <p className="muted">
                      {t.boarding} → {t.dropping} • Passenger: {t.passengerName}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <strong>₹{t.total}</strong>
                    {t.status === 'Confirmed' && (
                      <button className="btn btn-danger" onClick={() => cancelBooking(t.id)}>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 3. OPERATOR DASHBOARD */}
        {tab === 'operator' && (
          <>
            <div className="stats-grid">
              <div className="card">
                <div className="muted">Total Revenue</div>
                <div className="stat-value">₹{totalRevenue}</div>
              </div>
              <div className="card">
                <div className="muted">Seats Sold</div>
                <div className="stat-value">{seatsSold}</div>
              </div>
              <div className="card">
                <div className="muted">Active Buses</div>
                <div className="stat-value">{buses.length}</div>
              </div>
            </div>

            <div className="card">
              <h3>Add New Bus & Route</h3>
              <form className="form-grid" onSubmit={handleAddBus}>
                <input
                  className="input"
                  placeholder="Bus Name"
                  value={newBus.name}
                  onChange={(e) => setNewBus({ ...newBus, name: e.target.value })}
                  required
                />
                <input
                  className="input"
                  placeholder="Origin City"
                  value={newBus.origin}
                  onChange={(e) => setNewBus({ ...newBus, origin: e.target.value })}
                  required
                />
                <input
                  className="input"
                  placeholder="Destination City"
                  value={newBus.destination}
                  onChange={(e) => setNewBus({ ...newBus, destination: e.target.value })}
                  required
                />
                <input
                  className="input"
                  placeholder="Departure (e.g. 21:00)"
                  value={newBus.departure}
                  onChange={(e) => setNewBus({ ...newBus, departure: e.target.value })}
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Fare (₹)"
                  value={newBus.price}
                  onChange={(e) => setNewBus({ ...newBus, price: e.target.value })}
                />
                <button className="btn btn-accent" type="submit">Add Bus</button>
              </form>
            </div>

            <div className="stack">
              {buses.map((b) => (
                <div className="card bus-row" key={b.id}>
                  <div>
                    <strong>{b.name}</strong> <span className="badge">{b.id}</span>
                    <div className="muted">{b.origin} → {b.destination} • {b.departure}</div>
                  </div>
                  <div className="muted">
                    Sold: <strong>{b.sold.length}</strong> / 24 • Fare: <strong>₹{b.price}</strong>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}