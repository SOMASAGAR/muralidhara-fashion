import { Link } from 'react-router-dom';

function HomeCTA() {
  return (
    <section className="home-cta-section">
      <div className="container">
        <div className="home-cta-content">
          <span className="home-cta-eyebrow">
            YOUR JOURNEY. YOUR STYLE.
          </span>

          <h2>
            Ready to Wake Up
            <br />
            Your Confidence?
          </h2>

          <p>
            Explore the Muralidhara Fashion collection and find
            styles that celebrate you.
          </p>

          <div className="home-cta-actions">
            <Link to="/shop" className="home-cta-primary">
              SHOP NOW →
            </Link>

            <Link to="/about" className="home-cta-secondary">
              OUR STORY
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeCTA;