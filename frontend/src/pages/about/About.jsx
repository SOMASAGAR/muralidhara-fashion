import { Link } from 'react-router-dom'
import './About.css'

const About = () => {
  return (
    <main className="about-page">

      {/* 1. Hero Section */}
      <section className="about-hero">
        <div className="container">
          <span className="about-eyebrow">OUR BRAND</span>

          <h1>
            MURALIDHARA
            <span>FASHION</span>
          </h1>

          <div className="about-hero-divider"></div>

          <p className="about-tagline">
            Wake Up Your Confidence.
          </p>

          <p className="about-intro">
            Discover a fashion experience designed to celebrate
            individuality, personal style and everyday confidence.
          </p>
        </div>
      </section>

      {/* 2. Our Story */}
      <section className="about-section">
        <div className="container">
          <div className="about-content">
            <span className="about-eyebrow">GET TO KNOW US</span>

            <h2>Our Story</h2>

            <p>
              Muralidhara Fashion is built around a simple idea:
              fashion should give everyone the confidence to express
              who they are.
            </p>

            <p>
              We bring together contemporary styles for men and women,
              creating a space where personal expression meets
              everyday fashion.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Our Philosophy */}
      <section className="about-philosophy">
        <div className="container">
          <span className="about-eyebrow">WHAT WE BELIEVE</span>

          <h2>Our Philosophy</h2>

          <p className="about-philosophy-highlight">
            Fashion is more than what you wear.
            It is how you express yourself.
          </p>

          <p>
            We believe that great style should feel comfortable,
            look effortless and reflect your individuality.
          </p>
        </div>
      </section>

      {/* 4. Fashion for Everyone */}
      <section className="about-section">
        <div className="container">
          <div className="about-content">
            <span className="about-eyebrow">EXPLORE YOUR STYLE</span>

            <h2>Fashion for Everyone</h2>

            <p>
              Different styles. Different personalities.
              One place to discover your confidence.
            </p>
          </div>

          <div className="row g-4 mt-3">

            <div className="col-md-6">
              <div className="about-fashion-card">
                <span>01</span>
                <h3>Men's Fashion</h3>
                <p>
                  Explore contemporary styles designed for
                  everyday expression and confidence.
                </p>

                <Link
                  to="/shop/men"
                  className="about-link"
                >
                  EXPLORE MEN →
                </Link>
              </div>
            </div>

            <div className="col-md-6">
              <div className="about-fashion-card">
                <span>02</span>
                <h3>Women's Fashion</h3>
                <p>
                  Discover styles that celebrate individuality,
                  versatility and personal expression.
                </p>

                <Link
                  to="/shop/women"
                  className="about-link"
                >
                  EXPLORE WOMEN →
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Our Values */}
      <section className="about-values">
        <div className="container">
          <span className="about-eyebrow">OUR FOUNDATION</span>

          <h2>Our Values</h2>

          <div className="row g-4 mt-3">

            <div className="col-md-4">
              <div className="about-value-card">
                <span>01</span>
                <h3>Quality</h3>
                <p>
                  We value thoughtful choices in fashion and
                  the importance of quality.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="about-value-card">
                <span>02</span>
                <h3>Comfort</h3>
                <p>
                  Style should feel as good as it looks.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="about-value-card">
                <span>03</span>
                <h3>Confidence</h3>
                <p>
                  We celebrate individuality and the confidence
                  to express your own style.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6. Closing CTA */}
      <section className="about-cta">
        <div className="container">
          <span className="about-eyebrow">YOUR STYLE STARTS HERE</span>

          <h2>Wake Up Your Confidence.</h2>

          <p>
            Find the styles that reflect you.
          </p>

          <Link to="/shop" className="about-cta-button">
            EXPLORE COLLECTION
          </Link>
        </div>
      </section>

    </main>
  )
}

export default About