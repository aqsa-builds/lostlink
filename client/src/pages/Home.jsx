
import { Link } from 'react-router-dom';
import './home.css';

export default function Home() {
  return (
    <main className="home-page">

      <section className="hero-section">
        <div className="hero-content">

          <div className="hero-label">
            ✦ SMART LOST & FOUND PLATFORM
          </div>

          <h1 className="hero-title">
            Lost<span>Link</span>
          </h1>

          <h2>Lost Something? Let's Help You Find It.</h2>

          <p className="hero-description">
            Report lost belongings, share found items, and
            reconnect with what matters most. LostLink makes
            finding your belongings easier and faster.
          </p>

          <div className="hero-buttons">
            <Link to="/browse" className="primary-home-btn">
              🔍 Browse Items →
            </Link>

            <Link to="/report" className="secondary-home-btn">
              ✎ Report Item
            </Link>
          </div>

          <div className="hero-note">
            <span>✓</span> A smarter way to find what you've lost.
          </div>
        </div>

        <div className="hero-visual">

          <div className="visual-circle"></div>

          <div className="visual-main-card">
            <div className="visual-logo">⌖</div>
            <h2>Lost<span>Link</span></h2>
            <p>Find · Report · Reconnect</p>
          </div>

          <div className="floating-item wallet-item">
            <span>👛</span>
            <small>Wallet</small>
          </div>

          <div className="floating-item keys-item">
            <span>🔑</span>
            <small>Keys</small>
          </div>

          <div className="floating-item bottle-item">
            <span>🧴</span>
            <small>Bottle</small>
          </div>

          <div className="floating-item bag-item">
            <span>🎒</span>
            <small>Bag</small>
          </div>

        </div>
      </section>

      <section className="features-section">

        <div className="feature-card">
          <div className="feature-icon">📋</div>
          <div>
            <h3>Report Lost Items</h3>
            <p>Tell us about your lost item with simple details.</p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🔍</div>
          <div>
            <h3>Browse Items</h3>
            <p>Find lost or found items in one convenient place.</p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🤝</div>
          <div>
            <h3>Reconnect</h3>
            <p>Help belongings get back to their rightful owners.</p>
          </div>
        </div>

      </section>

      <section className="home-bottom-banner">

        <div className="banner-icon">♡</div>

        <div className="banner-content">
          <h2>Together, We Can Make a Difference!</h2>
          <p>
            LostLink is more than a platform — it's a community that cares.
          </p>
        </div>

        <Link to="/browse" className="banner-button">
          Start Now →
        </Link>

      </section>

    </main>
  );
}
