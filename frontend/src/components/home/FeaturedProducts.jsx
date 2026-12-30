import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../api/catalog';
import ProductCard from '../products/ProductCard';

function normalizeProducts(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeaturedProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getProducts();
      const productList = normalizeProducts(data);

      setProducts(productList.slice(0, 8));
    } catch (err) {
      console.error('Featured products loading failed:', err);
      setError('Unable to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  return (
    <section className="home-featured-section">
      <div className="container">
        <div className="home-section-heading">
          <span>HANDPICKED FOR YOU</span>
          <h2>Featured Products</h2>
          <p>Discover styles that bring out your confidence.</p>
        </div>

        {loading && (
          <p className="text-center py-4">Loading products...</p>
        )}

        {!loading && error && (
          <div className="text-center py-4">
            <p role="alert">{error}</p>
            <button
              type="button"
              className="home-view-all-button"
              onClick={fetchFeaturedProducts}
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="text-center py-4">
            Products will be available soon.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <div className="home-featured-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>

            <div className="text-center mt-5">
              <Link to="/shop" className="home-view-all-button">
                VIEW ALL PRODUCTS →
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;