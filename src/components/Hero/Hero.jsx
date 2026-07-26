import React from 'react';
import GridScan from '../GridScan/GridScan';
import './Hero.css';

export default function Hero() {
    return (
        <section className="hero" id="home">
            <div className="hero-gridscan-bg">
                <GridScan
                    sensitivity={0.55}
                    lineThickness={1}
                    linesColor="#0757D5"
                    scanColor="#FFFFFF"
                    scanOpacity={0.6}
                    gridScale={0.1}
                    lineStyle="solid"
                    lineJitter={0.1}
                    scanDirection="pingpong"
                    noiseIntensity={0.01}
                    scanGlow={0.6}
                    scanSoftness={2}
                    scanDuration={2}
                    scanDelay={2}
                    scanOnClick={false}
                />
            </div>

            <div className="hero-glow-bg"></div>

            <div className="hero-content">
                <div className="hero-badge">
                    <span className="badge-dot"></span>
                    NEXT-GEN GLASS UI EXPERIENCE
                </div>

                <h1>
                    DIGITAL
                    <br />
                    <span>FUTURE</span>
                </h1>

                <p className="hero-subtitle">
                    Crafting ultra-modern web applications with fluid glassmorphism, interactive navigation, and immersive digital craftsmanship.
                </p>

                <div className="hero-actions">
                    <a href="#projects" className="btn-primary">
                        Explore Works ↗
                    </a>
                    <a href="#about" className="btn-secondary">
                        Discover More
                    </a>
                </div>
            </div>

            <a href="#about" className="hero-scroll-indicator" aria-label="Scroll Down">
                <span>SCROLL</span>
                <div className="scroll-line"></div>
            </a>
        </section>
    );
}
