
import { useState } from 'react';
import { Plus } from 'lucide-react';

const questions = [
  [
    'What is included in a Beyond Atlas travel package?',
    'Every package has its own details, including accommodation, meals, transportation, activities and other inclusions. Please review the package information before making a booking.'
  ],
  [
    'How do payments work?',
    'Payment instructions are provided during the booking process. Please follow the instructions shown on the website and verify the payment details before transferring any money.'
  ],
  [
    'Can I change or cancel my booking?',
    'You can contact our team to request changes or cancellation. Requests are reviewed according to the booking conditions and cancellation policy applicable to your package.'
  ],
  [
    'Are international destinations available?',
    'Yes. Beyond Atlas features both domestic and international travel experiences. You can explore available destinations and packages on our website.'
  ],
  [
    'Can I customise my travel itinerary?',
    'We aim to create travel experiences that suit your interests and preferences. Contact our team to discuss your destination, travel dates and itinerary requirements.'
  ],
  [
    'Can I leave a review?',
    'Yes. Customers can share their experience after completing a trip. Reviews may be displayed on the website after verification.'
  ],
  [
    'How can I contact Beyond Atlas?',
    'You can reach our team at beyondtheatlas@gmail.com or call +91 78380 87040 for travel enquiries and assistance.'
  ]
];

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="faq section">
      <div>
        <span className="eyebrow">YOUR QUESTIONS, ANSWERED</span>

        <h1>
          Frequently asked
          <br />
          <em>questions.</em>
        </h1>

        <p className="muted">
          Everything you need to know before planning your next journey.
        </p>
      </div>

      <div className="faq-list">
        {questions.map(([question, answer], index) => (
          <div
            className={open === index ? 'faq-item open' : 'faq-item'}
            key={question}
          >
            <button
              onClick={() =>
                setOpen(open === index ? -1 : index)
              }
              aria-expanded={open === index}
            >
              <span>{question}</span>
              <Plus size={19} />
            </button>

            {open === index && <p>{answer}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
