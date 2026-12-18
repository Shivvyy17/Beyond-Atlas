
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <section className="about section">
      <span className="eyebrow">THE BEYOND ATLAS STORY</span>

      <h1>
        The world is vast.
        <br />
        <em>Your journey should be personal.</em>
      </h1>

      <p className="about-lead">
        At Beyond Atlas, we believe travel is about more than reaching
        a destination. It is about discovering new perspectives,
        experiencing different cultures, and creating memories that
        stay with you long after you return home.
      </p>

      <img
        src="https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1600&q=80"
        alt="Beautiful landscape inviting travellers to explore the world"
      />

      <div className="about-bottom">
        <h2>
          Beyond the ordinary.
          <br />
          Into the extraordinary.
        </h2>

        <div>
          <p>
            From India's remarkable destinations to unforgettable
            international escapes, we aim to make every journey feel
            thoughtfully planned and uniquely yours. We bring together
            inspiring places, carefully considered experiences, and
            the freedom to explore at your own pace.
          </p>

          <p>
            Whether you are dreaming of a peaceful getaway, a cultural
            adventure, or a luxurious escape, your next story begins here.
          </p>

          <Link to="/packages" className="button">
            Explore Our Journeys
          </Link>
        </div>
      </div>
    </section>
  );
}
