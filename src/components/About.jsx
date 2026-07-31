import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wind,
  ShieldCheck,
  Zap,
  Award,
  Clock,
  Sparkles,
  ArrowRight,
  PhoneCall,
  Star,
  Headphones,
  Wrench,
  Search,
  Settings,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Shield,
  Thermometer
} from 'lucide-react';

/* ==========================================================================
   CSS STYLES & ANTI-GRAVITY THEME DEFINITIONS
   ========================================================================== */
const themeStyles = `
:root {
  /* Brand blues */
  --color-primary: #0757D5;       /* Royal Blue — main brand color, headings accents, links */
  --color-primary-hover: #0755CC; /* Deep Blue — button hover/active state */
  --color-accent: #1685F8;        /* Bright Blue — highlights, icons, active states */

  /* Text */
  --color-heading: #05054B;       /* Deep Navy — large headings */
  --color-heading-alt: #171B24;   /* Charcoal — secondary heading weight */
  --color-body: #4D5260;          /* Dark Gray — paragraph text */
  --color-muted: #737991;         /* Gray Blue — captions, labels, secondary text */

  /* Backgrounds */
  --color-bg: #F8FCFF;            /* Ice White — main page background */
  --color-bg-alt: #F8F9FD;        /* Cool White — alternate section background */
  --color-bg-soft: #DDF1FF;       /* Ice Blue — soft section background */
  --color-bg-secondary: #EFF4FA;  /* Light Blue Gray — secondary background blocks */

  /* Accents */
  --color-sky: #B8E2FC;           /* Sky Blue — soft accent shapes/borders */
  --color-cyan: #DDF9FC;          /* Pale Cyan — glow/badge accents */
  --color-alert: #E32636;         /* Red — small alerts, urgent CTA badges only */

  /* Cards */
  --color-card: #FFFFFF;          /* White — all card surfaces */
}

.about-page-root {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  color: var(--color-body);
  background-color: var(--color-bg);
  overflow-x: hidden;
  position: relative;
}

/* Reduced Motion Override */
@media (prefers-reduced-motion: reduce) {
  .about-page-root *,
  .about-page-root *::before,
  .about-page-root *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Orbiting Animation Container */
.orbit-container {
  animation: continuous-orbit 35s linear infinite;
}
.orbit-container:hover {
  animation-play-state: paused;
}
.orbit-badge-counter {
  animation: counter-orbit 35s linear infinite;
}
.orbit-container:hover .orbit-badge-counter {
  animation-play-state: paused;
}

@keyframes continuous-orbit {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes counter-orbit {
  from { transform: rotate(0deg); }
  to { transform: rotate(-360deg); }
}

/* Pulsing Badge Effects */
.pulse-glow {
  box-shadow: 0 0 0 0 rgba(22, 133, 248, 0.4);
  animation: pulse-glow-anim 2.5s infinite;
}
@keyframes pulse-glow-anim {
  0% {
    box-shadow: 0 0 0 0 rgba(22, 133, 248, 0.4);
  }
  70% {
    box-shadow: 0 0 0 14px rgba(22, 133, 248, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(22, 133, 248, 0);
  }
}

/* Follow Our Journey Section Styles */
.journey-section {
  background-color: var(--color-bg-soft);
  padding: 6rem 1.5rem;
  position: relative;
  overflow: hidden;
}

.journey-intro {
  text-align: center;
  margin-bottom: 3.5rem;
  position: relative;
  z-index: 2;
}

.journey-intro .small-title {
  color: var(--color-primary);
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  display: inline-block;
  padding: 0.4rem 1rem;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid var(--color-sky);
  border-radius: 9999px;
}

.journey-intro h2 {
  margin-top: 1rem;
  color: var(--color-heading);
  font-size: clamp(2.2rem, 4vw, 3.5rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.journey-intro h2 span {
  color: var(--color-primary);
  background: linear-gradient(135deg, #0757D5 0%, #1685F8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.journey-intro p {
  max-width: 580px;
  margin: 1.25rem auto 0;
  color: var(--color-body);
  font-size: 1.05rem;
  line-height: 1.7;
}

.timeline-wrapper {
  position: relative;
  width: min(1200px, 96%);
  height: 2800px;
  margin: 0 auto;
}

.wave-wrapper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}

.wave-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.wave-base {
  stroke: var(--color-sky);
  stroke-width: 5;
  stroke-dasharray: 8 14;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  opacity: 0.85;
  filter: drop-shadow(0 0 6px rgba(184, 226, 252, 0.6));
}

.wave-progress {
  stroke: var(--color-primary);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  filter: drop-shadow(0 0 12px rgba(7, 87, 213, 0.6));
}

.moving-ac {
  position: absolute;
  width: 260px;
  left: 50%;
  top: 0;
  z-index: 30;
  pointer-events: none;
  transform: translate(-50%, -50%);
  will-change: left, top, transform;
}

.moving-ac img {
  position: relative;
  z-index: 5;
  display: block;
  width: 100%;
  filter: drop-shadow(0 20px 20px rgba(5, 5, 75, 0.25));
}

.ac-line-point {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 24px;
  height: 24px;
  border: 4px solid #FFFFFF;
  border-radius: 50%;
  background: var(--color-primary);
  transform: translate(-50%, -50%);
  box-shadow: 0 0 0 8px var(--color-bg-soft), 0 0 30px rgba(7, 87, 213, 0.7);
  z-index: 3;
}

.ac-glow {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 320px;
  height: 180px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(7, 87, 213, 0.35), rgba(184, 226, 252, 0.15) 45%, transparent 72%);
  filter: blur(20px);
  z-index: 1;
}

.airflow {
  position: absolute;
  left: 50%;
  top: 70%;
  width: 180px;
  height: 100px;
  transform: translateX(-50%);
  z-index: 4;
}

.air {
  position: absolute;
  top: 0;
  width: 3px;
  height: 65px;
  border-radius: 50%;
  background: linear-gradient(to bottom, var(--color-primary), var(--color-sky), transparent);
  animation: coolAir 1.7s infinite;
}

.air:nth-child(1) { left: 25%; }
.air:nth-child(2) { left: 50%; animation-delay: 0.25s; }
.air:nth-child(3) { left: 75%; animation-delay: 0.5s; }

@keyframes coolAir {
  0% { opacity: 0; transform: translateY(-5px) scaleY(0.5); }
  35% { opacity: 0.8; }
  100% { opacity: 0; transform: translateY(50px) scaleY(1.2); }
}

.timeline-item {
  position: absolute;
  width: 400px;
  z-index: 10;
  opacity: 0.2;
  filter: blur(2px);
  transform: translateY(40px);
  transition: opacity 0.7s ease, filter 0.7s ease, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
  background: transparent;
  padding: 0;
  box-shadow: none;
  border: none;
}

.timeline-item.active {
  opacity: 1;
  filter: blur(0);
  transform: translateY(0);
  box-shadow: none;
  border: none;
}

.item-1 { top: 150px; left: 2%; }
.item-2 { top: 680px; right: 2%; }
.item-3 { top: 1220px; left: 2%; }
.item-4 { top: 1750px; right: 2%; }
.item-5 { top: 2280px; left: 2%; }

.timeline-item .year {
  margin-bottom: 0.8rem;
  color: transparent;
  font-size: 4.8rem;
  font-weight: 800;
  line-height: 0.85;
  letter-spacing: -0.05em;
  -webkit-text-stroke: 1.5px var(--color-sky);
  transition: color 0.6s ease, -webkit-text-stroke 0.6s ease;
}

.timeline-item.active .year {
  color: var(--color-primary);
  -webkit-text-stroke: 1.5px var(--color-primary);
}

.timeline-item .chapter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 0.75rem;
  color: var(--color-accent);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.timeline-item .chapter::before {
  content: "";
  width: 24px;
  height: 2px;
  background: var(--color-accent);
}

.timeline-item h3 {
  margin-bottom: 0.75rem;
  color: var(--color-heading);
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.25;
}

.timeline-item p {
  color: var(--color-body);
  font-size: 0.95rem;
  line-height: 1.7;
}

.timeline-item .timeline-number {
  margin-top: 1.25rem;
  color: var(--color-muted);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.15em;
}

.milestone-dot {
  position: absolute;
  width: 18px;
  height: 18px;
  border: 3px solid var(--color-sky);
  border-radius: 50%;
  background: var(--color-card);
  transform: translate(-50%, -50%);
  z-index: 15;
  transition: all 0.5s ease;
}

.milestone-dot.active {
  background: var(--color-primary);
  border-color: #FFFFFF;
  box-shadow: 0 0 0 6px var(--color-bg-soft), 0 0 20px rgba(7, 87, 213, 0.4);
}

@media(max-width: 850px) {
  .timeline-wrapper { height: 2600px; }
  .timeline-item { width: 300px; padding: 1.5rem; }
  .timeline-item .year { font-size: 2.8rem; }
  .timeline-item h3 { font-size: 1.25rem; }
  .moving-ac { width: 180px; }
}

@media(max-width: 650px) {
  .timeline-wrapper { width: 100%; height: 2500px; }
  .wave-wrapper { width: 220px; left: -60px; right: auto; }
  .timeline-item { width: calc(100% - 130px); left: 110px !important; right: auto !important; }
  .item-1 { top: 130px; }
  .item-2 { top: 620px; }
  .item-3 { top: 1120px; }
  .item-4 { top: 1620px; }
  .item-5 { top: 2120px; }
  .moving-ac { width: 120px; }
  .airflow { display: none; }
}
`;

