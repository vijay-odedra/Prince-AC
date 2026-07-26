import React from 'react';
import About from '../components/About/About';
import './Pages.css';

export default function AboutPage() {
    return (
        <div className="page-container">
            <div className="page-header">
                <span className="page-badge">ABOUT VERONIC</span>
                <h1>ENGINEERING DIGITAL ELEGANCE</h1>
                <p>
                    We build state-of-the-art web applications designed with smooth glassmorphism, responsive navigation systems, and ultra-fast performance.
                </p>
            </div>

            <div className="glass-box">
                <h2>OUR MISSION</h2>
                <p style={{ marginTop: '12px', fontSize: '16px', lineHeight: '1.7', color: 'rgba(17,17,17,0.75)' }}>
                    Founded in Rajkot, India, Veronic combines cutting-edge web technologies with refined aesthetics. Our core focus is delivering unforgettable user experiences that blend tactile UI depth, fluid micro-animations, and clean modular code architecture.
                </p>
            </div>

            <div className="values-grid">
                <div className="value-card">
                    <h3>01. Precision Design</h3>
                    <p>Every pixel, blur radius, and shadow color is crafted with meticulous attention to detail.</p>
                </div>
                <div className="value-card">
                    <h3>02. Seamless Speed</h3>
                    <p>Sub-millisecond frame budgets ensuring 60FPS fluid animations across all device screens.</p>
                </div>
                <div className="value-card">
                    <h3>03. Scalable Tech</h3>
                    <p>Modern React 19 architecture built with modular component architecture and Vite performance.</p>
                </div>
            </div>

            <div style={{ marginTop: '40px', width: '100%' }}>
                <About />
            </div>
        </div>
    );
}
