import { currency, formatDate } from '../utils/format'

export default function PrintConfirmation({ reference, hotel, room, form, nights, subtotal, taxes, total }) {
  return (
    <div className="print-slip" aria-hidden="true">
      <div className="print-header">
        <div className="print-brand">TC &nbsp; THOMAS COOK</div>
        <div className="print-title">Booking Confirmation</div>
      </div>

      <div className="print-ref">
        <span>Booking Reference</span>
        <strong>{reference}</strong>
      </div>

      <div className="print-section">
        <div className="print-row"><span>Status</span><b>CONFIRMED</b></div>
        <div className="print-row"><span>Guest name</span><b>{form.name}</b></div>
        <div className="print-row"><span>Email</span><b>{form.email}</b></div>
        <div className="print-row"><span>Phone</span><b>{form.phone}</b></div>
      </div>

      <div className="print-section">
        <div className="print-row"><span>Hotel</span><b>{hotel.name}</b></div>
        <div className="print-row"><span>Location</span><b>{hotel.location}</b></div>
        <div className="print-row"><span>Room type</span><b>{room.name}</b></div>
      </div>

      <div className="print-section">
        <div className="print-row"><span>Check-in</span><b>{formatDate(form.checkIn)}</b></div>
        <div className="print-row"><span>Check-out</span><b>{formatDate(form.checkOut)}</b></div>
        <div className="print-row"><span>Nights</span><b>{nights}</b></div>
        <div className="print-row"><span>Guests</span><b>{form.guests}</b></div>
      </div>

      <div className="print-section print-pricing">
        <div className="print-row"><span>Room rate</span><b>{currency(room.price)} / night</b></div>
        {subtotal != null && <div className="print-row"><span>Subtotal</span><b>{currency(subtotal)}</b></div>}
        {taxes   != null && <div className="print-row"><span>Taxes &amp; fees (12%)</span><b>{currency(taxes)}</b></div>}
        <div className="print-row print-total"><span>Total paid</span><b>{currency(total)}</b></div>
      </div>

      <div className="print-footer">
        This is a computer-generated confirmation. No signature required. &nbsp;|&nbsp; thomascook.com
      </div>
    </div>
  )
}
