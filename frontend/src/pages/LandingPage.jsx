import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight, Play, Rocket, Sparkles } from 'lucide-react'
import AnimatedBackground from '../components/AnimatedBackground'
import LandingNavbar from '../components/landing/LandingNavbar'
import AIBrainScene from '../components/landing/AIBrainScene'
import {
  AboutSection,
  FeatureCards,
  FinalCTA,
  HowItWorks,
  LandingFooter,
} from '../components/landing/LandingSections'
import { useAuth } from '../context/AuthContext'
import './LandingPage.css'

export default function LandingPage() {
  const { isAuthenticated } = useAuth()
  const prefersReducedMotion = useReducedMotion()
  const [active, setActive] = useState('home')

  const scrollTo = (id) => {
    setActive(id)
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="lp-root">
      <AnimatedBackground />
      <div className="lp-content">
        <LandingNavbar active={active} onScrollTo={scrollTo} />

        <section id="home" className="lp-hero">
          <div className="lp-container">
            <div className="lp-hero-grid">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <span className="lp-hero-badge">
                  <Sparkles size={14} aria-hidden="true" />
                  Your AI Document Assistant
                </span>
                <h1 className="lp-hero-title">
                  Your Documents.
                  <span className="lp-hero-gradient">Your Intelligence.</span>
                </h1>
                <p className="lp-hero-desc">
                  Transform your documents into intelligent conversations. Upload, explore, and
                  discover insights with the power of AI.
                </p>
                <div className="lp-hero-ctas">
                  <Link
                    to={isAuthenticated ? '/dashboard' : '/login'}
                    className="lp-btn-primary lp-cta-lg"
                  >
                    <Rocket size={18} aria-hidden="true" />
                    <span>Start Chatting</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className="lp-btn-ghost lp-cta-lg"
                    onClick={() => scrollTo('features')}
                  >
                    <Play size={16} aria-hidden="true" />
                    <span>Learn More</span>
                  </button>
                </div>
              </motion.div>

              <AIBrainScene />
            </div>

            <FeatureCards />

            <div className="lp-scroll-hint">
              <ArrowDown size={15} aria-hidden="true" />
              <span>Scroll to explore</span>
            </div>
          </div>
        </section>

        <AboutSection />
        <HowItWorks />
        <FinalCTA />
        <LandingFooter />
      </div>
    </div>
  )
}