/* ==========================================================================
   REUSABLE SUB-COMPONENT: FloatingParticle
   ========================================================================== */
function FloatingParticle({
  count = 12,
  color = 'var(--color-sky)',
  maxSize = 35,
  minSize = 10,
  containerHeight = '100%'
}) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    size: Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize,
    left: `${Math.random() * 92 + 4}%`,
    top: `${Math.random() * 85 + 5}%`,
    duration: Math.random() * 4 + 4,
    delay: Math.random() * 3,
    yOffset: Math.random() * 20 + 15,
    xOffset: Math.random() * 15 - 7.5,
    opacity: Math.random() * 0.4 + 0.2
  }));

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        height: containerHeight,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 1
      }}
    >
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            backgroundColor: color,
            opacity: p.opacity,
            filter: 'blur(2px)'
          }}
          animate={{
            y: [0, -p.yOffset, p.yOffset / 2, 0],
            x: [0, p.xOffset, -p.xOffset, 0],
            scale: [1, 1.15, 0.95, 1],
            opacity: [p.opacity, p.opacity + 0.2, p.opacity - 0.1, p.opacity]
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: p.delay
          }}
        />
      ))}
    </div>
  );
}

/* ==========================================================================
   SECTION 1 — Hero Introduction
   ========================================================================== */
