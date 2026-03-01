import "./About.css";

function AboutPage() {
  return (
    <div className="about-page">
      <div className="about-container">
        <div className="page-header">
          <h1>ℹ️ About City Bus LIVE</h1>
          <p>Real-time bus tracking and route information system</p>
        </div>

        <div className="about-content">
          <div className="about-card">
            <h2>📱 What is City Bus LIVE?</h2>
            <p>
              City Bus LIVE is a real-time public bus tracking and information system
              designed to help commuters track buses, check routes, and plan their
              journeys efficiently. Our mission is to make public transport accessible
              and convenient for everyone.
            </p>
          </div>

          <div className="about-card">
            <h2>✨ Features</h2>
            <ul className="features-list">
              <li>🗺️ <strong>Real-time Tracking</strong> - Track buses live on interactive maps</li>
              <li>📋 <strong>Route Information</strong> - View all bus routes and details</li>
              <li>⏰ <strong>Schedule Viewing</strong> - Check bus timings and schedules</li>
              <li>📍 <strong>Stop Details</strong> - Get information about each bus stop</li>
              <li>⚡ <strong>Fast & Reliable</strong> - Quick loading and accurate data</li>
            </ul>
          </div>

          <div className="about-card">
            <h2>🚌 Current Routes</h2>
            <div className="routes-info">
              <div className="route-info-item">
                <div className="route-no">300</div>
                <div>
                  <p className="route-name">Berhampur First Gate → Railway Station</p>
                  <p className="route-details">12 stops • 12.5 km • Every 20 mins</p>
                </div>
              </div>
              <div className="route-info-item">
                <div className="route-no">301</div>
                <div>
                  <p className="route-name">Gopalpur Junction → New Bus Stand</p>
                  <p className="route-details">8 stops • 8.3 km • Every 25 mins</p>
                </div>
              </div>
            </div>
          </div>

          <div className="about-card">
            <h2>👥 Our Team</h2>
            <p>
              Built with ❤️ by a passionate team of developers committed to improving
              public transportation experience. We believe in innovation, reliability,
              and user satisfaction.
            </p>
          </div>

          <div className="about-card contact-card">
            <h2>📞 Contact & Support</h2>
            <div className="contact-info">
              <p>
                <strong>Email:</strong> support@citybusLive.com
              </p>
              <p>
                <strong>Phone:</strong> +91 XXXX XXXX XX
              </p>
              <p>
                <strong>Hours:</strong> 24/7 Customer Support
              </p>
            </div>
          </div>

          <div className="about-card">
            <h2>📊 App Statistics</h2>
            <div className="stats-grid">
              <div className="stat">
                <div className="stat-number">2</div>
                <div className="stat-label">Active Routes</div>
              </div>
              <div className="stat">
                <div className="stat-number">20</div>
                <div className="stat-label">Total Stops</div>
              </div>
              <div className="stat">
                <div className="stat-number">1000+</div>
                <div className="stat-label">Daily Users</div>
              </div>
              <div className="stat">
                <div className="stat-number">24/7</div>
                <div className="stat-label">Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;
