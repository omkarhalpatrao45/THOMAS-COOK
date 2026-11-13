import { Users, Check, ArrowRight } from 'lucide-react'
import { currency } from '../utils/format'

export default function RoomCard({ room, onSelect }) {
  const unavailable = room.availableRooms === 0

  return (
    <article className="room-card" style={unavailable ? { opacity: 0.55 } : {}}>
      <img src={room.image} alt={room.name} />
      <div className="room-content">
        <div>
          <h3>{room.name}</h3>
          <p>{room.description}</p>
          <span className="capacity"><Users size={15} /> Up to {room.capacity} guests</span>
          {room.availableRooms !== null && (
            <span className="capacity" style={{ marginLeft: 14, color: unavailable ? '#a84038' : '#297264' }}>
              {unavailable ? 'Sold out for these dates' : `${room.availableRooms} room${room.availableRooms !== 1 ? 's' : ''} left`}
            </span>
          )}
          <div className="room-includes">
            <span><Check size={14} /> Free cancellation</span>
            <span><Check size={14} /> Breakfast included</span>
          </div>
        </div>
        <div className="room-price">
          <strong>{currency(room.price)}</strong>
          <small>per night</small>
          <button className="button primary" onClick={() => onSelect(room)} disabled={unavailable}>
            {unavailable ? 'Unavailable' : <>{`Select room`} <ArrowRight size={16} /></>}
          </button>
        </div>
      </div>
    </article>
  )
}
