
import { useEffect, useMemo, useState } from 'react';
import { withFeedback, reportError } from '../lib/feedback';
import { db } from '../lib/dataService';

export default function ManageBookings() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState(null);

  const load = withFeedback(() =>
    Promise.resolve(db.getBookings({ admin: true }))
      .then(setList)
      .catch(reportError)
  );

  useEffect(() => {
    load();
  }, []);

  const shown = useMemo(
    () =>
      list.filter(
        booking =>
          (
            status === 'all' ||
            booking.bookingStatus === status ||
            booking.paymentStatus === status
          ) &&
          (
            !search ||
            `${booking.id} ${booking.customerName} ${booking.packageName}`
              .toLowerCase()
              .includes(search.toLowerCase())
          )
      ),
    [list, search, status]
  );

  const update = withFeedback(async (id, patch) => {
    await db.updateBooking(id, patch);
    await load();

    if (selected?.id === id) {
      setSelected(current => ({ ...current, ...patch }));
    }
  });

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">BEYOND ATLAS · ADMINISTRATION</span>
          <h1>Manage Bookings</h1>
          <p className="muted">
            Review customer reservations and manage booking requests.
          </p>
        </div>
      </div>

      {/* Search and filters */}

      <div className="admin-filters">
        <input
          placeholder="Search customer, package or booking ID"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          value={status}
          onChange={event => setStatus(event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancellation_requested">
            Cancellation requested
          </option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected payment</option>
        </select>
      </div>

      {/* Booking records */}

      <div className="admin-table">

        {shown.map(booking => (
          <div
            className="admin-row admin-booking"
            key={booking.id}
          >
            <div>
              <strong>{booking.customerName}</strong>
              <small>
                {booking.packageName}
                <br />
                {booking.id}
              </small>
            </div>

            <span>
              {booking.travelDate}
              <br />
              {Number(booking.adults) + Number(booking.children)} people
            </span>

            <span>
              ₹{Number(booking.totalAmount || 0).toLocaleString('en-IN')}
            </span>

            <div>
              <span className={`status status-${booking.paymentStatus}`}>
                {booking.paymentStatus}
              </span>

              <span className={`status status-${booking.bookingStatus}`}>
                {booking.bookingStatus}
              </span>
            </div>

            <div className="admin-actions">

              <button onClick={() => setSelected(booking)}>
                View details
              </button>

              {booking.paymentStatus === 'pending' &&
                (
                  booking.paymentSubmittedAt ||
                  booking.transactionId ||
                  booking.paymentScreenshot
                ) && (
                  <>
                    <button
                      onClick={() =>
                        update(booking.id, {
                          paymentStatus: 'paid',
                          bookingStatus: 'confirmed'
                        })
                      }
                    >
                      Approve payment
                    </button>

                    <button
                      onClick={() =>
                        update(booking.id, {
                          paymentStatus: 'rejected',
                          bookingStatus: 'payment_failed'
                        })
                      }
                    >
                      Reject payment
                    </button>
                  </>
                )}

              {booking.bookingStatus === 'cancellation_requested' && (
                <button
                  onClick={() =>
                    update(booking.id, {
                      bookingStatus: 'cancelled'
                    })
                  }
                >
                  Approve cancellation
                </button>
              )}

              {booking.bookingStatus === 'confirmed' && (
                <button
                  onClick={() =>
                    update(booking.id, {
                      bookingStatus: 'completed'
                    })
                  }
                >
                  Mark completed
                </button>
              )}

            </div>
          </div>
        ))}

        {!shown.length && (
          <p className="muted">
            No bookings found matching your search.
          </p>
        )}

      </div>

      {/* Booking details modal */}

      {selected && (
        <div
          className="modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal-card"
            onClick={event => event.stopPropagation()}
          >

            <button
              className="modal-close"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <span className="eyebrow">
              BEYOND ATLAS · BOOKING DETAILS
            </span>

            <h2>{selected.packageName}</h2>

            <p>
              <b>Booking ID:</b> {selected.id}
            </p>

            <p>
              <b>Customer:</b> {selected.customerName}
            </p>

            <p>
              <b>Email:</b> {selected.email}
            </p>

            <p>
              <b>Phone:</b> {selected.phone}
            </p>

            <p>
              <b>Travel dates:</b> {selected.travelDate} → {selected.returnDate}
            </p>

            <p>
              <b>Travelers:</b> {selected.adults} adults,{' '}
              {selected.children} children, {selected.rooms} room(s)
            </p>

            <p>
              <b>Total amount:</b>{' '}
              ₹{Number(selected.totalAmount || 0).toLocaleString('en-IN')}
            </p>

            <p>
              <b>Payment status:</b> {selected.paymentStatus}
            </p>

            <p>
              <b>Booking status:</b> {selected.bookingStatus}
            </p>

            <p>
              <b>Transaction ID:</b>{' '}
              {selected.transactionId || 'Not submitted'}
            </p>

            {selected.paymentScreenshot && (
              <img
                className="payment-preview large"
                src={selected.paymentScreenshot}
                alt="Customer payment proof"
              />
            )}

            <div className="admin-actions">

              <button
                onClick={() =>
                  update(selected.id, {
                    bookingStatus: 'confirmed'
                  })
                }
              >
                Confirm booking
              </button>

              <button
                onClick={() =>
                  update(selected.id, {
                    bookingStatus: 'cancelled'
                  })
                }
              >
                Cancel booking
              </button>

            </div>

          </div>
        </div>
      )}
    </>
  );
}
