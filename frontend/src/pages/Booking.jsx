import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { hotels as staticHotels, roomsForHotel } from '../data'
import { nightsBetween, today } from '../utils/format'
import BookingSummary from '../components/BookingSummary'
import { hotelApi } from '../services/api'
import { useAuth } from '../auth/AuthContext'

export default function Booking() {
  const { account } = useAuth()
  const [params]  = useSearchParams()
  const navigate  = useNavigate()

  const hotelId = params.get('hotel') || ''
  const roomId  = params.get('room')  || ''
  const fallbackHotel = staticHotels.find(h => h.id === hotelId) || staticHotels[0]
  const fallbackRoom = roomsForHotel(fallbackHotel).find(r => r.id === roomId)

  // hotel + room come from navigation state or static fallback while API loads
  const [hotel, setHotel] = useState(fallbackHotel)
  const [room,  setRoom]  = useState(fallbackRoom || {
    id: roomId, name: 'Selected room', capacity: 3, price: 0, image: fallbackHotel?.image || ''
  })

  const [form, setForm] = useState({
    name:    '',
    email:   '',
    phone:   '',
    checkIn:  params.get('checkIn')  || '',
    checkOut: params.get('checkOut') || '',
    guests:   params.get('guests')   || '2'
  })
  const [breakdown,   setBreakdown]   = useState(null)
  const [error,       setError]       = useState('')
  const [submitting,  setSubmitting]  = useState(false)

  useEffect(() => {
    if (!account) return
    setForm(current => ({
      ...current,
      name: current.name || account.name,
      email: account.email
    }))
  }, [account])

  // Fetch live hotel + room data
  useEffect(() => {
    if (!hotelId) return
    hotelApi.details(hotelId).then(res => {
      const h = res.data
      const fallback = staticHotels.find(s => s.id === h.id)
      const merged = {
        ...h,
        rooms: h.rooms?.length ? h.rooms : roomsForHotel(fallback),
        image: h.image || fallback?.image || ''
      }
      setHotel(merged)
      const r = merged.rooms?.find(r => r.id === roomId)
      if (r) setRoom({ ...r, price: Number(r.price), image: r.image || fallbackRoom?.image || merged.image })
    }).catch(() => {
      // Keep the priced static room so a local estimate is still available.
    })
  }, [hotelId, roomId])

  // Fetch backend price estimate whenever dates or room change
  const [estimateMessage, setEstimateMessage] = useState('')
  const fetchEstimate = useCallback(() => {
    if (!room?.id || !form.checkIn || !form.checkOut || form.checkOut <= form.checkIn) {
      setBreakdown(null)
      setEstimateMessage('')
      return
    }
    setEstimateMessage('Checking live price…')
    hotelApi.priceEstimate({ roomId: room.id, checkIn: form.checkIn, checkOut: form.checkOut, guests: +form.guests, rooms: 1 })
      .then(res => {
        setBreakdown(res.data)
        setEstimateMessage('')
      })
      .catch(() => {
        setBreakdown(null)
        setEstimateMessage('Live price unavailable; showing an estimate. The backend is required to confirm a booking.')
      })
  }, [room?.id, form.checkIn, form.checkOut, form.guests])

  useEffect(() => { fetchEstimate() }, [fetchEstimate])

  const update = (key, value) => setForm(old => ({ ...old, [key]: value }))

  const submit = async e => {
    e.preventDefault()
    setError('')
    if (!account) return navigate(`/sign-in?returnTo=${encodeURIComponent(`/booking?${params.toString()}`)}`)
    if (!form.name.trim() || !form.email || !form.phone || !form.checkIn || !form.checkOut)
      return setError('Please complete all required fields.')
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      return setError('Please enter a valid email address.')
    if (new Date(form.checkOut) <= new Date(form.checkIn))
      return setError('Check-out must be after check-in.')
    if (new Date(form.checkIn) < new Date(today))
      return setError('Check-in date cannot be in the past.')
    if (+form.guests < 1 || +form.guests > (room?.capacity || 3))
      return setError(`This room accommodates up to ${room?.capacity || 3} guests.`)

    setSubmitting(true)
    try {
      const res = await hotelApi.createBooking({
        hotelId: hotel.id,
        roomId:  room.id,
        guest:   { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
        checkIn:  form.checkIn,
        checkOut: form.checkOut,
        guests:  +form.guests,
        rooms:   1
      })
      const booking = res.data
      if (!booking?.reference) throw new Error('Booking service did not return a reference.')
      navigate('/confirmation', {
        state: {
          hotel,
          room:      { ...room, price: Number(room.price) },
          form,
          nights:    nightsBetween(form.checkIn, form.checkOut),
          reference: booking.reference,
          total:     booking.total,
          subtotal:  booking.subtotal,
          taxes:     booking.taxes,
          booking
        }
      })
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'We could not confirm your booking. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const nights = nightsBetween(form.checkIn, form.checkOut)

  return (
    <main className="booking-page">
      <div className="section booking-content">
        <div className="breadcrumbs">
          <Link to={`/hotels/${hotel?.id}`}><ArrowLeft size={14} /> Back to hotel</Link>
        </div>
        <div className="booking-head">
          <div className="eyebrow">Almost there</div>
          <h1>Complete your <em>booking.</em></h1>
          <p>Secure your stay at {hotel?.name}.</p>
        </div>

        <div className="booking-layout">
          <form className="booking-form" onSubmit={submit}>
            <div className="form-section">
              <h2>Guest information</h2>
              <p>We'll use these details to send your confirmation.</p>
              {error && <div className="form-error" role="alert">{error}</div>}
              <div className="input-grid">
                <label>Full name
                  <input required autoComplete="name" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Your full name" />
                </label>
                <label>Email address
                  <input type="email" required readOnly autoComplete="email" value={form.email} placeholder="you@example.com" />
                  <small>Email is linked to your account and cannot be changed.</small>
                </label>
                <label>Phone number
                  <input type="tel" required autoComplete="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+91 98765 43210" />
                </label>
              </div>
            </div>

            <div className="form-section">
              <h2>Your stay</h2>
              <div className="input-grid">
                <label>Check-in
                  <input type="date" min={today} required value={form.checkIn} onChange={e => update('checkIn', e.target.value)} />
                </label>
                <label>Check-out
                  <input type="date" min={form.checkIn || today} required value={form.checkOut} onChange={e => update('checkOut', e.target.value)} />
                </label>
                <label>Guests
                  <select value={form.guests} onChange={e => update('guests', e.target.value)}>
                    {Array.from({ length: room?.capacity || 3 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
                  </select>
                </label>
              </div>
            </div>

            <div className="secure-note">
              <LockKeyhole size={17} />
              <span><b>Your booking is secure</b><small>Your information is encrypted and protected.</small></span>
            </div>
            <button className="button primary confirm-btn" disabled={submitting}>
              {submitting ? 'Sending booking request…' : 'Confirm booking'}
            </button>
          </form>

          <BookingSummary hotel={hotel} room={room} form={{ ...form, nights }} breakdown={breakdown} estimateMessage={estimateMessage} />
        </div>
      </div>
    </main>
  )
}
