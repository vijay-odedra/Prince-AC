import React, { useState } from 'react';
import './Services.css';

export default function Services() {
    const [activeIndex, setActiveIndex] = useState(0);

    const services = [
        {
            title: 'Full-Stack Web Engineering',
            description: 'Custom React & Vite applications powered by modern backend architectures.',
            tag: 'CORE'
        },
        {
            title: 'UI/UX & Glassmorphism Systems',
            description: 'Bespoke design systems, micro-interactions, and futuristic UI interfaces.',
            tag: 'DESIGN'
        },
        {
            title: 'Automation & Workflow Engines',
            description: 'Automated data pipelines, headless browser integration, and intelligent APIs.',
            tag: 'AUTO'
        },
        {
            title: 'SEO & Performance Optimization',
            description: 'Lighthouse 100 benchmark optimization, semantic HTML, and rapid load times.',
            tag: 'SPEED'
        }
    ];

    return (
        <section className="services-section" id="services">
            <div className="services-header">
                <span className="services-tag">SOLUTIONS</span>
                <h2>AUTOMATE MORE.</h2>
            </div>

            <div className="services-list">
                {services.map((item, idx) => (
                    <div
                        key={idx}
                        className={`service-item ${activeIndex === idx ? 'active' : ''}`}
                        onClick={() => setActiveIndex(idx)}
                    >
                        <div className="service-info">
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </div>
                        <span className="service-badge">{item.tag}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
