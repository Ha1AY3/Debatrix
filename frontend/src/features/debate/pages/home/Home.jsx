import React, { useEffect } from 'react'
import "./home.scss";
import HeroSection from '../../components/home/heroSection/HeroSection';

const Home = () => {
  return (
    <main className="home">
      <div className="home__content">
        <HeroSection/>
      </div>
    </main>
  )
}

export default Home
