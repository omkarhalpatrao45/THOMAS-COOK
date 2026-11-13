import { useSearchParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { SlidersHorizontal, ChevronDown } from 'lucide-react'
import HotelSearchForm from '../components/HotelSearchForm'
import HotelCard from '../components/HotelCard'
import { hotels as staticHotels } from '../data'
import { EmptyState, LoadingSpinner, ErrorMessage } from '../components/Common'
import { hotelApi } from '../services/api'

export default function Hotels() {
  const [params] = useSearchParams()
  const destination = params.get('destination') || ''
  const search = params.toString()

  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [max, setMax] = useState(35000)
  const [rating, setRating] = useState(0)
  const [sort, setSort] = useState('recommended')
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => {
    setLoading(true)
    setFetchError('')
    hotelApi.search({ destination: destination || undefined })
      .then(res => {
        // API returns rooms[].price; use the lowest room price as the card price
        const mapped = res.data.map(h => ({
          ...h,
          image: h.image || staticHotels.find(s => s.id === h.id)?.image || '',
          price: h.rooms?.length ? Math.min(...h.rooms.map(r => Number(r.price))) : 0
        }))
        setHotels(mapped)
      })
      .catch(() => {
        setFetchError('Could not load hotels. Showing cached results.')
        setHotels(staticHotels.filter(h =>
          !destination ||
          h.location.toLowerCase().includes(destination.toLowerCase()) ||
          h.name.toLowerCase().includes(destination.toLowerCase())
        ))
      })
      .finally(() => setLoading(false))
  }, [destination])

  const results = useMemo(() =>
    hotels
      .filter(h => h.price <= max && h.rating >= rating)
      .sort((a, b) =>
        sort === 'price' ? a.price - b.price :
        sort === 'rating' ? b.rating - a.rating : 0
      ),
    [hotels, max, rating, sort]
  )

  return (
    <main className="listing-page">
      <div className="listing-search">
        <HotelSearchForm compact initial={{ destination, checkIn: params.get('checkIn') || '', checkOut: params.get('checkOut') || '', guests: params.get('guests') || '2' }} />
      </div>
      <div className="section listing-content">
        <div className="breadcrumbs">
          <a href="/">Home</a><span>/</span> Stays
          {destination && <><span>/</span><b>{destination}</b></>}
        </div>
        <div className="listing-header">
          <div>
            <div className="eyebrow">Your next escape</div>
            <h1>{destination ? `Stays in ${destination}` : 'Explore our stays'}</h1>
            <p>{loading ? 'Searching…' : `${results.length} beautiful properties to choose from`}</p>
          </div>
          <button className="filter-toggle button secondary" onClick={() => setFilterOpen(!filterOpen)}>
            <SlidersHorizontal size={17} /> Filters
          </button>
        </div>

        {fetchError && <div className="form-error" style={{ position: 'static', marginBottom: 16 }}>{fetchError}</div>}

        <div className="listing-layout">
          <aside className={filterOpen ? 'filters open' : 'filters'}>
            <div className="filter-title">
              <h3>Filter by</h3>
              <button onClick={() => { setMax(35000); setRating(0) }}>Reset</button>
            </div>
            <div className="filter-group">
              <label>Price per night <b>₹{max.toLocaleString('en-IN')}</b></label>
              <input aria-label="Maximum price per night" type="range" min="5000" max="35000" step="500" value={max} onChange={e => setMax(+e.target.value)} />
            </div>
            <div className="filter-group">
              <label>Guest rating</label>
              {[4.5, 4, 3.5].map(r => (
                <button className={rating === r ? 'rating-filter active' : 'rating-filter'} key={r} onClick={() => setRating(r)}>
                  <span>★</span> {r}+ <small>excellent</small>
                </button>
              ))}
            </div>
            <div className="filter-group">
              <label>Location</label>
              <p className="filter-muted">Showing destinations across India</p>
            </div>
          </aside>

          <div className="results">
            {loading ? <LoadingSpinner /> : (
              <>
                <div className="results-toolbar">
                  <span>{results.length} properties found</span>
                  <label>Sort by <select value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="recommended">Recommended</option>
                    <option value="price">Price: low to high</option>
                    <option value="rating">Top rated</option>
                  </select><ChevronDown size={15} /></label>
                </div>
                {results.length
                  ? <div className="hotel-grid">{results.map(h => <HotelCard key={h.id} hotel={h} search={search} />)}</div>
                  : <EmptyState message="Try widening your price range or searching a different destination." />
                }
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
