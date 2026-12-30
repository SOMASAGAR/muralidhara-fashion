import HeroSection from '../../components/home/HeroSection';
import CollectionSection from '../../components/home/CollectionSection';
import CategorySection from '../../components/home/CategorySection';
import FeaturedProducts from '../../components/home/FeaturedProducts';
import PromoBanner from '../../components/home/PromoBanner';
import WhyChooseUs from '../../components/home/WhyChooseUs';
import HomeCTA from '../../components/home/HomeCTA';

function Home() {
  return (
    <main className="home-page">
      <HeroSection />
      <CollectionSection />
      <CategorySection />
      <FeaturedProducts />
      <PromoBanner />
      <WhyChooseUs />
      <HomeCTA />
    </main>
  );
}

export default Home;