function Hero() {
  return (
    <section
      style={{
        position: 'relative',
        backgroundColor: 'var(--color-bg)',
        paddingTop: '6rem',
        paddingBottom: '6rem',
        overflow: 'hidden',
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <FloatingParticle count={14} color="var(--color-sky)" maxSize={40} minSize={12} />
      <FloatingParticle count={10} color="var(--color-cyan)" maxSize={25} minSize={8} />

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '20%',
          right: '10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(221,249,252,0.8) 0%, rgba(221,241,255,0.3) 50%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          paddingLeft: '1.5rem',
          paddingRight: '1.5rem',
          width: '100%',
          position: 'relative',
          zIndex: 2
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: '2.5rem',
            alignItems: 'center'
          }}
        >
          <motion.div
            style={{
              gridColumn: 'span 12 / span 12',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem'
            }}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="hero-left-content"
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'var(--color-cyan)',
                color: 'var(--color-primary)',
                padding: '0.4rem 1rem',
                borderRadius: '9999px',
                fontSize: '0.85rem',
                fontWeight: 700,
                letterSpacing: '0.05em',
                width: 'fit-content',
                border: '1px solid var(--color-sky)'
              }}
            >
              <Wind size={16} color="var(--color-accent)" />
              WEIGHTLESS AIRFLOW ARCHITECTURE
            </div>

            <h1
              style={{
                color: 'var(--color-heading)',
                fontSize: 'clamp(2.5rem, 5vw, 4.2rem)',
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                margin: 0
              }}
            >
              Engineering Pure Air with{' '}
              <span
                style={{
                  color: 'var(--color-primary)',
                  backgroundImage: 'linear-gradient(135deg, #0757D5 0%, #1685F8 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Weightless Precision.
              </span>
            </h1>

            <p
              style={{
                color: 'var(--color-body)',
                fontSize: '1.125rem',
                lineHeight: 1.7,
                maxWidth: '560px',
                margin: 0
              }}
            >
              We design climate control environments that suspend heat and elevate comfort.
              Experience whisper-quiet air conditioning engineered around pure airflow,
              unrivaled efficiency, and zero friction.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1rem',
                paddingTop: '0.5rem'
              }}
            >
              <motion.a
                href="/book-service"
                whileHover={{ scale: 1.04, backgroundColor: 'var(--color-primary-hover)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  padding: '0.9rem 2rem',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  boxShadow: '0 10px 25px -5px rgba(7, 87, 213, 0.4)'
                }}
              >
                Book a Service
                <ArrowRight size={18} />
              </motion.a>

              <motion.a
                href="#timeline"
                whileHover={{ scale: 1.03, backgroundColor: 'rgba(22, 133, 248, 0.08)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  backgroundColor: 'transparent',
                  color: 'var(--color-primary)',
                  padding: '0.9rem 2rem',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  border: '2px solid var(--color-primary)'
                }}
              >
                Explore More
              </motion.a>
            </div>
          </motion.div>

          <motion.div
            style={{
              gridColumn: 'span 12 / span 12',
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="hero-right-image"
          >
            <motion.div
              animate={{ y: [0, -16, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '420px'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: '-15px',
                  borderRadius: '50%',
                  border: '2px dashed var(--color-sky)',
                  opacity: 0.8
                }}
              />

              <div
                style={{
                  width: '100%',
                  height: '420px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  position: 'relative',
                  boxShadow: '0 25px 50px -12px rgba(5, 5, 75, 0.25)',
                  border: '8px solid var(--color-card)',
                  backgroundColor: 'var(--color-bg-soft)'
                }}
              >
                <img
                  src="/images/AC_repering.png"
                  alt="PRINCE AC Repair & Inspection Service"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(7, 87, 213, 0.1) 0%, rgba(22, 133, 248, 0.2) 100%)'
                  }}
                />
              </div>

              <motion.div
                animate={{ y: [0, -10, 0], x: [0, -5, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                style={{
                  position: 'absolute',
                  top: '10%',
                  left: '-10%',
                  backgroundColor: 'var(--color-card)',
                  padding: '0.75rem 1.25rem',
                  borderRadius: '16px',
                  boxShadow: '0 12px 30px rgba(5, 5, 75, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  border: '1px solid var(--color-sky)',
                  zIndex: 3
                }}
              >
                <div
                  style={{
                    backgroundColor: 'var(--color-bg-soft)',
                    padding: '0.5rem',
                    borderRadius: '10px',
                    color: 'var(--color-primary)'
                  }}
                >
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', fontWeight: 600 }}>AIR PURITY</div>
                  <div style={{ fontSize: '0.95rem', color: 'var(--color-heading)', fontWeight: 800 }}>99.9% Clean</div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 12, 0], x: [0, 6, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                style={{
                  position: 'absolute',
                  bottom: '8%',
                  right: '-8%',
                  backgroundColor: 'var(--color-card)',
                  padding: '0.75rem 1.25rem',
                  borderRadius: '16px',
                  boxShadow: '0 12px 30px rgba(5, 5, 75, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  border: '1px solid var(--color-cyan)',
                  zIndex: 3
                }}
              >
                <div
                  style={{
                    backgroundColor: 'var(--color-cyan)',
                    padding: '0.5rem',
                    borderRadius: '10px',
                    color: 'var(--color-primary)'
                  }}
                >
                  <Zap size={22} />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', fontWeight: 600 }}>NOISE LEVEL</div>
                  <div style={{ fontSize: '0.95rem', color: 'var(--color-heading)', fontWeight: 800 }}>Whisper 19dB</div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .hero-left-content { grid-column: span 7 / span 7 !important; }
          .hero-right-image { grid-column: span 5 / span 5 !important; }
        }
      `}</style>
    </section>
  );
}

/* ==========================================================================
   SECTION 2 — Follow Our Journey (Interactive Cooling Journey Timeline)
   Replaces Mission & Vision section as requested by the user.
   ========================================================================== */
function FollowOurJourney() {
  const timelineRef = useRef(null);
  const waveRef = useRef(null);
  const waveSVGRef = useRef(null);
  const movingACRef = useRef(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const wave = waveRef.current;
    const waveSVG = waveSVGRef.current;
    const movingAC = movingACRef.current;
    const items = timeline ? timeline.querySelectorAll(".timeline-item") : [];

    if (!wave || !waveSVG || !timeline || !movingAC) return;

    const pathLength = wave.getTotalLength();
    wave.style.strokeDasharray = `${pathLength}`;
    wave.style.strokeDashoffset = `${pathLength}`;

    // Clear previous milestone dots if any
    const existingDots = timeline.querySelectorAll(".milestone-dot");
    existingDots.forEach(dot => dot.remove());

    const milestoneDots = [];
    items.forEach((item) => {
      const progress = parseFloat(item.dataset.progress);
      const dot = document.createElement("span");
      dot.className = "milestone-dot";
      timeline.appendChild(dot);
      milestoneDots.push({
        element: dot,
        progress: progress
      });
    });

    function getPathPosition(progress) {
      const length = pathLength * progress;
      const point = wave.getPointAtLength(length);

      const svgPoint = waveSVG.createSVGPoint();
      svgPoint.x = point.x;
      svgPoint.y = point.y;

      const screenPoint = svgPoint.matrixTransform(waveSVG.getScreenCTM());
      const timelineRect = timeline.getBoundingClientRect();

      return {
        x: screenPoint.x - timelineRect.left,
        y: screenPoint.y - timelineRect.top,
        rawPoint: point,
        length: length
      };
    }

    function positionMilestoneDots() {
      milestoneDots.forEach(data => {
        const position = getPathPosition(data.progress);
        data.element.style.left = position.x + "px";
        data.element.style.top = position.y + "px";
      });
    }

    function moveACOnPath(progress) {
      const position = getPathPosition(progress);
      movingAC.style.left = position.x + "px";
      movingAC.style.top = position.y + "px";

      const nextLength = Math.min(pathLength, position.length + 5);
      const current = wave.getPointAtLength(position.length);
      const next = wave.getPointAtLength(nextLength);

      const angle = Math.atan2(next.y - current.y, next.x - current.x) * 180 / Math.PI;
      const rotation = Math.max(-4, Math.min(4, angle - 90));

      movingAC.style.transform = `translate(-50%,-50%) rotate(${rotation}deg)`;
    }

    function updateTimeline() {
      const rect = timeline.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const startPoint = viewportHeight * 0.52;
      const availableScroll = timeline.offsetHeight - viewportHeight * 0.3;
      const scrolled = startPoint - rect.top;

      let progress = scrolled / availableScroll;
      progress = Math.max(0, Math.min(1, progress));

      wave.style.strokeDashoffset = `${pathLength - (pathLength * progress)}`;

      moveACOnPath(progress);

      items.forEach((item, index) => {
        const trigger = parseFloat(item.dataset.progress);
        if (progress >= trigger - 0.055) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }

        if (milestoneDots[index]) {
          if (progress >= trigger) {
            milestoneDots[index].element.classList.add("active");
          } else {
            milestoneDots[index].element.classList.remove("active");
          }
        }
      });
    }

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateTimeline();
          ticking = false;
        });
        ticking = true;
      }
    };

    const handleResize = () => {
      positionMilestoneDots();
      updateTimeline();
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);

    positionMilestoneDots();
    updateTimeline();

    const timer = setTimeout(() => {
      positionMilestoneDots();
      updateTimeline();
    }, 150);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
      milestoneDots.forEach(d => d.element.remove());
    };
  }, []);

  return (
    <section className="journey-section">
      <FloatingParticle count={10} color="var(--color-sky)" maxSize={32} minSize={8} />

      {/* JOURNEY INTRO */}
      <div className="journey-intro">
        <div className="small-title">
          THE STORY BEHIND THE COOL
        </div>
        <h2>
          Follow our <span>journey.</span>
        </h2>
        <p>
          Scroll through the milestones that shaped our experience, technology and approach to modern cooling.
        </p>
      </div>

      {/* TIMELINE */}
      <div className="timeline-wrapper" id="timeline" ref={timelineRef}>
        {/* SVG CURVE */}
        <div className="wave-wrapper">
          <svg
            className="wave-svg"
            id="waveSVG"
            ref={waveSVGRef}
            viewBox="0 0 1200 2800"
            preserveAspectRatio="none"
          >
            <path
              className="wave-base"
              d="
              M600 0
              C920 150 960 360 700 520
              C370 700 280 870 600 1040
              C920 1200 930 1410 600 1560
              C280 1710 280 1910 650 2070
              C970 2220 880 2480 600 2640
              C520 2690 560 2750 600 2800
              "
            />
            <path
              id="waveProgress"
              ref={waveRef}
              className="wave-progress"
              d="
              M600 0
              C920 150 960 360 700 520
              C370 700 280 870 600 1040
              C920 1200 930 1410 600 1560
              C280 1710 280 1910 650 2070
              C970 2220 880 2480 600 2640
              C520 2690 560 2750 600 2800
              "
            />
          </svg>
        </div>

        {/* MOVING AC CONNECTED TO THE SAME LINE */}
        <div className="moving-ac" id="movingAC" ref={movingACRef}>
          <div className="ac-glow"></div>
          <div className="ac-line-point"></div>
          <img
            src="https://pngimg.com/uploads/air_conditioner/air_conditioner_PNG73.png"
            alt="Air Conditioner"
          />
          <div className="airflow">
            <span className="air"></span>
            <span className="air"></span>
            <span className="air"></span>
          </div>
        </div>

        {/* CHAPTER 1 — 2018 */}
        <article className="timeline-item item-1" data-progress="0.11">
          <div className="year">2018</div>
          <div className="chapter">Chapter One</div>
          <h3>The First Breath of Comfort</h3>
          <p>
            Our journey began with a simple idea: cooling should be dependable, efficient and effortless.
            We started with professional AC installations designed around real comfort.
          </p>
          <div className="timeline-number">01 / THE BEGINNING</div>
        </article>

        {/* CHAPTER 2 — 2020 */}
        <article className="timeline-item item-2" data-progress="0.30">
          <div className="year">2020</div>
          <div className="chapter">Chapter Two</div>
          <h3>Beyond Installation</h3>
          <p>
            Great cooling doesn't stop after installation. We expanded into servicing, preventive maintenance
            and AC repair to keep systems performing smoothly throughout every season.
          </p>
          <div className="timeline-number">02 / EXPANSION</div>
        </article>

        {/* CHAPTER 3 — 2021 */}
        <article className="timeline-item item-3" data-progress="0.50">
          <div className="year">2021</div>
          <div className="chapter">Chapter Three</div>
          <h3>Smart Inverter Evolution</h3>
          <p>
            Pioneered eco-smart inverter cooling setups that reduced energy consumption by up to 35%
            while maintaining whisper-quiet indoor environments.
          </p>
          <div className="timeline-number">03 / ECO SMART</div>
        </article>

        {/* CHAPTER 4 — 2023 */}
        <article className="timeline-item item-4" data-progress="0.70">
          <div className="year">2023</div>
          <div className="chapter">Chapter Four</div>
          <h3>Advanced Air Purification</h3>
          <p>
            Integrated HEPA air filtration & multi-stage purification into modern AC systems,
            ensuring 99.9% allergen-free pure airflow.
          </p>
          <div className="timeline-number">04 / PURIFICATION</div>
        </article>

        {/* CHAPTER 5 — 2025 */}
        <article className="timeline-item item-5" data-progress="0.88">
          <div className="year">2025</div>
          <div className="chapter">Chapter Five</div>
          <h3>Anti-Gravity Airflow Era</h3>
          <p>
            Unveiled next-generation weightless air distribution technology, suspending heat and elevating
            indoor climate control for thousands of homes.
          </p>
          <div className="timeline-number">05 / WEIGHTLESS COMFORT</div>
        </article>
      </div>
    </section>
  );
}

/* ==========================================================================
   SECTION 3 — Why Choose Us / Core Values
   ========================================================================== */
function CoreValues() {
  const standards = [
    {
      id: 'standard-1',
      title: 'Reliable Service',
      badge: 'Pillar 01',
      icon: Clock,
      metric: '100%',
      metricLabel: 'On-Time Appointment Guarantee',
      desc: 'We respect your schedule with exact arrival windows, real-time technician GPS tracking, and a 100% on-time guarantee with zero hidden service fees.',
      highlights: ['GPS Live Technician Tracking', 'Zero Hidden Fees', 'Same-Day Emergency Service'],
      specValue: '15 Min Arrival Window',
      meterLevel: 98
    },
    {
      id: 'standard-2',
      title: 'Energy Efficiency',
      badge: 'Pillar 02',
      icon: Zap,
      metric: '35%',
      metricLabel: 'Lower Monthly Power Costs',
      desc: 'Our eco-certified inverter systems dynamically regulate power draw, delivering max cooling while slashing utility bills by up to 35%.',
      highlights: ['SEER2 Up To 24 Rating', 'Eco-Inverter Variable Speed', 'Carbon Offset Optimization'],
      specValue: 'A+++ Energy Class',
      meterLevel: 96
    },
    {
      id: 'standard-3',
      title: 'Skilled Technicians',
      badge: 'Pillar 03',
      icon: Award,
      metric: '100%',
      metricLabel: 'Certified Master Engineers',
      desc: 'Every team member undergoes 200+ hours of annual advanced HVAC & thermal dynamics training, backed by EPA Universal and NATE certifications.',
      highlights: ['EPA Universal Certified', 'Background Checked & Vetted', '200+ Hours Annual Training'],
      specValue: 'NATE Certified',
      meterLevel: 100
    },
    {
      id: 'standard-4',
      title: 'Transparent Pricing',
      badge: 'Pillar 04',
      icon: DollarSign,
      metric: '$0',
      metricLabel: 'Surprise Charges Guarantee',
      desc: 'Clear, itemized quotes provided before any work begins. What we quote is what you pay—no upselling, no surprise add-ons, guaranteed.',
      highlights: ['Upfront Digital Estimates', 'Zero Surprise Surcharges', 'Flexible Payment Plans'],
      specValue: 'Fixed Rate Guarantee',
      meterLevel: 95
    },
    {
      id: 'standard-5',
      title: '24/7 Rapid Support',
      badge: 'Pillar 05',
      icon: Headphones,
      metric: '<15m',
      metricLabel: 'Emergency Dispatch Response',
      desc: 'Heatwaves and unexpected breakdowns don’t wait for business hours. Our rapid-dispatch teams are active 24/7, 365 days a year.',
      highlights: ['24/7 Live Support Hotline', 'Under 15 Min Dispatch', '365 Days Availability'],
      specValue: 'Always Active',
      meterLevel: 99
    },
    {
      id: 'standard-6',
      title: 'Pure Air Filtration',
      badge: 'Pillar 06',
      icon: Wind,
      metric: '99.97%',
      metricLabel: 'Micro-Allergen Removal',
      desc: 'Integrated HEPA H14 filters and anti-microbial air purification trap airborne dust, bacteria, and allergens for weightlessly fresh indoor air.',
      highlights: ['HEPA H14 Multi-Stage Filter', 'UV-C Germicidal Purification', 'Dust & Smoke Elimination'],
      specValue: '99.97% Pure',
      meterLevel: 99
    }
  ];

  const [activeId, setActiveId] = useState(standards[0].id);

  const currentSpec = standards.find((s) => s.id === activeId) || standards[0];
  const ActiveIcon = currentSpec.icon;

  return (
    <section
      style={{
        backgroundColor: 'var(--color-bg)',
        paddingTop: '6rem',
        paddingBottom: '6rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <FloatingParticle count={10} color="var(--color-sky)" maxSize={30} minSize={8} />

      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          paddingLeft: '1.5rem',
          paddingRight: '1.5rem',
          position: 'relative',
          zIndex: 2
        }}
      >
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '4.5rem' }}>
          <span
            style={{
              color: 'var(--color-accent)',
              fontSize: '0.85rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              backgroundColor: 'var(--color-cyan)',
              padding: '0.4rem 1rem',
              borderRadius: '9999px',
              border: '1px solid var(--color-sky)'
            }}
          >
            OUR UNCOMPROMISING STANDARDS
          </span>
          <h2
            style={{
              color: 'var(--color-heading)',
              fontSize: 'clamp(2rem, 3.5vw, 3rem)',
              fontWeight: 800,
              marginTop: '0.8rem',
              marginBottom: '0.5rem'
            }}
          >
            Why Choose Our Air Technology
          </h2>
          <p style={{ color: 'var(--color-body)', fontSize: '1.05rem', maxWidth: '620px', margin: '0 auto' }}>
            Click or hover any standard below to inspect our live weightless climate engineering specs.
          </p>
        </div>

        {/* Dual Panel Interactive Hub */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: '2.5rem',
            alignItems: 'center'
          }}
        >
          {/* LEFT 5 COLS — Levitating Standard Selector Pills */}
          <div
            style={{
              gridColumn: 'span 12 / span 12',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}
            className="standards-left-menu"
          >
            {standards.map((item, index) => {
              const ItemIcon = item.icon;
              const isActive = item.id === activeId;

              return (
                <motion.div
                  key={item.id}
                  animate={{ y: [0, index % 2 === 0 ? -4 : 4, 0] }}
                  transition={{ duration: 4 + index * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.02, x: 6 }}
                  onClick={() => setActiveId(item.id)}
                  onMouseEnter={() => setActiveId(item.id)}
                  style={{
                    backgroundColor: isActive ? 'var(--color-card)' : 'rgba(255, 255, 255, 0.6)',
                    borderRadius: '16px',
                    padding: '1.2rem 1.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: isActive ? '0 15px 35px rgba(7, 87, 213, 0.14)' : '0 4px 15px rgba(5, 5, 75, 0.03)',
                    border: isActive ? '2px solid var(--color-primary)' : '1px solid var(--color-sky)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '12px',
                        backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-bg-soft)',
                        color: isActive ? '#FFFFFF' : 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <ItemIcon size={22} />
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: isActive ? 'var(--color-primary)' : 'var(--color-muted)',
                          letterSpacing: '0.05em'
                        }}
                      >
                        {item.badge}
                      </div>
                      <div
                        style={{
                          fontSize: '1.1rem',
                          fontWeight: 800,
                          color: isActive ? 'var(--color-heading)' : 'var(--color-heading-alt)'
                        }}
                      >
                        {item.title}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: isActive ? 'var(--color-primary)' : 'var(--color-muted)',
                        backgroundColor: isActive ? 'var(--color-cyan)' : 'transparent',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '6px'
                      }}
                    >
                      {item.specValue}
                    </span>
                    <ArrowRight
                      size={18}
                      color={isActive ? 'var(--color-primary)' : 'var(--color-muted)'}
                      style={{ transform: isActive ? 'translateX(4px)' : 'none', transition: 'transform 0.3s ease' }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* RIGHT 7 COLS — Glassmorphic Spec Inspector Display */}
          <div
            style={{
              gridColumn: 'span 12 / span 12',
              position: 'relative'
            }}
            className="standards-right-inspector"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSpec.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.98 }}
                transition={{ duration: 0.35 }}
                style={{
                  backgroundColor: 'var(--color-card)',
                  borderRadius: '28px',
                  padding: '3rem',
                  boxShadow: '0 25px 60px rgba(7, 87, 213, 0.12)',
                  border: '2px solid var(--color-sky)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Background Glass Accent Ring */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '-60px',
                    right: '-60px',
                    width: '240px',
                    height: '240px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(221,249,252,0.9) 0%, rgba(184,226,252,0.3) 70%, transparent 100%)',
                    pointerEvents: 'none'
                  }}
                />

                {/* Top Status Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '2rem',
                    borderBottom: '1px solid var(--color-bg-secondary)',
                    paddingBottom: '1.25rem'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      backgroundColor: 'var(--color-cyan)',
                      color: 'var(--color-primary)',
                      padding: '0.4rem 0.9rem',
                      borderRadius: '9999px',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      letterSpacing: '0.05em'
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary)'
                      }}
                      className="pulse-glow"
                    />
                    LIVE SPECIFICATION VERIFIED
                  </div>

                  <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)', fontWeight: 700 }}>
                    {currentSpec.badge}
                  </span>
                </div>

                {/* Hero Metric Callout */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.75rem',
                    marginBottom: '1.75rem'
                  }}
                >
                  <div
                    style={{
                      width: '76px',
                      height: '76px',
                      borderRadius: '22px',
                      backgroundColor: 'var(--color-primary)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 12px 25px rgba(7, 87, 213, 0.3)'
                    }}
                  >
                    <ActiveIcon size={38} />
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: 'clamp(2.5rem, 4vw, 3.5rem)',
                        fontWeight: 800,
                        color: 'var(--color-primary)',
                        lineHeight: 1,
                        letterSpacing: '-0.03em'
                      }}
                    >
                      {currentSpec.metric}
                    </div>
                    <div
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        color: 'var(--color-heading-alt)',
                        marginTop: '0.3rem'
                      }}
                    >
                      {currentSpec.metricLabel}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p
                  style={{
                    color: 'var(--color-body)',
                    fontSize: '1.1rem',
                    lineHeight: 1.75,
                    marginBottom: '2rem'
                  }}
                >
                  {currentSpec.desc}
                </p>

                {/* Highlights List */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '2rem'
                  }}
                >
                  {currentSpec.highlights.map((item) => (
                    <div
                      key={item}
                      style={{
                        backgroundColor: 'var(--color-bg-alt)',
                        border: '1px solid var(--color-sky)',
                        borderRadius: '10px',
                        padding: '0.5rem 0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.875rem',
                        fontWeight: 700,
                        color: 'var(--color-heading)'
                      }}
                    >
                      <Sparkles size={14} color="var(--color-primary)" />
                      {item}
                    </div>
                  ))}
                </div>

                {/* Animated Spec Quality Bar */}
                <div style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '1.25rem', borderRadius: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-heading)' }}>
                      Engineering Quality Rating
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                      {currentSpec.meterLevel}/100 Perfect Score
                    </span>
                  </div>

                  <div
                    style={{
                      width: '100%',
                      height: '10px',
                      backgroundColor: 'var(--color-sky)',
                      borderRadius: '9999px',
                      overflow: 'hidden'
                    }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${currentSpec.meterLevel}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      style={{
                        height: '100%',
                        borderRadius: '9999px',
                        background: 'linear-gradient(90deg, #0757D5 0%, #1685F8 100%)'
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .standards-left-menu { grid-column: span 5 / span 5 !important; }
          .standards-right-inspector { grid-column: span 7 / span 7 !important; }
        }
      `}</style>
    </section>
  );
}

