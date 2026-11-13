import { currency } from '../utils/format'

export default function BookingSummary({ hotel, room, form, breakdown, estimateMessage }) {
  const nights  = form?.nights || 1
  // Use backend breakdown when available, otherwise estimate locally
  const sub     = breakdown ? Number(breakdown.subtotal) : room.price * nights
  const tax     = breakdown ? Number(breakdown.taxes)    : Math.round(sub * 0.12)
  const total   = breakdown ? Number(breakdown.total)    : sub + tax
  const isLive  = !!breakdown

  return (
    <aside className="booking-summary">
      <h3>Your stay</h3>
      <div className="summary-hotel">
        <img src={hotel.image} alt="" />
        <div>
          <strong>{hotel.name}</strong>
          <span>{room.name}</span>
        </div>
      </div>
      <div className="summary-row"><span>Check-in</span><strong>{form?.checkIn || '—'}</strong></div>
      <div className="summary-row"><span>Check-out</span><strong>{form?.checkOut || '—'}</strong></div>
      <div className="summary-row"><span>Guests</span><strong>{form?.guests || 2} guests</strong></div>
      <hr />
      <div className="summary-row">
        <span>{currency(room.price)} × {nights} night{nights !== 1 ? 's' : ''}</span>
        <strong>{currency(sub)}</strong>
      </div>
      <div className="summary-row"><span>Taxes &amp; fees (12%)</span><strong>{currency(tax)}</strong></div>
      <div className="total-row">
        <span>Total {isLive ? '' : <small style={{ fontWeight: 400, fontSize: 10 }}>(estimate)</small>}</span>
        <strong>{currency(total)}</strong>
      </div>
      {estimateMessage && <p className="summary-estimate-note" role="status">{estimateMessage}</p>}
    </aside>
  )
}
