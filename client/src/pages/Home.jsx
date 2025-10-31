import React from "react";
import Contact from "../components/Contact";
import AboutUs from "../components/AboutUs";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import HomeCircles from "../components/HomeCircles";
import ChatbotSection from "../components/ChatbotSection";
import LiveChat from "../components/LiveChat";

const Home = () => {
  return (
    <>
      <Navbar />
      <Hero />
      <AboutUs />
      <HomeCircles />
      <ChatbotSection />
      <Contact />
      <Footer />
      <LiveChat />
    </>
  );
};

export default Home;