/* ==========================================================================
   SECTION 4 — Our Process / How We Work (Interactive 5-Phase Workflow Hub)
   ========================================================================== */
function OurProcess() {
  const steps = [
    {
      num: '01',
      title: 'Consultation & Floorplan Diagnostics',
      shortTitle: 'Diagnostics',
      desc: 'We analyze your floorplan, room dimensions, sunlight exposure, and airflow dynamics to recommend the ideal weightless cooling setup for your space.',
      icon: Search,
      badge: 'Step 1: Diagnostics',
      deliverables: ['Floorplan Thermal Mapping', 'Airflow Volume Calculation', 'Custom Ductless Strategy'],
      metric: '100% Tailored Specs',
      durationEst: '30 - 45 Mins'
    },
    {
      num: '02',
      title: 'Precision Thermal Pathway Inspection',
      shortTitle: 'Thermal Inspection',
      desc: 'Our certified engineers map duct pathways and heat zones using infrared thermal cameras to guarantee zero hot spots and maximum energy conservation.',
      icon: Thermometer,
      badge: 'Step 2: Inspection',
      deliverables: ['Infrared Heat Zone Audit', 'Duct Pressure Optimization', 'Zero Hot-Spot Guarantee'],
      metric: '0 Hot Spots',
      durationEst: '45 - 60 Mins'
    },
    {
      num: '03',
      title: 'Seamless Anti-Gravity AC Installation',
      shortTitle: 'Installation',
      desc: 'Master technicians install your weightless cooling unit using whisper-quiet acoustic dampeners, vibration isolators, and clean concealed wiring.',
      icon: Wrench,
      badge: 'Step 3: Installation',
      deliverables: ['Whisper Dampening Pads', 'Concealed Duct Wiring', 'Anti-Vibration Mounting'],
      metric: '19 dB Ultra Quiet',
      durationEst: '2 - 3 Hours'
    },
    {
      num: '04',
      title: 'Digital Pressure & Airflow Testing',
      shortTitle: 'Testing & Tuning',
      desc: 'We run digital pressure leak tests, HEPA air purity measurements, and acoustic decibel checks to confirm peak operating efficiency before signoff.',
      icon: Settings,
      badge: 'Step 4: Testing',
      deliverables: ['Digital Leak Pressure Test', 'HEPA Particle Count Audit', 'Airflow Velocity Balance'],
      metric: '99.97% Air Purity',
      durationEst: '30 Mins'
    },
    {
      num: '05',
      title: '24/7 Care & Lifetime Support',
      shortTitle: 'Lifetime Support',
      desc: 'Enjoy total peace of mind with continuous filter maintenance reminders, annual AMC tune-ups, and 24/7 emergency dispatch coverage.',
      icon: ShieldCheck,
      badge: 'Step 5: Support',
      deliverables: ['Lifetime Workmanship Warranty', '24/7 Priority Hotline', 'Automated Filter Alerts'],
      metric: '24/7 Active Dispatch',
      durationEst: 'Ongoing'
    }
  ];

  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // AUTO CHANGE EFFECT — Rotates through phases every 4 seconds
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setActiveStepIdx((prev) => (prev < steps.length - 1 ? prev + 1 : 0));
    }, 4000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, steps.length]);

  const activeStep = steps[activeStepIdx];
  const StepIcon = activeStep.icon;

  const handlePrev = () => {
    setActiveStepIdx((prev) => (prev > 0 ? prev - 1 : steps.length - 1));
  };

  const handleNext = () => {
    setActiveStepIdx((prev) => (prev < steps.length - 1 ? prev + 1 : 0));
  };

  return (
    <section
      id="our-process"
      style={{
        backgroundColor: 'var(--color-bg-alt)',
        paddingTop: '6rem',
        paddingBottom: '6rem',
        position: 'relative',
        overflow: 'hidden',
        width: '100%'
      }}
    >
      <FloatingParticle count={10} color="var(--color-sky)" maxSize={35} minSize={10} />

      <div
        style={{
          maxWidth: '100%',
          width: '100%',
          paddingLeft: '4%',
          paddingRight: '4%',
          position: 'relative',
          zIndex: 2
        }}
      >
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '0.8rem'
            }}
          >
            <span
              style={{
                color: 'var(--color-primary)',
                fontSize: '0.85rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                backgroundColor: 'var(--color-bg-soft)',
                padding: '0.4rem 1rem',
                borderRadius: '9999px',
                border: '1px solid var(--color-sky)'
              }}
            >
              PRECISION WORKFLOW
            </span>

            {/* AUTO ROTATION TOGGLE BADGE */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              style={{
                backgroundColor: isAutoPlaying ? 'var(--color-cyan)' : 'var(--color-card)',
                color: 'var(--color-primary)',
                border: '1px solid var(--color-sky)',
                padding: '0.35rem 0.85rem',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: isAutoPlaying ? '#10B981' : '#94A3B8',
                  boxShadow: isAutoPlaying ? '0 0 8px #10B981' : 'none'
                }}
              />
              Auto-Cycle: {isAutoPlaying ? 'ACTIVE (4s)' : 'PAUSED'}
            </motion.button>
          </div>

          <h2
            style={{
              color: 'var(--color-heading)',
              fontSize: 'clamp(2rem, 3.5vw, 3rem)',
              fontWeight: 800,
              marginTop: '0.4rem',
              marginBottom: '0.5rem'
            }}
          >
            How We Deliver Pure Comfort
          </h2>
          <p style={{ color: 'var(--color-body)', fontSize: '1.05rem', maxWidth: '650px', margin: '0 auto' }}>
            Phases automatically cycle every 4 seconds. Click any node or button to inspect a specific stage.
          </p>
        </div>

        {/* TOP INTERACTIVE PIPELINE TRACK */}
        <div
          style={{
            position: 'relative',
            marginBottom: '3rem',
            paddingTop: '1rem',
            paddingBottom: '1rem'
          }}
        >
          {/* Background Track Line */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '5%',
              right: '5%',
              height: '4px',
              backgroundColor: 'var(--color-sky)',
              transform: 'translateY(-50%)',
              borderRadius: '9999px',
              zIndex: 1
            }}
          >
            <motion.div
              animate={{ width: `${(activeStepIdx / (steps.length - 1)) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #0757D5 0%, #1685F8 100%)',
                borderRadius: '9999px'
              }}
            />
          </div>

          {/* 5 Levitating Pipeline Node Capsules */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'relative',
              zIndex: 2
            }}
          >
            {steps.map((step, idx) => {
              const isActive = idx === activeStepIdx;
              const isPassed = idx < activeStepIdx;

              return (
                <motion.button
                  key={step.num}
                  animate={{ y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
                  transition={{ duration: 3.5 + idx * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveStepIdx(idx)}
                  style={{
                    backgroundColor: isActive
                      ? 'var(--color-primary)'
                      : isPassed
                      ? 'var(--color-cyan)'
                      : 'var(--color-card)',
                    color: isActive ? '#FFFFFF' : isPassed ? 'var(--color-primary)' : 'var(--color-heading)',
                    border: isActive
                      ? '3px solid #FFFFFF'
                      : isPassed
                      ? '2px solid var(--color-primary)'
                      : '2px solid var(--color-sky)',
                    borderRadius: '9999px',
                    padding: '0.6rem 1.25rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    boxShadow: isActive
                      ? '0 12px 25px rgba(7, 87, 213, 0.35)'
                      : '0 4px 15px rgba(5, 5, 75, 0.05)',
                    transition: 'all 0.3s ease'
                  }}
                  className="pipeline-node-btn"
                >
                  <span
                    style={{
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: isActive ? 'rgba(255, 255, 255, 0.25)' : 'var(--color-bg-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {step.num}
                  </span>
                  <span className="pipeline-node-text" style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                    {step.shortTitle}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* MAIN INTERACTIVE STAGE INSPECTOR CARD */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep.num}
            initial={{ opacity: 0, y: 25, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -25, scale: 0.98 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{
              backgroundColor: 'var(--color-card)',
              borderRadius: '28px',
              padding: '3rem',
              boxShadow: '0 25px 60px rgba(7, 87, 213, 0.1)',
              border: '2px solid var(--color-sky)',
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(12, 1fr)',
              gap: '3rem',
              alignItems: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {/* LEFT 5 COLS — Visual Floating Stage */}
            <div
              style={{
                gridColumn: 'span 12 / span 12',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                position: 'relative'
              }}
              className="stage-left-visual"
            >
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: '220px',
                  height: '220px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-bg-soft)',
                  border: '4px dashed var(--color-sky)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 20px 45px rgba(7, 87, 213, 0.15)',
                  position: 'relative'
                }}
              >
                <div
                  style={{
                    width: '160px',
                    height: '160px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 12px 30px rgba(7, 87, 213, 0.35)'
                  }}
                >
                  <StepIcon size={64} />
                </div>

                {/* Step Pill Badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-10px',
                    right: '-10px',
                    backgroundColor: 'var(--color-heading)',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    padding: '0.4rem 0.9rem',
                    borderRadius: '9999px',
                    boxShadow: '0 6px 16px rgba(5, 5, 75, 0.25)'
                  }}
                >
                  Phase {activeStep.num} of 05
                </div>
              </motion.div>

              <div
                style={{
                  marginTop: '1.75rem',
                  display: 'flex',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                  justifyContent: 'center'
                }}
              >
                <span
                  style={{
                    backgroundColor: 'var(--color-cyan)',
                    color: 'var(--color-primary)',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 800
                  }}
                >
                  ⏱ Est. {activeStep.durationEst}
                </span>

                <span
                  style={{
                    backgroundColor: 'var(--color-bg-secondary)',
                    color: 'var(--color-heading)',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    border: '1px solid var(--color-sky)'
                  }}
                >
                  🎯 {activeStep.metric}
                </span>
              </div>
            </div>

            {/* RIGHT 7 COLS — Detail & Deliverables Inspection */}
            <div
              style={{
                gridColumn: 'span 12 / span 12',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem'
              }}
              className="stage-right-content"
            >
              <div>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    color: 'var(--color-accent)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    backgroundColor: 'var(--color-cyan)',
                    padding: '0.3rem 0.8rem',
                    borderRadius: '6px',
                    display: 'inline-block',
                    marginBottom: '0.75rem'
                  }}
                >
                  {activeStep.badge}
                </span>

                <h3
                  style={{
                    color: 'var(--color-heading)',
                    fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)',
                    fontWeight: 800,
                    margin: 0,
                    lineHeight: 1.2
                  }}
                >
                  {activeStep.title}
                </h3>
              </div>

              <p
                style={{
                  color: 'var(--color-body)',
                  fontSize: '1.05rem',
                  lineHeight: 1.7,
                  margin: 0
                }}
              >
                {activeStep.desc}
              </p>

              {/* Key Deliverables Checklist */}
              <div>
                <div
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    color: 'var(--color-heading)',
                    letterSpacing: '0.05em',
                    marginBottom: '0.75rem',
                    textTransform: 'uppercase'
                  }}
                >
                  Phase Deliverables & Standards:
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.75rem'
                  }}
                >
                  {activeStep.deliverables.map((item) => (
                    <div
                      key={item}
                      style={{
                        backgroundColor: 'var(--color-bg-soft)',
                        border: '1px solid var(--color-sky)',
                        borderRadius: '10px',
                        padding: '0.5rem 0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.875rem',
                        fontWeight: 700,
                        color: 'var(--color-heading)'
                      }}
                    >
                      <Sparkles size={14} color="var(--color-primary)" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Phase Navigation Control Buttons */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '1.5rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid var(--color-bg-secondary)'
                }}
              >
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handlePrev}
                  style={{
                    backgroundColor: 'var(--color-bg-secondary)',
                    color: 'var(--color-heading)',
                    border: '1px solid var(--color-sky)',
                    padding: '0.7rem 1.4rem',
                    borderRadius: '10px',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  ← Previous Phase
                </motion.button>

                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-muted)' }}>
                  {activeStepIdx + 1} / 5
                </div>

                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleNext}
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '0.7rem 1.5rem',
                    borderRadius: '10px',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 8px 20px rgba(7, 87, 213, 0.3)'
                  }}
                >
                  Next Phase →
                </motion.button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .stage-left-visual { grid-column: span 5 / span 5 !important; }
          .stage-right-content { grid-column: span 7 / span 7 !important; }
        }
        @media (max-width: 768px) {
          .pipeline-node-text { display: none !important; }
          .pipeline-node-btn { padding: 0.5rem 0.75rem !important; }
        }
      `}</style>
    </section>
  );
}

