
import { reportError } from '../lib/feedback';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  ShieldCheck,
  HeartHandshake
} from 'lucide-react';

import SearchBar from '../components/SearchBar';
import PackageCard from '../components/PackageCard';
import DestinationCard from '../components/DestinationCard';
import { db } from '../lib/dataService';
import { isDemo } from '../lib/firebase';
import { testimonials } from '../data/demo';

export default function Home() {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [stories, setStories] = useState(isDemo ? testimonials : []);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      Promise.resolve(db.getPackages()).then(setPackages).catch(reportError),
      Promise.resolve(db.getDestinations()).then(setDestinations).catch(reportError)
    ]).finally(() => setLoading(false));

    if (!isDemo) {
      Promise.resolve(db.getReviews())
        .then((rows) =>
          setStories(
            rows.map((review) => ({
              ...review,
              name: review.userName,
              text: review.comment
            }))
          )
        )
        .catch(reportError);
    }
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">BEYOND THE ORDINARY</span>

          <h1>
            The world is yours
            <br />
            <em>to discover.</em>
          </h1>

          <p>
            Discover exceptional destinations, thoughtfully curated
            journeys and travel experiences worth remembering.
            Your next adventure begins here.
          </p>
        </div>

        <SearchBar />

        <div className="hero-note">
          ✦ &nbsp;Meaningful journeys across India and around the world
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <span className="eyebrow">EXPLORE THE WORLD</span>
            <h2>Where will your story take you?</h2>
          </div>

          <Link to="/destinations" className="text-link">
            View all <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="empty">
            <p>Discovering destinations...</p>
          </div>
        ) : (
          <div className="destination-grid">
            {destinations.slice(0, 4).map((destination) => (
              <DestinationCard
                key={destination.id}
                item={destination}
              />
            ))}
          </div>
        )}
      </section>

      <section className="section compact-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>Journeys worth taking</h2>
          </div>

          <Link to="/packages" className="text-link">
            View packages <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="empty">
            <p>Finding your next journey...</p>
          </div>
        ) : (
          <div className="trip-grid">
            {packages.slice(0, 3).map((item) => (
              <PackageCard item={item} key={item.id} />
            ))}
          </div>
        )}
      </section>

      <section className="values">
        <div>
          <Compass />
          <h3>Thoughtfully curated</h3>
          <p>
            Explore destinations and experiences selected to make
            every journey memorable.
          </p>
        </div>

        <div>
          <HeartHandshake />
          <h3>Personalised experiences</h3>
          <p>
            Find journeys that match your interests, travel style
            and expectations.
          </p>
        </div>

        <div>
          <ShieldCheck />
          <h3>Support throughout</h3>
          <p>
            Get assistance with your travel enquiries, bookings
            and trip-related questions.
          </p>
        </div>
      </section>

      {stories.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">TRAVELER STORIES</span>
              <h2>Experiences that stay with you</h2>
            </div>
          </div>

          <div className="testimonial-grid">
            {stories.slice(0, 4).map((story) => (
              <article className="testimonial" key={story.id}>
                <div>{'★'.repeat(story.rating || 0)}</div>
                <p>“{story.text}”</p>
                <strong>{story.name}</strong>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="inspiration">
        <div>
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>

          <h2>
            Dream beyond
            <br />
            <em>the familiar.</em>
          </h2>

          <p>
            From discovering new cultures to escaping into nature,
            find a journey that gives you something to remember.
          </p>

          <Link to="/packages" className="button secondary">
            Explore journeys <ArrowRight size={17} />
          </Link>
        </div>

        <div className="inspire-image">
          <img
            src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1000&q=80"
            alt="A beautiful mountain landscape"
          />
        </div>
      </section>
    </>
  );
}
