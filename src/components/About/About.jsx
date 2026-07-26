import React from 'react';
import './About.css';

export default function About() {
    const cards = [
        {
            num: '01',
            title: 'Glassmorphic Design',
            desc: 'Multi-layered backdrop blur filters, frosted translucency, and elegant light highlights.'
        },
        {
            num: '02',
            title: 'Intuitive Navigation',
            desc: 'Auto-hiding smart navbar with full keyboard navigation and smooth down-arrow reveal buttons.'
        },
        {
            num: '03',
            title: 'High Performance',
            desc: 'Optimized rendering using modern React standards with GPU-accelerated CSS keyframe transitions.'
        }
    ];

    return (
        <section className="about-section" id="about">
            <div className="about-header">
                <span className="about-tag">PHILOSOPHY</span>
                <h2>BUILD BETTER.</h2>
            </div>

            <div className="about-grid">
                {cards.map((card, idx) => (
                    <div key={idx} className="about-card">
                        <span className="about-card-number">{card.num}</span>
                        <h3>{card.title}</h3>
                        <p>{card.desc}</p>
                    </div>
                ))}
            </div>

            <div className="stats-row">
                <div className="stat-item">
                    <h4>99.9%</h4>
                    <p>Uptime & Speed</p>
                </div>
                <div className="stat-item">
                    <h4>120+</h4>
                    <p>Projects Crafted</p>
                </div>
                <div className="stat-item">
                    <h4>60FPS</h4>
                    <p>Fluid Animation</p>
                </div>
            </div>
        </section>
    );
}
