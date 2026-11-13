import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, MapPin, CalendarDays, XCircle } from 'lucide-react'
import { ConfirmationModal } from '../components/Common'
import { currency, formatDate } from '../utils/format'
import { hotelApi } from '../services/api'
import { useAuth } from '../auth/AuthContext'

export default function Bookings() {
  const { account } = useAuth()
  const [params]  = useSearchParams()
  const [ref,     setRef]     = useState(params.get('reference') || '')
  const [email,   setEmail]   = useState('')
  const [booking, setBooking] = useState(null)
  const [searched,setSearched]= useState(false)
  const [busy,    setBusy]    = useState(false)
  const [error,   setError]   = useState('')
  const [notice,  setNotice]  = useState('')
  const [modal,   setModal]   = useState(false)
  const [myBookings, setMyBookings] = useState([])
  const [accountError, setAccountError] = useState('')

  useEffect(() => {
    if (!account) {
      setMyBookings([])
      return
    }
    hotelApi.myBookings()
      .then(response => {
        setMyBookings(response.data)
        setAccountError('')
      })
      .catch(() => setAccountError('Could not load bookings for this account. Please try again.'))
  }, [account])

  const search = async e => {
    e.preventDefault()
    setSearched(true)
    setBooking(null)
    setError('')
    setNotice('')
    if (!ref.trim())   return setError('Enter a booking reference to search.')
    if (!email.trim()) return setError('Enter the email address used when booking.')
    setBusy(true)
    try {
      const res = await hotelApi.lookupBooking(ref.trim(), email.trim())
      setBooking(res.data)
    } catch (err) {
      setError(
        err?.response?.status === 404
          ? 'No booking was found for that reference and email combination.'
          : err?.response?.data?.message || err.message || 'Unable to retrieve this booking.'
      )
    } finally {
      setBusy(false)
    }
  }

  const cancel = async () => {
    setBusy(true)
    setError('')
    try {
      const res = await hotelApi.cancelBooking(booking.reference || ref.trim())
      const updated = res.data?.booking || res.data
      setBooking({ ...booking, ...updated, status: updated?.status || 'CANCELLED' })
      setMyBookings(items => items.map(item =>
        item.reference === (booking.reference || ref.trim())
          ? { ...item, ...updated, status: updated?.status || 'CANCELLED' }
          : item
      ))
      setNotice('Your booking has been cancelled successfully.')
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to cancel this booking.')
    } finally {
      setBusy(false)
      setModal(false)
    }
  }

  const isCancelled = String(booking?.status || '').toUpperCase() === 'CANCELLED'

  return (
    <main className="bookings-page">
      <div className="section bookings-content">
        <div className="eyebrow">Your journeys</div>
        <h1>My <em>bookings.</em></h1>
        <p className="page-lead">
          {account
            ? `Signed in as ${account.email}. Your bookings are listed below.`
            : 'Retrieve your booking using its reference number and email address.'}
        </p>

        {account && (
          <section className="account-bookings">
            <h2>Your account bookings</h2>
            {accountError && <div className="form-error" role="alert">{accountError}</div>}
            {!accountError && myBookings.length === 0 && (
              <p className="account-bookings-empty">No bookings are linked to this account yet.</p>
            )}
            {myBookings.map(item => (
              <article className="account-booking" key={item.id}>
                <div>
                  <span className="account-booking-status">{item.status}</span>
                  <h3>{item.hotel?.name || 'Hotel stay'}</h3>
                  <p>{formatDate(item.checkIn)} – {formatDate(item.checkOut)} · {item.room?.name}</p>
                </div>
                <strong>{currency(item.total)}</strong>
                {String(item.status).toUpperCase() !== 'CANCELLED' && (
                  <button className="cancel-link" onClick={() => { setBooking(item); setModal(true) }}>
                    <XCircle size={16} /> Cancel
                  </button>
                )}
              </article>
            ))}
          </section>
        )}

        <form className="booking-lookup-form" onSubmit={search}>
          <div className="lookup-fields">
            <label>Booking reference
              <div className="lookup-input-wrap">
                <Search size={16} />
                <input
                  value={ref}
                  onChange={e => setRef(e.target.value)}
                  placeholder="e.g. TCABC123DEF456"
                  aria-label="Booking reference"
                />
              </div>
            </label>
            <label>Email address
              <div className="lookup-input-wrap">
                <Search size={16} style={{ opacity: 0 }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email used when booking"
                  aria-label="Email address"
                />
              </div>
            </label>
          </div>
          <button className="button primary" disabled={busy}>{busy ? 'Please wait…' : 'Find booking'}</button>
        </form>

        {error  && <div className="form-error"  role="alert">{error}</div>}
        {notice && <div className="form-success" role="status">{notice}</div>}

        {booking ? (
          <div className="booking-result">
            <div className="result-status">
              <span className="status-dot" style={isCancelled ? { background: '#a84038' } : {}} />
              {booking.status} <b>#{booking.reference}</b>
            </div>
            <div className="result-main">
              {booking.hotel?.image && <img src={booking.hotel.image} alt={booking.hotel?.name || 'Hotel'} />}
              <div>
                <h2>{booking.hotel?.name || 'Hotel stay'}</h2>
                <p><MapPin size={15} /> {booking.hotel?.location || ''}</p>
                <div className="result-details">
                  <span><CalendarDays size={15} /> {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}</span>
                  <span>{booking.room?.name || ''}</span>
                  <span>{booking.guests} guest{booking.guests !== 1 ? 's' : ''}</span>
                </div>
              </div>
              <strong className="result-total">
                {booking.total != null ? currency(booking.total) : ''}
                <small>Total incl. taxes</small>
              </strong>
            </div>
            {!isCancelled && account
              && booking.guest?.email?.toLowerCase() === account.email.toLowerCase() && (
              <button className="cancel-link" disabled={busy} onClick={() => setModal(true)}>
                <XCircle size={16} /> Cancel booking
              </button>
            )}
          </div>
        ) : !searched ? (
          <div className="booking-hint">
            <h3>Looking for a booking?</h3>
            <p>Enter your booking reference and email address above to view or manage your stay.</p>
          </div>
        ) : !error && (
          <div className="booking-empty">
            <h3>Booking not found</h3>
            <p>Check the reference and email address and try again.</p>
          </div>
        )}
      </div>

      {modal && <ConfirmationModal onCancel={() => setModal(false)} onConfirm={cancel} />}
    </main>
  )
}
