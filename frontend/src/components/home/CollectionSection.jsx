import { Link } from 'react-router-dom';

function CollectionSection() {
  return (
    <section className="home-collection-section">
      <div className="container">
        <div className="home-section-heading">
          <span>DISCOVER YOUR STYLE</span>
          <h2>Explore Our Collections</h2>
          <p>Designed for individuality. Made for confidence.</p>
        </div>

        <div className="home-collection-grid">
          <Link
            to="/shop?department=men"
            className="home-collection-card home-collection-men"
          >
            <div className="home-collection-content">
              <span>THE MEN'S EDIT</span>
              <h3>Men's Collection</h3>
              <span className="home-collection-link">
                EXPLORE MEN →
              </span>
            </div>
          </Link>

          <Link
            to="/shop?department=female"
            className="home-collection-card home-collection-women"
          >
            <div className="home-collection-content">
              <span>THE WOMEN'S EDIT</span>
              <h3>Women's Collection</h3>
              <span className="home-collection-link">
                EXPLORE WOMEN →
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CollectionSection;