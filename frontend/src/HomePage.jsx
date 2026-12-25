import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const slides = [
  {
    eyebrow: "A LITTLE JOY, DELIVERED",
    heading: "Good food.",
    emphasis: "Better days.",
    description: "Beautifully simple, thoughtfully sourced meals — made fresh in our kitchen and brought right to your door.",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=88",
    alt: "Colorful fresh meal bowl",
    noteTitle: "Fresh, always.",
    noteDetail: "Never from a freezer.",
    caption: "Made with the good stuff",
    proof: "Loved by hungry humans everywhere",
    sideLabel: "SMALL BATCH · BIG HEART",
    action: "Explore the menu",
  },
  {
    eyebrow: "A LITTLE COMFORT, MADE FRESH",
    heading: "Supper, sorted.",
    emphasis: "Joy included.",
    description: "The comfort you crave, prepared with care and ready to make an ordinary evening feel special.",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1400&q=88",
    alt: "Fresh pasta with tomato sauce",
    noteTitle: "Made to order.",
    noteDetail: "A proper meal, every time.",
    caption: "A little comfort on a plate",
    proof: "Good food for the whole table",
    sideLabel: "FRESHLY MADE · FULL OF HEART",
    action: "Find your favourite",
  },
  {
    eyebrow: "GOOD THINGS GROW HERE",
    heading: "Bright, fresh.",
    emphasis: "Full of life.",
    description: "Seasonal ingredients, thoughtful flavours, and plenty of colour in every bite.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1400&q=88",
    alt: "Seasonal garden salad with fresh vegetables",
    noteTitle: "In season.",
    noteDetail: "Picked for the good stuff.",
    caption: "A fresh little favourite",
    proof: "A little more green, every day",
    sideLabel: "SEASONAL · THOUGHTFUL · FRESH",
    action: "Meet something fresh",
  },
  {
    eyebrow: "YOUR NEXT GOOD MEAL",
    heading: "Make room.",
    emphasis: "For something good.",
    description: "From our kitchen to your table, discover the kind of meal that brings everyone together.",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=88",
    alt: "A nourishing meal served fresh",
    noteTitle: "Ready when you are.",
    noteDetail: "Thoughtfully made, every day.",
    caption: "Gather round something good",
    proof: "Fresh meals, shared with love",
    sideLabel: "GOOD FOOD · GOOD MOOD",
    action: "See what's cooking",
  },
];

export default function HomePage({ settings }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const slide = slides[activeIndex];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="home-page">
      <section className="hero" aria-label="Featured meals">
        <div key={activeIndex} className={`hero-copy hero-copy-enter ${direction > 0 ? "from-right" : "from-left"}`}>
          <div className="eyebrow"><span className="eyebrow-line" /> {slide.eyebrow}</div>
          <h1>{slide.heading}<br /><em>{slide.emphasis}</em></h1>
          <p>{slide.description}</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/menu">{slide.action} <ArrowRight size={17} /></Link>
            <Link className="text-link" to="/about">Our little story <ArrowRight size={15} /></Link>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack"><span>M</span><span>A</span><span>J</span><span>+</span></div>
            <div><div className="stars">★★★★★</div><small>{slide.proof}</small></div>
          </div>
        </div>
        <div className="hero-image-wrap">
          <img
            key={slide.image + activeIndex}
            className={`hero-image hero-image-enter ${direction > 0 ? "from-right" : "from-left"}`}
            src={slide.image}
            alt={slide.alt}
          />
          <div className="floating-note">
            <span className="note-icon"><Sparkles size={17} /></span>
            <span><b>{slide.noteTitle}</b><small>{slide.noteDetail}</small></span>
          </div>
          <div className="image-caption">
            <span>{slide.caption}</span>
          </div>
        </div>
        <div className="hero-side-label">{slide.sideLabel}</div>
      </section>
      <section className="promise-strip">
        <div><span className="promise-number">01</span><span><b>Real ingredients</b><small>Locally sourced, always.</small></span></div>
        <div><span className="promise-number">02</span><span><b>Made just for you</b><small>Fresh from our kitchen.</small></span></div>
        <div><span className="promise-number">03</span><span><b>At your door, fast</b><small>From us to your table.</small></span></div>
      </section>
      <section className="popular-section section-wrap">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> A FEW FAVOURITES</div><h2>A good place<br />to <em>start.</em></h2></div>
          <Link className="text-link" to="/menu">See everything <ArrowRight size={16} /></Link>
        </div>
        <div className="home-feature-grid">
          <article className="feature-card">
            <img src="https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1000&q=85" alt="Fresh pasta with tomato sauce" />
            <div><span className="dish-category">THE CROWD PLEASER</span><h3>Roasted tomato rigatoni</h3><p>Slow-roasted tomatoes, basil, parmesan, a little sunshine.</p><Link to="/menu">Find your new favourite <ArrowRight size={14} /></Link></div>
          </article>
          <article className="feature-card feature-card-alt">
            <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85" alt="Seasonal garden salad" />
            <div><span className="dish-category">SOMETHING FRESH</span><h3>The garden, gathered</h3><p>Bright, crunchy, and full of the good things in season.</p><Link to="/menu">A little more green <ArrowRight size={14} /></Link></div>
          </article>
        </div>
      </section>
      <section className="end-cta">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT GOOD MEAL</div>
        <h2>Hungry for<br /><em>something good?</em></h2>
        <Link className="button button-primary" to="/menu">Meet the menu <ArrowRight size={17} /></Link>
      </section>
      <p className="visually-hidden">{settings.tagline}</p>
    </div>
  );
}
