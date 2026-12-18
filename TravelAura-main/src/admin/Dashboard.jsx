
import { useEffect, useMemo, useState } from 'react';
import { reportError } from '../lib/feedback';
import { db } from '../lib/dataService';

const emptyData = {
  bookings: [],
  users: [],
  packages: [],
  destinations: []
};

export default function Dashboard() {
  const [data, setData] = useState(emptyData);

  const load = () =>
    Promise.all([
      Promise.resolve(db.getBookings({ admin: true })),
      Promise.resolve(db.getUsers()),
      Promise.resolve(db.getPackages({ admin: true })),
      Promise.resolve(db.getDestinations({ admin: true }))
    ])
      .then(([bookings, users, packages, destinations]) => {
        setData({ bookings, users, packages, destinations });
      })
      .catch(reportError);

  useEffect(() => {
    load();

    const refresh = () => load();

    window.addEventListener('travelaura-change', refresh);
    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('travelaura-change', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const revenue = useMemo(
    () =>
      data.bookings
        .filter(
          booking =>
            String(booking.paymentStatus).toLowerCase() === 'paid'
        )
        .reduce(
          (sum, booking) =>
            sum +
            Number(booking.totalAmount ?? booking.total ?? 0),
          0
        ),
    [data.bookings]
  );

  const pending = data.bookings.filter(
    booking => booking.paymentStatus === 'pending'
  ).length;

  const stats = [
    ['Total Bookings', data.bookings.length],
    [
      'Customers',
      data.users.filter(user => user.role !== 'admin').length
    ],
    ['Travel Packages', data.packages.length],
    ['Destinations', data.destinations.length],
    ['Total Revenue', `₹${revenue.toLocaleString('en-IN')}`],
    ['Pending Payments', pending],
    [
      'Confirmed Bookings',
      data.bookings.filter(
        booking => booking.bookingStatus === 'confirmed'
      ).length
    ]
  ];

  const bookingStatuses = [
    [
      'Pending',
      data.bookings.filter(
        booking => booking.bookingStatus === 'pending'
      ).length
    ],
    [
      'Confirmed',
      data.bookings.filter(
        booking => booking.bookingStatus === 'confirmed'
      ).length
    ],
    [
      'Completed',
      data.bookings.filter(
        booking => booking.bookingStatus === 'completed'
      ).length
    ],
    [
      'Cancelled',
      data.bookings.filter(
        booking => booking.bookingStatus === 'cancelled'
      ).length
    ]
  ];

  const pendingVerification = data.bookings.filter(
    booking =>
      booking.paymentStatus === 'pending' &&
      (
        booking.paymentSubmittedAt ||
        booking.transactionId ||
        booking.paymentScreenshot
      )
  );

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">BEYOND ATLAS · ADMINISTRATION</span>
          <h1>Dashboard</h1>
          <p className="muted">
            Manage your travel business and monitor its activity.
          </p>
        </div>
      </div>

      {/* Overview statistics */}

      <div className="stats">
        {stats.map(([label, value]) => (
          <div className="stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {/* Booking and revenue overview */}

      <div className="admin-grid-two">

        <section className="admin-panel">
          <h2>Booking Overview</h2>

          <div className="simple-chart">
            {bookingStatuses.map(([label, value]) => (
              <div key={label}>
                <span>
                  {label} <b>{value}</b>
                </span>

                <i
                  style={{
                    width: `${
                      data.bookings.length
                        ? Math.max(
                            5,
                            (value / data.bookings.length) * 100
                          )
                        : 0
                    }%`
                  }}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <h2>Revenue Snapshot</h2>

          <div className="revenue-big">
            ₹{revenue.toLocaleString('en-IN')}
          </div>

          <p className="muted">
            Revenue includes only bookings with a successful paid status.
          </p>
        </section>

      </div>

      {/* Recent bookings and payment verification */}

      <div className="admin-grid-two">

        <section className="admin-panel">
          <h2>Recent Bookings</h2>

          {data.bookings.slice(0, 6).map(booking => (
            <div className="mini-row" key={booking.id}>
              <div>
                <strong>{booking.customerName}</strong>
                <small>{booking.packageName}</small>
              </div>

              <span>{booking.bookingStatus}</span>
            </div>
          ))}

          {!data.bookings.length && (
            <p className="muted">
              No bookings available yet.
            </p>
          )}
        </section>

        <section className="admin-panel">
          <h2>Payment Verification</h2>

          {pendingVerification.slice(0, 6).map(booking => (
            <div className="mini-row" key={booking.id}>
              <div>
                <strong>{booking.customerName}</strong>
                <small>
                  ₹{Number(
                    booking.totalAmount || 0
                  ).toLocaleString('en-IN')}
                </small>
              </div>

              <span>
                {booking.transactionId || 'Confirmation submitted'}
              </span>
            </div>
          ))}

          {!pendingVerification.length && (
            <p className="muted">
              No payments are waiting for verification.
            </p>
          )}
        </section>

      </div>
    </>
  );
}
