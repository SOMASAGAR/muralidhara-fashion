const benefits = [
  {
    icon: 'bi-gem',
    title: 'Quality First',
    description:
      'Thoughtfully selected styles with a focus on quality and everyday comfort.',
  },
  {
    icon: 'bi-person-hearts',
    title: 'Celebrate Individuality',
    description:
      'Fashion that embraces different personalities, styles and body types.',
  },
  {
    icon: 'bi-tag',
    title: 'Affordable Style',
    description:
      'Discover contemporary fashion at prices designed for everyday shopping.',
  },
  {
    icon: 'bi-shield-check',
    title: 'Shop with Confidence',
    description:
      'A simple shopping experience with secure account access and order tracking.',
  },
];

function WhyChooseUs() {
  return (
    <section className="home-why-section">
      <div className="container">
        <div className="home-section-heading">
          <span>THE MURALIDHARA PROMISE</span>
          <h2>Why Choose Us?</h2>
          <p>More than fashion. A reflection of who you are.</p>
        </div>

        <div className="home-benefits-grid">
          {benefits.map((benefit) => (
            <article className="home-benefit-card" key={benefit.title}>
              <div className="home-benefit-icon">
                <i className={`bi ${benefit.icon}`} aria-hidden="true" />
              </div>

              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;