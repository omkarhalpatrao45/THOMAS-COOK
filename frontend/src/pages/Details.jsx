import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ArrowLeft, Heart, Share2, Star, MapPin, Wifi, Coffee, Dumbbell, Waves } from 'lucide-react'
import { hotels as staticHotels, roomsForHotel } from '../data'
import RoomCard from '../components/RoomCard'
import { LoadingSpinner, ErrorMessage } from '../components/Common'
import { hotelApi } from '../services/api'

export default function Details() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const checkIn  = params.get('checkIn')  || ''
  const checkOut = params.get('checkOut') || ''
  const guests   = params.get('guests')   || '2'

  const [hotel, setHotel]           = useState(null)
  const [availability, setAvail]    = useState([])   // [{id, name, capacity, price, availableRooms}]
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')

  useEffect(() => {
    setLoading(true)
    hotelApi.details(id)
      .then(res => {
        const h = res.data
        // merge Unsplash image from static data if API doesn't return one
        const fallback = staticHotels.find(s => s.id === h.id)
        const rooms = h.rooms?.length
          ? h.rooms
          : roomsForHotel(fallback)
        setHotel({ ...h, rooms, image: h.image || fallback?.image || '' })
      })
      .catch(() => {
        const fallback = staticHotels.find(s => s.id === id)
        if (fallback) {
          const rooms = roomsForHotel(fallback)
          setHotel({ ...fallback, rooms })
        }
        else setError('Hotel not found.')
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!hotel || !checkIn || !checkOut) return
    hotelApi.availability(hotel.id, { checkIn, checkOut, guests: +guests })
      .then(res => setAvail(res.data))
      .catch(() => setAvail([]))
  }, [hotel, checkIn, checkOut, guests])

  if (loading) return <main className="details-page"><div className="section"><LoadingSpinner /></div></main>
  if (error)   return <main className="details-page"><div className="section"><ErrorMessage message={error} /></div></main>
  if (!hotel)  return null

  const stay = new URLSearchParams()
  ;['checkIn', 'checkOut', 'guests'].forEach(k => { if (params.get(k)) stay.set(k, params.get(k)) })

  // Build room list: use availability data when dates are selected, otherwise use hotel.rooms
  const roomList = hotel.rooms?.map(r => {
    const avail = availability.find(a => a.id === r.id)
    return {
      id:             r.id,
      name:           r.name,
      description:    r.description || '',
      capacity:       r.capacity,
      price:          Number(r.price),
      image:          r.image || staticHotels.find(s => s.id === hotel.id)?.image || '',
      availableRooms: avail ? avail.availableRooms : null
    }
  }) || []

  const amenityIcons = [<Waves key="w" />, <Coffee key="c" />, <Dumbbell key="d" />, <Wifi key="wi" />]

  return (
    <main className="details-page">
      <div className="section details-content">
        <div className="breadcrumbs">
          <Link to="/hotels"><ArrowLeft size={14} /> Back to stays</Link>
        </div>

        <div className="detail-title">
          <div>
            <div className="hotel-meta">
              <span><Star size={15} fill="currentColor" /> {hotel.rating}</span>
              <span className="reviews">{hotel.reviews} reviews</span>
            </div>
            <h1>{hotel.name}</h1>
            <p className="location"><MapPin size={16} /> {hotel.location}</p>
          </div>
          <div className="detail-actions">
            <button><Heart size={18} /> Save</button>
            <button onClick={() => navigator.clipboard?.writeText(location.href)}><Share2 size={18} /> Share</button>
          </div>
        </div>

        <div className="gallery">
          <img className="gallery-main" src={hotel.image} alt={hotel.name} />
          <img src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=700&q=85" alt="Hotel pool" />
          <img src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=700&q=85" alt="Hotel interior" />
          <img src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=700&q=85" alt="Hotel spa" />
          <div className="more-photos">+ 24 photos</div>
        </div>

        <div className="detail-grid">
          <div className="about-hotel">
            <div className="eyebrow">About this stay</div>
            <h2>A place to <em>feel at home.</em></h2>
            <p>{hotel.description} Designed for unhurried mornings and memorable evenings, this is a stay that makes the destination feel even more special.</p>
            {hotel.amenities?.length > 0 && (
              <div className="amenities">
                <h3>Popular amenities</h3>
                <div>{hotel.amenities.map((a, i) => <span key={a}>{amenityIcons[i % 4]} {a}</span>)}</div>
              </div>
            )}
          </div>

          <div className="availability-card">
            <span className="available-dot" />
            {checkIn && checkOut
              ? `Checking availability for ${checkIn} – ${checkOut}`
              : 'Select dates to check availability'}
            <h3>Make it yours</h3>
            <p>Choose a room below to see the best available rate.</p>
            <button className="button primary" onClick={() => document.getElementById('rooms').scrollIntoView({ behavior: 'smooth' })}>
              See available rooms
            </button>
          </div>
        </div>

        <section className="rooms-section" id="rooms">
          <div className="section-head">
            <div>
              <div className="eyebrow">Stay your way</div>
              <h2>Choose your <em>room.</em></h2>
            </div>
            <span className="rooms-note">Rates include taxes &amp; fees</span>
          </div>
          {roomList.map(room => (
            <RoomCard
              key={room.id}
              room={room}
              onSelect={() => navigate(`/booking?hotel=${hotel.id}&room=${room.id}${stay.size ? `&${stay}` : ''}`)}
            />
          ))}
        </section>
      </div>
    </main>
  )
}
