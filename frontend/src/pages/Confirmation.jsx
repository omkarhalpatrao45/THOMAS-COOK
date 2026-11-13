import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, CalendarDays, MapPin, UserRound, ArrowRight, Printer } from 'lucide-react'
import { currency, formatDate } from '../utils/format'
import PrintConfirmation from '../components/PrintConfirmation'

export default function Confirmation() {
  const { state } = useLocation()

  if (!state?.reference || !state?.hotel || !state?.room || !state?.form)
    return (
      <main className="confirmation-page">
        <div className="confirmation-wrap">
          <div className="eyebrow">Booking details unavailable</div>
          <h1>Open your booking from <em>My Bookings.</em></h1>
          <p className="confirmation-lead">A confirmation is shown only after the booking service returns a reference.</p>
          <Link to="/bookings" className="button primary">Find my booking <ArrowRight size={16} /></Link>
        </div>
      </main>
    )

  const { hotel, room, form, nights, reference, total, subtotal, taxes } = state

  return (
    <main className="confirmation-page">
      {/* ── print slip — hidden on screen, shown only when printing ── */}
      <PrintConfirmation
        reference={reference}
        hotel={hotel}
        room={room}
        form={form}
        nights={nights}
        subtotal={subtotal}
        taxes={taxes}
        total={total}
      />

      {/* ── screen view ── */}
      <div className="confirmation-wrap no-print">
        <div className="success-icon"><CheckCircle2 size={42} /></div>
        <div className="eyebrow">Booking confirmed</div>
        <h1>Pack your bags,<br /><em>{form.name.split(' ')[0]}.</em></h1>
        <p className="confirmation-lead">Your stay is confirmed. Keep your reference number safe.</p>

        <div className="reference">
          Booking reference <strong>{reference}</strong>
        </div>

        <div className="confirmation-card">
          <img src={hotel.image} alt={hotel.name} />
          <div className="confirmation-details">
            <div>
              <span className="eyebrow">Your stay</span>
              <h2>{hotel.name}</h2>
              <p><MapPin size={15} /> {hotel.location}</p>
            </div>
            <div className="confirmation-grid">
              <span>
                <CalendarDays />
                <small>Check-in</small>
                <b>{formatDate(form.checkIn)}</b>
              </span>
              <span>
                <CalendarDays />
                <small>Check-out</small>
                <b>{formatDate(form.checkOut)}</b>
              </span>
              <span>
                <UserRound />
                <small>Guests</small>
                <b>{form.guests} guest{+form.guests !== 1 ? 's' : ''}</b>
              </span>
              <span>
                <CheckCircle2 />
                <small>Room</small>
                <b>{room.name}</b>
              </span>
              <span>
                <small>Nights</small>
                <b>{nights} night{nights !== 1 ? 's' : ''}</b>
              </span>
              <span>
                <small>Room rate</small>
                <b>{currency(room.price)} / night</b>
              </span>
              {subtotal != null && (
                <span>
                  <small>Subtotal</small>
                  <b>{currency(subtotal)}</b>
                </span>
              )}
              {taxes != null && (
                <span>
                  <small>Taxes (12%)</small>
                  <b>{currency(taxes)}</b>
                </span>
              )}
              <span style={{ gridColumn: 'span 2' }}>
                <strong className="amount">{currency(total)}</strong>
                <small>Total amount paid</small>
              </span>
            </div>
          </div>
        </div>

        <div className="confirmation-actions">
          <button className="button secondary print-btn" onClick={() => window.print()}>
            <Printer size={16} /> Print / Save as PDF
          </button>
          <Link to={`/bookings?reference=${encodeURIComponent(reference)}`} className="button primary">
            View my bookings <ArrowRight size={16} />
          </Link>
          <Link to="/" className="button secondary">Return home</Link>
        </div>
      </div>
    </main>
  )
}
