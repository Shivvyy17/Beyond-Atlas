
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, UserCircle, Plane } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import NewsletterForm from './NewsletterForm';
import ServiceNotice from '../components/ServiceNotice';

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  const closeMenu = () => setOpen(false);

  return (
    <div className="app">

      <header className="header">

        <Link to="/" className="logo" onClick={closeMenu}>
          <span className="logo-mark">
            <Plane size={19} />
          </span>
          Beyond <span>Atlas</span>
        </Link>

        <nav className={open ? 'nav open' : 'nav'}>
          <NavLink to="/" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/destinations" onClick={closeMenu}>Destinations</NavLink>
          <NavLink to="/packages" onClick={closeMenu}>Packages</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>

          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={closeMenu}>Admin</NavLink>
          )}
        </nav>

        <div className="header-actions">

          {user ? (
            <Link className="user-pill" to="/my-bookings">
              <UserCircle size={19} />
              <span>{user.name}</span>
            </Link>
          ) : (
            <Link className="login" to="/login">Sign in</Link>
          )}

          <ThemeToggle />

          <Link className="button compact" to="/packages">
            Explore Trips
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            className="menu"
            onClick={() => setOpen(v => !v)}
          >
            {open ? <X /> : <Menu />}
          </button>

        </div>
      </header>

      <main>
        <ServiceNotice />
        {children || <Outlet />}
      </main>

      <footer>

        <div className="footer-brand">
          <Link to="/" className="logo">
            <span className="logo-mark">
              <Plane size={17} />
            </span>
            Beyond <span>Atlas</span>
          </Link>

          <p>
            Discover extraordinary destinations, thoughtfully
            planned journeys and travel experiences worth remembering.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <Link to="/destinations">Destinations</Link>
          <Link to="/packages">Travel Packages</Link>
          <Link to="/faq">FAQs</Link>
        </div>

        <div>
          <h4>About Us</h4>
          <Link to="/about">Our Story</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/my-bookings">My Bookings</Link>
        </div>

        <div>
          <h4>Travel Inspiration</h4>
          <p>Get inspired for your next journey.</p>
          <NewsletterForm />
        </div>

        <small>
          © 2026 Beyond Atlas. All rights reserved.
        </small>

      </footer>
    </div>
  );
}
