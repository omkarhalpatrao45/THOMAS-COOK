import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, UserRound, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const { account, signOut, sessionError } = useAuth()
  const navigate = useNavigate()
  const handleAccount = async () => {
    if (!account) return navigate('/sign-in')
    try {
      await signOut()
      navigate('/')
    } catch {
      setError('Could not sign out. Please try again.')
    }
  }
  return <><header className="navbar"><div className="nav-inner">
    <Link to="/" className="brand"><span className="brand-mark">TC</span><span>THOMAS <b>COOK</b></span></Link>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'}>
      <NavLink to="/" onClick={() => setOpen(false)}>Discover</NavLink><NavLink to="/hotels" onClick={() => setOpen(false)}>Stays</NavLink><NavLink to="/bookings" onClick={() => setOpen(false)}>My bookings</NavLink>
    </nav>
    <button className="account-btn" onClick={handleAccount}>
      <UserRound size={17} /><span>{account ? 'Sign out' : 'Sign in'}</span><ChevronDown size={15} />
    </button>
  </div></header>
  {(error || sessionError) && <div className="session-alert" role="alert">{error || sessionError}</div>}
  </>
}
