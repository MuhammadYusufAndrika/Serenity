import React from "react";
import image from "../images/aboutimg.jpg";
import { useScrollAnimation } from "../hooks/useScrollAnimation";

const AboutUs = () => {
  const [aboutRef, isAboutVisible] = useScrollAnimation(0.2);

  return (
    <section className="about-section" id="about">
      <div className="about-container" ref={aboutRef}>
        <div className={`about-header animate-on-scroll ${isAboutVisible ? "animate-visible" : ""}`}>
          <div className="section-badge">
            <span className="badge-icon">🌟</span>
            <span>About Serenity</span>
          </div>
          <h2 className="section-title text-gradient">
            Revolutionizing Mental Health
            <br />
            <span className="highlight">One Consultation at a Time</span>
          </h2>
          <p className="section-description">We're on a mission to make mental health support accessible, efficient, and client-centered. Our platform connects you with trusted mental health counselors seamlessly.</p>
        </div>

        <div className="about-content">
          <div className={`about-image animate-on-scroll ${isAboutVisible ? "animate-visible" : ""}`}>
            <div className="image-wrapper">
              <div className="image-glow-about"></div>
              <img src={image} alt="Mental health counselors providing quality care" className="about-img" />

              {/* Achievement Badges */}
              <div className="achievement-badge badge-1">
                <div className="achievement-icon">🏆</div>
                <div className="achievement-text">
                  <div className="achievement-number">98%</div>
                  <div className="achievement-label">Satisfaction</div>
                </div>
              </div>

              <div className="achievement-badge badge-2">
                <div className="achievement-icon">⭐</div>
                <div className="achievement-text">
                  <div className="achievement-number">4.9</div>
                  <div className="achievement-label">Rating</div>
                </div>
              </div>
            </div>
          </div>

          <div className={`about-details animate-on-scroll animate-delay-200 ${isAboutVisible ? "animate-visible" : ""}`}>
            <div className="feature-grid">
              <div className="feature-card card hover-lift">
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </div>
                <h3 className="feature-title">Professional Konselor</h3>
                <p className="feature-description">Connect with licensed and certified mental health counselors with years of experience.</p>
              </div>

              <div className="feature-card card hover-lift animate-delay-100">
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                </div>
                <h3 className="feature-title">Secure Platform</h3>
                <p className="feature-description">Your personal data is protected with enterprise-grade security and privacy.</p>
              </div>

              <div className="feature-card card hover-lift animate-delay-200">
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
                    <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                  </svg>
                </div>
                <h3 className="feature-title">24/7 Support</h3>
                <p className="feature-description">Round-the-clock customer support and emergency counseling services.</p>
              </div>

              <div className="feature-card card hover-lift animate-delay-300">
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l.09.03c.51.16.91.56 1.07 1.07L13.5 4h5c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7h-13C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4h5l.34-.9c.16-.51.56-.91 1.07-1.07L12 2zm0 18c-3.31 0-6-2.69-6-6 0-1.66.67-3.16 1.76-4.24l.71-.71C9.17 8.34 10.53 8 12 8s2.83.34 3.53 1.05l.71.71C17.33 10.84 18 12.34 18 14c0 3.31-2.69 6-6 6z" />
                  </svg>
                </div>
                <h3 className="feature-title">Easy Scheduling</h3>
                <p className="feature-description">Simplified consultation booking process with instant confirmation.</p>
              </div>
            </div>

            <div className="about-cta">
              <div className="cta-content">
                <h3>Ready to Get Started?</h3>
                <p>Join thousands of satisfied clients who trust Serenity for their mental health needs.</p>
              </div>
              <div className="cta-actions">
                <button className="btn btn-primary hover-lift">Start Your Journey</button>
                <button className="btn btn-secondary hover-scale">Learn More</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
