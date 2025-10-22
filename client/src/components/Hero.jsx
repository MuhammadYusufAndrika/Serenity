import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import image from "../images/heroimg.jpg";
import "../styles/hero.css";
import { useScrollAnimation } from "../hooks/useScrollAnimation";

const Hero = () => {
  const [heroRef, isHeroVisible] = useScrollAnimation(0.1);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="hero modern-hero" ref={heroRef}>
      {/* Background Elements */}
      <div className="hero-bg-pattern"></div>
      <div className="hero-gradient-orb"></div>

      <div className="hero-container">
        <div className={`hero-content ${isLoaded ? "animate-visible" : ""}`}>
          <div className="hero-badge animate-fade-in animate-delay-200">
            <span className="badge-icon">🧠</span>
            <span>Trusted Mental Health Platform</span>
          </div>

          <h1 className={`hero-title text-gradient animate-slide-up ${isLoaded ? "animate-visible" : ""}`}>
            Your Mental Health, <br />
            <span className="highlight">Our Priority</span>
          </h1>

          <p className={`hero-description animate-slide-up animate-delay-200 ${isLoaded ? "animate-visible" : ""}`}>
            Experience seamless mental health management with our modern platform. Book appointments, consult with top counselors, and take control of your mental wellness journey.
          </p>

          <div className={`hero-actions animate-slide-up animate-delay-300 ${isLoaded ? "animate-visible" : ""}`}>
            <NavLink to="/register" className="btn btn-primary btn-lg hover-lift">
              <span>Get Started</span>
              <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </NavLink>
            <NavLink to="/doctors" className="btn btn-secondary btn-lg hover-scale">
              Find Konselor
            </NavLink>
          </div>

          <div className={`hero-stats animate-fade-in animate-delay-500 ${isLoaded ? "animate-visible" : ""}`}>
            <div className="stat-item">
              <div className="stat-number">1000+</div>
              <div className="stat-label">Happy Patients</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Expert Konselor</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Support</div>
            </div>
          </div>
        </div>

        <div className={`hero-visual animate-slide-right ${isLoaded ? "animate-visible" : ""}`}>
          <div className="hero-image-container">
            <div className="image-glow"></div>
            <img src={image} alt="Healthcare professionals" className="hero-image animate-float" />

            {/* Floating Cards */}
            <div className="floating-card card-1 animate-float animate-delay-100">
              <div className="card-icon">🧘</div>
              <div className="card-text">
                <div className="card-title">Counseling</div>
                <div className="card-subtitle">Mental Health</div>
              </div>
            </div>

            <div className="floating-card card-2 animate-float animate-delay-300">
              <div className="card-icon">📅</div>
              <div className="card-text">
                <div className="card-title">Appointment</div>
                <div className="card-subtitle">Book Now</div>
              </div>
            </div>

            <div className="floating-card card-3 animate-float animate-delay-500">
              <div className="card-icon">🤝</div>
              <div className="card-text">
                <div className="card-title">Support</div>
                <div className="card-subtitle">24/7 Available</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
