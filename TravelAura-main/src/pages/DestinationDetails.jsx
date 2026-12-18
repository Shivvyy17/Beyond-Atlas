
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Wallet,
} from 'lucide-react';

import { reportError } from '../lib/feedback';
import { db } from '../lib/dataService';
import PackageCard from '../components/PackageCard';

export default function DestinationDetails() {
  const { id } = useParams();

  const [destination, setDestination] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    Promise.all([
      Promise.resolve(db.getDestinations()),
      Promise.resolve(db.getPackages()),
    ])
      .then(([destinations, allPackages]) => {
        const selected = destinations.find(
          (item) => item.id === id
        );

        setDestination(selected || null);

        setPackages(
          allPackages.filter(
            (item) =>
              item.destinationId === id &&
              item.active !== false
          )
        );
      })
      .catch(reportError)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <section className="section">
        <div className="empty">Discovering your destination...</div>
      </section>
    );
  }

  if (!destination) {
    return (
      <section className="section">
        <div className="empty">
          Destination not found.
          <p>
            <Link to="/destinations" className="button">
              Explore Destinations
            </Link>
          </p>
        </div>
      </section>
    );
  }

  const d = destination;

  return (
    <section className="details section">
      <Link to="/destinations" className="back">
        <ArrowLeft size={16} />
        Back to destinations
      </Link>

      <img
        className="destination-hero"
        src={d.image}
        alt={d.name}
      />

      <div className="destination-detail-grid">
        <div>
          <span className="eyebrow">{d.category}</span>

          <h1>{d.name}</h1>

          <p className="lead">{d.description}</p>

          <div className="info-chips">
            <span>
              <MapPin />
              {d.state || d.country}, {d.country}
            </span>

            <span>
              <CalendarDays />
              {d.bestTime}
            </span>

            <span>
              <Wallet />
              Approx. ₹
              {Number(d.budget).toLocaleString('en-IN')}
            </span>
          </div>

          <h2>Places to Visit</h2>

          <div className="pill-list">
            {(d.attractions || []).map((place) => (
              <span key={place}>{place}</span>
            ))}
          </div>

          <div className="two-col-copy">
            <div>
              <h2>Things to Do</h2>

              <ul>
                {(d.thingsToDo || []).map((activity) => (
                  <li key={activity}>{activity}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2>Local Food</h2>

              <ul>
                {(d.food || []).map((food) => (
                  <li key={food}>{food}</li>
                ))}
              </ul>
            </div>
          </div>

          <h2>Travel Tips</h2>

          <ul>
            {(d.travelTips || []).map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>

          <div className="weather-card">
            <strong>Weather Guide</strong>

            <p>
              The best period to visit is {d.bestTime}.
              Check the local forecast shortly before departure
              and pack according to the weather conditions.
            </p>
          </div>
        </div>

        <aside className="booking-card">
          <span className="eyebrow">PLAN YOUR ESCAPE</span>

          <div className="big-price">{d.duration}</div>

          <p>
            Estimated starting budget:
            <br />
            ₹{Number(d.budget).toLocaleString('en-IN')}
          </p>

          <Link
            to={`/packages?destination=${encodeURIComponent(d.name)}`}
            className="button full"
          >
            Explore Packages
          </Link>
        </aside>
      </div>

      <div className="section-head nested">
        <div>
          <span className="eyebrow">CURATED FOR YOU</span>
          <h2>Explore {d.name}</h2>
        </div>
      </div>

      {packages.length > 0 ? (
        <div className="trip-grid">
          {packages.map((item) => (
            <PackageCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="empty">
          No packages are currently listed for this destination.
          Contact Beyond Atlas to discuss a customised journey.
          <p>
            <Link to="/contact" className="button">
              Plan a Custom Trip
            </Link>
          </p>
        </div>
      )}
    </section>
  );
}