/* ==========================================================================
   SECTION 6 — Certifications & Quality Standards
   ========================================================================== */
function Certifications() {
  const certs = [
    { title: 'ISO 9001 Quality', subtitle: 'Certified Excellence' },
    { title: 'Energy Star Platinum', subtitle: 'Max Efficiency' },
    { title: 'EPA Section 608', subtitle: 'Universal Tech' },
    { title: 'AHRI Certified', subtitle: 'Performance Tested' },
    { title: 'Green Building Partner', subtitle: 'Zero Emission' }
  ];

  return (
    <section
      style={{
        backgroundColor: 'var(--color-bg-soft)',
        paddingTop: '6rem',
        paddingBottom: '6rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          paddingLeft: '1.5rem',
          paddingRight: '1.5rem',
          position: 'relative',
          zIndex: 2
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <span
            style={{
              color: 'var(--color-primary)',
              fontSize: '0.85rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              backgroundColor: 'rgba(255,255,255,0.8)',
              padding: '0.4rem 1rem',
              borderRadius: '9999px',
              border: '1px solid var(--color-sky)'
            }}
          >
            VERIFIED INDUSTRY LEADERSHIP
          </span>
          <h2
            style={{
              color: 'var(--color-heading)',
              fontSize: 'clamp(2rem, 3.5vw, 3rem)',
              fontWeight: 800,
              marginTop: '0.8rem',
              marginBottom: 0
            }}
          >
            Certifications & Global Standards
          </h2>
        </div>

        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '520px',
            height: '520px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          className="orbit-desktop-wrapper"
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: '420px',
              height: '420px',
              borderRadius: '50%',
              border: '2px dashed var(--color-accent)',
              opacity: 0.4
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 10,
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 20px 40px rgba(7, 87, 213, 0.4)',
              border: '6px solid #FFFFFF'
            }}
            className="pulse-glow"
          >
            <Shield size={44} />
            <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.05em', marginTop: '0.2rem' }}>
              VERIFIED
            </span>
          </div>

          <div
            className="orbit-container"
            style={{
              position: 'absolute',
              width: '420px',
              height: '420px',
              borderRadius: '50%'
            }}
          >
            {certs.map((cert, i) => {
              const angle = (i * 360) / certs.length;
              const radius = 210;
              const rad = (angle * Math.PI) / 180;
              const x = radius * Math.cos(rad);
              const y = radius * Math.sin(rad);

              return (
                <div
                  key={cert.title}
                  style={{
                    position: 'absolute',
                    top: `calc(50% + ${y}px - 35px)`,
                    left: `calc(50% + ${x}px - 90px)`,
                    width: '180px',
                    height: '70px'
                  }}
                >
                  <div
                    className="orbit-badge-counter"
                    style={{
                      backgroundColor: 'var(--color-card)',
                      borderRadius: '16px',
                      padding: '0.75rem 1rem',
                      boxShadow: '0 10px 25px rgba(5, 5, 75, 0.1)',
                      border: '1.5px solid var(--color-sky)',
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--color-heading)' }}>
                      {cert.title}
                    </div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--color-accent)', fontWeight: 600 }}>
                      {cert.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: 'none',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginTop: '2rem'
          }}
          className="orbit-mobile-fallback"
        >
          {certs.map((c) => (
            <div
              key={c.title}
              style={{
                backgroundColor: 'var(--color-card)',
                padding: '1rem',
                borderRadius: '14px',
                textAlign: 'center',
                border: '1px solid var(--color-sky)'
              }}
            >
              <div style={{ fontWeight: 800, color: 'var(--color-heading)' }}>{c.title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>{c.subtitle}</div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .orbit-desktop-wrapper { display: none !important; }
          .orbit-mobile-fallback { display: grid !important; }
        }
      `}</style>
    </section>
  );
}

/* ==========================================================================
   SECTION 7 — Customer Trust / Testimonials + CTA
   ========================================================================== */
function TrustTestimonials() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    {
      id: 1,
      name: 'Marcus Vance',
      location: 'Residential Homeowner',
      rating: 5,
      comment:
        'The anti-gravity airflow technology transformed our top-floor master suite. It is whisper quiet, incredibly cold, and our energy consumption dropped by 30% immediately.',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    {
      id: 2,
      name: 'Sarah Jenkins',
      location: 'Commercial Tech Hub',
      rating: 5,
      comment:
        'Outstanding installation precision. Their engineers mapped our thermal zones seamlessly. Zero disruptions and pure cool air all summer long.',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    }
  ];

  const handleNext = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const activeTest = testimonials[currentTestimonial];

  return (
    <section
      style={{
        backgroundColor: 'var(--color-bg-alt)',
        paddingTop: '6rem',
        paddingBottom: 0,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          paddingLeft: '1.5rem',
          paddingRight: '1.5rem',
          marginBottom: '6rem'
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: '3rem',
            alignItems: 'center'
          }}
        >
          <div
            style={{
              gridColumn: 'span 12 / span 12',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem'
            }}
            className="trust-stat-block"
          >
            <span
              style={{
                color: 'var(--color-primary)',
                fontSize: '0.85rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                backgroundColor: 'var(--color-bg-soft)',
                padding: '0.4rem 1rem',
                borderRadius: '9999px',
                width: 'fit-content',
                border: '1px solid var(--color-sky)'
              }}
            >
              PROVEN PERFORMANCE
            </span>
            <h2
              style={{
                color: 'var(--color-heading)',
                fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
                fontWeight: 800,
                lineHeight: 1.15,
                margin: 0
              }}
            >
              Thousands of Happy Homes Cooled
            </h2>
            <p
              style={{
                color: 'var(--color-body)',
                fontSize: '1.1rem',
                lineHeight: 1.7,
                margin: 0
              }}
            >
              Over 15,000+ custom AC installations completed with a 99.8% customer satisfaction rating across commercial and residential spaces.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1.5rem',
                paddingTop: '1rem'
              }}
            >
              <div>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-primary)' }}>15,000+</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-muted)', fontWeight: 600 }}>AC Units Installed</div>
              </div>
              <div>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-primary)' }}>99.8%</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-muted)', fontWeight: 600 }}>Satisfaction Rate</div>
              </div>
              <div>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-primary)' }}>24/7</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-muted)', fontWeight: 600 }}>Rapid Support</div>
              </div>
            </div>
          </div>

          <div
            style={{
              gridColumn: 'span 12 / span 12',
              position: 'relative'
            }}
            className="testimonial-slider-block"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                style={{
                  backgroundColor: 'var(--color-card)',
                  borderRadius: '24px',
                  padding: '3rem',
                  boxShadow: '0 25px 50px rgba(5, 5, 75, 0.08)',
                  border: '1.5px solid var(--color-sky)',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', gap: '0.25rem', color: '#FFB800', marginBottom: '1.25rem' }}>
                  {Array.from({ length: activeTest.rating }).map((_, i) => (
                    <Star key={i} size={20} fill="#FFB800" stroke="none" />
                  ))}
                </div>

                <p
                  style={{
                    color: 'var(--color-heading-alt)',
                    fontSize: '1.15rem',
                    lineHeight: 1.7,
                    fontWeight: 500,
                    fontStyle: 'italic',
                    marginBottom: '2rem'
                  }}
                >
                  "{activeTest.comment}"
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img
                      src={activeTest.photo}
                      alt={activeTest.name}
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid var(--color-primary)'
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 800, color: 'var(--color-heading)', fontSize: '1.05rem' }}>
                        {activeTest.name}
                      </div>
                      <div style={{ color: 'var(--color-muted)', fontSize: '0.875rem' }}>
                        {activeTest.location}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={handlePrev}
                      style={{
                        backgroundColor: 'var(--color-bg-secondary)',
                        border: 'none',
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'var(--color-heading)'
                      }}
                      aria-label="Previous Testimonial"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={handleNext}
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        border: 'none',
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: '#FFFFFF'
                      }}
                      aria-label="Next Testimonial"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: 'var(--color-primary)',
          color: '#FFFFFF',
          paddingTop: '4.5rem',
          paddingBottom: '4.5rem',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <FloatingParticle count={10} color="rgba(255, 255, 255, 0.25)" maxSize={25} minSize={8} />

        <div
          style={{
            maxWidth: '1140px',
            margin: '0 auto',
            paddingLeft: '1.5rem',
            paddingRight: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '1.75rem',
            position: 'relative',
            zIndex: 2
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--color-alert)',
              color: '#FFFFFF',
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              padding: '0.35rem 0.9rem',
              borderRadius: '9999px',
              textTransform: 'uppercase'
            }}
          >
            LIMITED SLOTS AVAILABLE THIS WEEK
          </div>

          <h2
            style={{
              fontSize: 'clamp(2.2rem, 4.5vw, 3.5rem)',
              fontWeight: 800,
              lineHeight: 1.15,
              margin: 0
            }}
          >
            Ready for Weightless Air Comfort?
          </h2>

          <p
            style={{
              fontSize: '1.15rem',
              maxWidth: '620px',
              opacity: 0.9,
              lineHeight: 1.6,
              margin: 0
            }}
          >
            Schedule your professional AC consultation today and experience whisper-quiet cooling engineered for perfection.
          </p>

          <motion.a
            href="/book-service"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            whileHover={{ scale: 1.06, backgroundColor: '#FFFFFF', color: 'var(--color-primary-hover)' }}
            whileTap={{ scale: 0.96 }}
            style={{
              backgroundColor: '#FFFFFF',
              color: 'var(--color-primary)',
              padding: '1.1rem 2.5rem',
              borderRadius: '14px',
              fontWeight: 800,
              fontSize: '1.1rem',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              boxShadow: '0 15px 35px rgba(5, 5, 75, 0.25)',
              marginTop: '0.5rem'
            }}
          >
            <PhoneCall size={20} />
            Book Immediate Inspection
          </motion.a>
        </div>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .trust-stat-block { grid-column: span 6 / span 6 !important; }
          .testimonial-slider-block { grid-column: span 6 / span 6 !important; }
        }
      `}</style>
    </section>
  );
}

/* ==========================================================================
   PARENT MAIN COMPONENT: About
   Renders 7 section components with unified CSS theme variables.
   ========================================================================== */
export default function About() {
  return (
    <div className="about-page-root">
      <style>{themeStyles}</style>

      {/* SECTION 1 — Hero Introduction */}
      <Hero />

      {/* SECTION 2 — Follow Our Journey (Interactive Cooling Journey Timeline) */}
      <FollowOurJourney />

      {/* SECTION 3 — Why Choose Us / Core Values */}
      <CoreValues />

      {/* SECTION 4 — Our Process / How We Work (Full Width Precision Workflow) */}
      <OurProcess />

      {/* SECTION 5 — Certifications & Quality Standards */}
      <Certifications />

      {/* SECTION 6 — Customer Trust / Testimonials + CTA */}
      <TrustTestimonials />
    </div>
  );
}
