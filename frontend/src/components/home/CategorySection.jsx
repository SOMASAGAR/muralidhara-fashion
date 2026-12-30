import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDepartments, getCategories } from '../../api/catalog';

function normalizeArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function CategorySection() {
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    setError('');

    try {
      const [departmentData, categoryData] = await Promise.all([
        getDepartments(),
        getCategories(),
      ]);

      setDepartments(normalizeArray(departmentData));
      setCategories(normalizeArray(categoryData));
    } catch (err) {
      console.error('Category loading failed:', err);
      setError('Unable to load categories. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const departmentGroups = departments
    .map((department) => ({
      ...department,
      categories: categories.filter(
        (category) =>
          category.department === department.id ||
          category.department?.id === department.id
      ),
    }))
    .filter((department) => department.categories.length > 0);

  return (
    <section className="home-category-section">
      <div className="container">
        <div className="home-section-heading">
          <span>EXPLORE OUR COLLECTION</span>
          <h2>Shop by Category</h2>
          <p>Find styles that express your individuality.</p>
        </div>

        {loading && (
          <p className="text-center">Loading categories...</p>
        )}

        {!loading && error && (
          <div className="text-center">
            <p role="alert">{error}</p>
            <button
              type="button"
              className="home-view-all-button"
              onClick={loadCategories}
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {!loading && !error && departmentGroups.length > 0 && (
          departmentGroups.map((department) => (
            <div className="home-department-group" key={department.id}>
              <h3>{department.name}</h3>

              <div className="home-category-grid">
                {department.categories.map((category) => (
                  <Link
                    to={`/shop/${department.slug}/${category.slug}`}
                    className="home-category-card"
                    key={category.id}
                  >
                    <span>{category.name}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}

        {!loading && !error && departmentGroups.length === 0 && (
          <p className="text-center">
            Categories will be available soon.
          </p>
        )}
      </div>
    </section>
  );
}

export default CategorySection;