
import { useState } from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { withFeedback } from '../lib/feedback';
import { db } from '../lib/dataService';

export default function Contact() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = withFeedback(async (e) => {
    e.preventDefault();

    setDone(false);
    setBusy(true);

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      await db.saveContact(Object.fromEntries(data));
      form.reset();
      setDone(true);
    } finally {
      setBusy(false);
    }
  });

  return (
    <section className="contact section">
      <div className="contact-intro">
        <span className="eyebrow">LET'S TALK TRAVEL</span>

        <h1>Let's plan something extraordinary.</h1>

        <p>
          Whether you're dreaming of an international escape
          or exploring the beauty of India, we're here to
          help you plan a journey worth remembering.
          Get in touch with Beyond Atlas.
        </p>

        <div className="contact-details">
          <div>
            <Mail />
            <a href="mailto:beyondtheatlas@gmail.com">
              beyondtheatlas@gmail.com
            </a>
          </div>

          <div>
            <Phone />
            <a href="tel:+917838087040">
              +91 78380 87040
            </a>
          </div>

          <div>
            <MapPin />
            <span>New Delhi, India</span>
          </div>

          <div>
            <Clock />
            <span>Contact us for assistance with your journey</span>
          </div>
        </div>
      </div>

      <form className="form-card contact-form" onSubmit={submit}>
        <span className="eyebrow">BEYOND ATLAS</span>
        <h2>Send us a message</h2>

        <label>
          Your name
          <input required maxLength={150} name="name" placeholder="Enter your name" />
        </label>

        <label>
          Email address
          <input required maxLength={254} type="email" name="email" placeholder="you@example.com" />
        </label>

        <label>
          Phone number
          <input maxLength={30} pattern="[0-9+ \(\)\- ]{8,30}" name="phone" placeholder="Your contact number" />
        </label>

        <label>
          Your message
          <textarea
            required
            maxLength={5000}
            name="message"
            rows="5"
            placeholder="Tell us about your travel plans..."
          />
        </label>

        {done && (
          <p className="success-text" role="status">
            Thank you! Your message has been received.
          </p>
        )}

        <button className="button" disabled={busy}>
          {busy ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </section>
  );
}
