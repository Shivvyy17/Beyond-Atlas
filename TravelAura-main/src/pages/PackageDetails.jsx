
import { reportError } from '../lib/feedback';
import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Check,
  X,
  Clock,
  Users
} from 'lucide-react';

import { db } from '../lib/dataService';
import PackageCard from '../components/PackageCard';

export default function PackageDetails() {
  const { id } = useParams();
  const { search } = useLocation();

  const [p, setP] = useState(null);
  const [reviews, setR] = useState([]);
  const [similar, setS] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    Promise.all([
      Promise.resolve(db.getPackages()),
      Promise.resolve(db.getReviews())
    ])
      .then(([packages, allReviews]) => {
        const item = packages.find((x) => x.id === id);

        setP(item || null);

        if (item) {
          setS(
            packages
              .filter(
                (x) =>
                  x.id !== id &&
                  x.destinationId === item.destinationId
              )
              .slice(0, 3)
          );
        } else {
          setS([]);
        }

        setR(
          allReviews.filter(
            (review) =>
              review.packageId === id &&
              review.status === 'approved'
          )
        );
      })
      .catch(reportError)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <section className="section">
        <div className="empty">
          <p>Loading your travel experience...</p>
        </div>
      </section>
    );
  }

  if (!p) {
    return (
      <section className="section">
        <div className="empty">
          <h3>Package not found</h3>
          <p>This travel package may no longer be available.</p>
          <Link to="/packages" className="button secondary">
            Explore packages
          </Link>
        </div>
      </section>
    );
  }

  const upcomingDates = (p.availableDates || []).filter(
    (date) => date >= new Date().toISOString().slice(0, 10)
  );

  return (
    <section className="details section">
      <Link to={`/packages${search}`} className="back">
        <ArrowLeft size={16} /> Back to packages
      </Link>

      <div className="detail-grid">
        <div>
          <img
            className="detail-image"
            src={p.images?.[0]}
            alt={p.name}
          />

          <div className="detail-copy">
            <span className="eyebrow">
              {p.category} · {p.destination}
            </span>

            <h1>{p.name}</h1>

            <div className="detail-rating">
              <Star size={17} fill="currentColor" />
              {p.rating || 'New'}
              {p.reviewsCount > 0 && (
                <span> · {p.reviewsCount} ratings</span>
              )}
            </div>

            <p className="lead">
              Discover a thoughtfully planned {p.duration}-day
              journey with comfortable stays, travel arrangements
              and memorable local experiences.
            </p>

            <h2>Day-by-day itinerary</h2>

            <div className="timeline">
              {(p.itinerary || []).map((item) => (
                <article key={item.day}>
                  <b>Day {item.day}</b>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="two-col-copy">
              <div>
                <h2>What's included</h2>

                {(p.included || []).map((item) => (
                  <p className="list-line" key={item}>
                    <Check /> {item}
                  </p>
                ))}
              </div>

              <div>
                <h2>What's not included</h2>

                {(p.excluded || []).map((item) => (
                  <p className="list-line" key={item}>
                    <X /> {item}
                  </p>
                ))}
              </div>
            </div>

            <h2>Stay & travel</h2>

            <div className="feature-grid">
              <div>
                <strong>Accommodation</strong>
                <span>{p.hotel || 'Details on request'}</span>
              </div>

              <div>
                <strong>Meals</strong>
                <span>{p.meals || 'Details on request'}</span>
              </div>

              <div>
                <strong>Transport</strong>
                <span>{p.transport || 'Details on request'}</span>
              </div>

              <div>
                <strong>Activities</strong>
                <span>
                  {(p.activities || []).join(', ') || 'Details on request'}
                </span>
              </div>
            </div>

            <h2>Cancellation policy</h2>

            <p>
              Cancellation and refund requests are subject to the
              terms applicable to your package. Please contact our
              team before making a cancellation request.
            </p>

            <h2>Traveler reviews</h2>

            {reviews.length > 0 ? (
              reviews.map((review) => (
                <article className="review-card" key={review.id}>
                  <div>{'★'.repeat(review.rating || 0)}</div>
                  <strong>{review.title}</strong>
                  <p>{review.comment}</p>
                  <small>{review.userName}</small>
                </article>
              ))
            ) : (
              <p className="muted">
                No approved reviews for this package yet.
              </p>
            )}
          </div>
        </div>

        <aside className="booking-card">
          <span className="eyebrow">PACKAGE PRICE</span>

          <div className="big-price">
            ₹{Number(p.pricePerAdult || 0).toLocaleString('en-IN')}
            <small> / adult</small>
          </div>

          <div className="aside-row">
            <Clock /> {p.duration} days
          </div>

          <div className="aside-row">
            <Users /> Maximum{' '}
            {(Number(p.maxAdults) || 0) +
              (Number(p.maxChildren) || 0)}{' '}
            travelers
          </div>

          <p>
            Child: ₹
            {Number(p.pricePerChild || 0).toLocaleString('en-IN')}
          </p>

          {upcomingDates.length > 0 ? (
            <div>
              <strong>Available departures</strong>
              <p>{upcomingDates.join(', ')}</p>
            </div>
          ) : (
            <p className="muted">
              No upcoming departures listed. Contact us for availability.
            </p>
          )}

          <Link
            to={`/booking/${p.id}${search}`}
            className="button full"
          >
            Enquire / Book this package
          </Link>

          <p className="safe">
            Contact our team for booking and payment assistance.
          </p>
        </aside>
      </div>

      {similar.length > 0 && (
        <>
          <div className="section-head nested">
            <h2>More journeys to explore</h2>
          </div>

          <div className="trip-grid">
            {similar.map((item) => (
              <PackageCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
