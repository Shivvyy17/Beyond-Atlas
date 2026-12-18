
import ServiceNotice from '../components/ServiceNotice';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Package,
  BookOpen,
  Users,
  Star,
  TicketPercent,
  Home,
  Plane
} from 'lucide-react';

import ThemeToggle from '../components/ThemeToggle';

export default function AdminLayout() {
  const links = [
    ['/admin', LayoutDashboard, 'Dashboard'],
    ['/admin/destinations', Map, 'Destinations'],
    ['/admin/packages', Package, 'Packages'],
    ['/admin/bookings', BookOpen, 'Bookings'],
    ['/admin/users', Users, 'Users'],
    ['/admin/reviews', Star, 'Reviews'],
    ['/admin/coupons', TicketPercent, 'Coupons']
  ];

  return (
    <div className="admin-shell">

      <aside className="admin-side">

        <div className="admin-brand">
          <Link to="/" className="logo">
            <span className="logo-mark">
              <Plane size={19} />
            </span>
            Beyond <span>Atlas</span>
          </Link>

          <ThemeToggle />
        </div>

        <div className="admin-nav">
          {links.map(([to, Icon, label]) => (
            <NavLink
              end={to === '/admin'}
              key={to}
              to={to}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </div>

        <Link className="admin-back" to="/">
          <Home />
          Public site
        </Link>

      </aside>

      <main className="admin-main">
        <ServiceNotice />
        <Outlet />
      </main>

    </div>
  );
}
