export const hotels = [
  { id: 'h1', name: 'The Leela Palace Udaipur', location: 'Udaipur, Rajasthan', description: 'A regal lakeside retreat with timeless architecture, serene gardens and unmatched views of Lake Pichola.', rating: 4.9, reviews: 428, price: 18500, suitePrice: 26400, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=85', category: 'Luxury', amenities: ['Pool', 'Spa', 'Lake view', 'Breakfast'] },
  { id: 'h2', name: 'Taj Exotica Resort & Spa', location: 'Goa, India', description: 'An elegant beachfront escape set along a pristine stretch of Benaulim, made for slow, sunlit days.', rating: 4.8, reviews: 312, price: 12900, suitePrice: 21500, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85', category: 'Beach', amenities: ['Private beach', 'Pool', 'Spa', 'Restaurant'] },
  { id: 'h3', name: 'The Oberoi Rajvilas', location: 'Jaipur, Rajasthan', description: 'Royal Indian hospitality meets modern comfort in a lush oasis just outside the Pink City.', rating: 4.9, reviews: 256, price: 22400, suitePrice: 32000, image: 'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?auto=format&fit=crop&w=1200&q=85', category: 'Heritage', amenities: ['Garden', 'Pool', 'Fine dining', 'Gym'] },
  { id: 'h4', name: 'The Kumaon', location: 'Almora, Uttarakhand', description: 'A quiet mountain hideaway where thoughtful design and Himalayan panoramas meet.', rating: 4.7, reviews: 184, price: 9800, suitePrice: 14500, image: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=85', category: 'Nature', amenities: ['Mountain view', 'Bonfire', 'Restaurant', 'Yoga'] },
  { id: 'h5', name: 'ITC Grand Chola', location: 'Chennai, Tamil Nadu', description: 'A landmark city hotel blending grand Dravidian inspiration with impeccable modern service.', rating: 4.6, reviews: 501, price: 11200, suitePrice: 18900, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85', category: 'City', amenities: ['Pool', 'Business centre', 'Gym', 'Breakfast'] },
  { id: 'h6', name: 'Wildflower Hall', location: 'Shimla, Himachal Pradesh', description: 'A storied Himalayan retreat surrounded by cedar forests and crisp mountain air.', rating: 4.8, reviews: 219, price: 15600, suitePrice: 24800, image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=85', category: 'Nature', amenities: ['Valley view', 'Spa', 'Pool', 'Dining'] }
]

export const destinations = [
  { name: 'Goa', count: '1,240 stays', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=85' },
  { name: 'Udaipur', count: '386 stays', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=85' },
  { name: 'Manali', count: '542 stays', image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Manali_City.jpg/960px-Manali_City.jpg' },
  { name: 'Jaipur', count: '768 stays', image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=85' }
]

export const rooms = [
  { id: 'r1', name: 'Deluxe Lake View Room', description: 'Spacious room with a private balcony overlooking the water.', capacity: 2, price: 18500, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=85' },
  { id: 'r2', name: 'Royal Suite', description: 'A generous suite with a living room and panoramic lake views.', capacity: 3, price: 26400, image: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=85' }
]

export function roomsForHotel(hotel) {
  if (!hotel) return []
  return rooms.map((room, index) => ({
    ...room,
    id: `${hotel.id}-${room.id}`,
    price: index === 0 ? hotel.price : hotel.suitePrice
  }))
}
