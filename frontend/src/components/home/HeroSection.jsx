import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import heroImage from '../../assets/images/home/hero-desktop.png';

function HeroSection() {
  const navigate = useNavigate();
  const [activeModel, setActiveModel] = useState(null);

  const handleShop = (department) => {
    navigate(`/shop?department=${department}`);
  };

  const handleModelClick = (model, department) => {
    if (activeModel === model) {
      handleShop(department);
      return;
    }

    setActiveModel(model);
  };

  return (
    <section
      className="hero-section"
      aria-label="Muralidhara Fashion collections"
      onMouseLeave={() => setActiveModel(null)}
    >
      <div className="hero-image-wrapper">
        <img
          src={heroImage}
          alt="Muralidhara Fashion male and female models showcasing the collection"
          className="hero-background-image"
          fetchPriority="high"
        />

        {/* Men's Collection */}
        <button
          type="button"
          className={`hero-model-hotspot hero-men-hotspot ${
            activeModel === 'men' ? 'active' : ''
          }`}
          onMouseEnter={() => setActiveModel('men')}
          onFocus={() => setActiveModel('men')}
          onClick={() => handleModelClick('men', 'men')}
          aria-label="Shop men's collection"
        >
          {activeModel === 'men' && (
            <span className="hero-shop-popup">SHOP MEN →</span>
          )}
        </button>

        {/* Women's Collection */}
        <button
          type="button"
          className={`hero-model-hotspot hero-women-hotspot ${
            activeModel === 'women' ? 'active' : ''
          }`}
          onMouseEnter={() => setActiveModel('women')}
          onFocus={() => setActiveModel('women')}
          onClick={() => handleModelClick('women', 'female')}
          aria-label="Shop women's collection"
        >
          {activeModel === 'women' && (
            <span className="hero-shop-popup">SHOP WOMEN →</span>
          )}
        </button>
      </div>
    </section>
  );
}

export default HeroSection;