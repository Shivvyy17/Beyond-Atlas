
import { reportError } from '../lib/feedback';
import { useEffect, useMemo, useState } from 'react';
import DestinationCard from '../components/DestinationCard';
import { db } from '../lib/dataService';

export default function Destinations() {
  const [list, setList] = useState([]);
  const [cat, setCat] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.resolve(db.getDestinations())
      .then(setList)
      .catch(reportError)
      .finally(() => setLoading(false));
  }, []);

  const cats = [
    'All',
    'Mountains',
    'Beaches',
    'Historical',
    'Adventure',
    'Religious',
    'Wildlife',
    'City',
    'International'
  ];

  const shown = useMemo(
    () =>
      cat === 'All'
        ? list
        : list.filter((destination) => destination.category === cat),
    [list, cat]
  );

  return (
    <section className="section explore">
      <div className="explore-head">
        <div>
          <span className="eyebrow">BEYOND THE ORDINARY</span>
          <h1>Explore Destinations</h1>
          <p>
            Discover remarkable places, from peaceful mountain escapes
            and beautiful coastlines to unforgettable international journeys.
          </p>
        </div>
      </div>

      <div className="filters">
        {cats.map((category) => (
          <button
            key={category}
            className={cat === category ? 'active' : ''}
            onClick={() => setCat(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty">
          <p>Discovering destinations...</p>
        </div>
      ) : (
        <>
          <div className="destination-grid">
            {shown.map((destination) => (
              <DestinationCard
                item={destination}
                key={destination.id}
              />
            ))}
          </div>

          {!shown.length && (
            <div className="empty">
              <h3>No destinations found</h3>
              <p>
                We are always exploring new places. Try another category.
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
