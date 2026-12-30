import { Link } from 'react-router-dom';

function PromoBanner() {
  return (
    <section className="home-promo-section">
      <div className="container">
        <div className="home-promo-banner">
          <div className="home-promo-content">
            <span className="home-promo-eyebrow">
              YOUR STYLE. YOUR IDENTITY.
            </span>

            <h2>
              Confidence Looks
              <br />
              Good on You.
            </h2>

            <p>
              Discover fashion that celebrates your individuality.
              Find your style and make every moment yours.
            </p>

            <Link to="/shop" className="home-promo-button">
              EXPLORE THE COLLECTION →
            </Link>
          </div>

          <div className="home-promo-decoration" aria-hidden="true">
            MF
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;