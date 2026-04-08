import "./App.css";

const highlights = [
  {
    title: "Personalized Care Plan",
    description:
      "Your care starts with a full consultation, health-history review, and a treatment plan designed around your goals.",
  },
  {
    title: "Physician-Led Team",
    description:
      "Our licensed medical team follows evidence-informed protocols and provides one-on-one guidance at every step.",
  },
  {
    title: "Comfort-First Experience",
    description:
      "From intake to follow-up, we focus on clear communication, comfort, and continuous support.",
  },
];

const conditions = [
  "Joint discomfort and mobility concerns",
  "Sports and activity recovery support",
  "General wellness and regenerative care goals",
];

function App() {
  return (
    <main className="landing-page">
      <section className="hero">
        <p className="eyebrow">Regenerative Wellness Center</p>
        <h1>Explore Stem Cell Treatment Options With a Trusted Medical Team</h1>
        <p className="hero-copy">
          Learn whether stem cell therapy may be right for you through a private consultation.
          We provide clear guidance, transparent next steps, and compassionate care.
        </p>
        <div className="cta-row">
          <a className="btn btn-primary" href="https://example.com/book" target="_blank" rel="noreferrer">
            Book Your Consultation
          </a>
          <a className="btn btn-secondary" href="tel:+15551234567">
            Call (555) 123-4567
          </a>
        </div>
        <p className="disclaimer">
          *Individual outcomes vary. This page is educational and does not replace medical advice.
        </p>
      </section>

      <section className="card-grid" aria-label="Key benefits">
        {highlights.map((item) => (
          <article key={item.title} className="card">
            <h2>{item.title}</h2>
            <p>{item.description}</p>
          </article>
        ))}
      </section>

      <section className="info-panel">
        <div>
          <h2>Who May Benefit</h2>
          <ul>
            {conditions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2>What to Expect</h2>
          <ol>
            <li>Schedule your consultation online or by phone.</li>
            <li>Meet with our medical team for a full evaluation.</li>
            <li>Receive your personalized treatment recommendation.</li>
          </ol>
        </div>
      </section>

      <section className="footer-cta">
        <h2>Ready to Take the Next Step?</h2>
        <p>
          Message us on Facebook or click below to schedule your consultation today.
        </p>
        <a className="btn btn-primary" href="https://example.com/book" target="_blank" rel="noreferrer">
          Get Started Now
        </a>
      </section>
    </main>
  );
}

export default App;
