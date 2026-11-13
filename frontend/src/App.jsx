import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Hotels from './pages/Hotels'
import Details from './pages/Details'
import Booking from './pages/Booking'
import Confirmation from './pages/Confirmation'
import Bookings from './pages/Bookings'
import SignIn from './pages/SignIn'
import { AuthProvider, useAuth } from './auth/AuthContext'

function ProtectedBooking() {
  const { account, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="loading">Loading your account…</div>
  if (!account) {
    const returnTo = `${location.pathname}${location.search}`
    return <Navigate to={`/sign-in?returnTo=${encodeURIComponent(returnTo)}`} replace />
  }
  return <Booking />
}

function AppRoutes() {
  return <div className="app"><Navbar/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/hotels" element={<Hotels/>}/>
    <Route path="/hotels/:id" element={<Details/>}/>
    <Route path="/sign-in" element={<SignIn/>}/>
    <Route path="/booking" element={<ProtectedBooking/>}/>
    <Route path="/confirmation" element={<Confirmation/>}/>
    <Route path="/bookings" element={<Bookings/>}/>
  </Routes><Footer/></div>
}

export default function App() {
  return <AuthProvider><AppRoutes/></AuthProvider>
}
