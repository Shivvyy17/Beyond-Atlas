
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { db } from '../lib/dataService';

export default function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submitting = useRef(false);

  useEffect(() => {
    setLoading(true);
    setError('');

    Promise.resolve(db.getBooking(bookingId))
      .then((result) => {
        if (!result) {
          setError('We could not find this booking.');
          return;
        }

        setBooking(result);
      })
      .catch((failure) => {
        setError(
          failure.message || 'Unable to load booking details.'
        );
      })
      .finally(() => setLoading(false));
  }, [bookingId]);

  const submit = async (event) => {
    event.preventDefault();

    if (submitting.current) return;

    submitting.current = true;
    setError('');
    setBusy(true);

    try {
      await db.submitPayment(bookingId);
      setDone(true);
    } catch (failure) {
      setError(
        failure.code === 'permission-denied'
          ? 'Your confirmation could not be saved. Please contact our team.'
          : failure.message || 'Unable to submit confirmation.'
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <section className="section">
        <div className="empty">
          Loading your booking details...
        </div>
      </section>
    );
  }

  if (!booking) {
    return (
      <section className="section">
        <div className="empty">
          <h3>Booking unavailable</h3>
          <p>{error || 'We could not find this booking.'}</p>
          <button
            className="button secondary"
            onClick={() => navigate('/my-bookings')}
          >
            View my bookings
          </button>
        </div>
      </section>
    );
  }

  if (!['pending', 'payment_failed'].includes(booking.bookingStatus)) {
    return (
      <section className="section">
        <div className="empty">
          <h3>Payment confirmation unavailable</h3>
          <p>
            This booking is not currently accepting payment
            confirmations.
          </p>
          <button
            className="button secondary"
            onClick={() => navigate('/my-bookings')}
          >
            View my bookings
          </button>
        </div>
      </section>
    );
  }

  if (done) {
    return (
      <section className="confirmation">
        <CheckCircle2 size={52} />

        <span className="eyebrow">
          CONFIRMATION SUBMITTED
        </span>

        <h1>Verification pending</h1>

        <p>
          Your payment confirmation has been submitted for
          review. Please wait for our team to verify it.
        </p>

        <button
          className="button"
          onClick={() => navigate('/my-bookings')}
        >
          View my bookings
        </button>
      </section>
    );
  }

  return (
    <section className="section payment-page">
      <div className="payment-card">
        <span className="eyebrow">
          BOOKING PAYMENT
        </span>

        <h1>Complete your booking</h1>

        <div className="amount-box">
          Amount
          <strong>
            ₹{Number(booking.totalAmount || 0).toLocaleString('en-IN')}
          </strong>
        </div>

        <div className="empty">
          <AlertCircle size={32} />

          <h3>Payment setup in progress</h3>

          <p>
            Our online payment system is not yet configured.
            Please contact Beyond Atlas before transferring
            any money.
          </p>

          <p>
            <strong>Email:</strong>{' '}
            beyondtheatlas@gmail.com
          </p>

          <p>
            <strong>Phone:</strong>{' '}
            +91 78380 87040
          </p>
        </div>

        <form onSubmit={submit}>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="button full"
            type="submit"
            disabled={busy}
          >
            {busy
              ? 'Submitting...'
              : 'Submit demo confirmation'}
          </button>
        </form>

        <p className="safe">
          Demonstration only. This does not transfer money
          or verify an actual payment.
        </p>
      </div>
    </section>
  );
}
