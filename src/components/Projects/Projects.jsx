import React from 'react';
import './Projects.css';

export default function Projects() {
    const projectList = [
        {
            title: 'Veronic Glass UI Suite',
            category: 'WEB APP & UI FRAMEWORK',
            description: 'Ultra-responsive web interface featuring dynamic translucency and smooth scroll triggers.'
        },
        {
            title: 'Aura Analytics Engine',
            category: 'DATA VISUALIZATION',
            description: 'Real-time dashboard reporting platform built with glassmorphic cards and interactive charts.'
        },
        {
            title: 'Kinetix Motion Studio',
            category: 'ANIMATION & 3D',
            description: 'Interactive product landing pages engineered with fluid CSS animations and micro-interactions.'
        }
    ];

    return (
        <section className="projects-section" id="projects">
            <div className="projects-header">
                <span className="projects-tag">SHOWCASE / 2026</span>
                <h2>PROJECTS.</h2>
            </div>

            <div className="projects-grid">
                {projectList.map((item, idx) => (
                    <div key={idx} className="project-card">
                        <div className="project-preview">
                            <div className="project-preview-mockup">
                                <div className="mockup-line short"></div>
                                <div className="mockup-line medium"></div>
                                <div className="mockup-line"></div>
                            </div>
                        </div>
                        <div className="project-content">
                            <span className="project-cat">{item.category}</span>
                            <h3 className="project-title">{item.title}</h3>
                            <p className="project-desc">{item.description}</p>
                            <a href="#contact" className="project-link">
                                View Case Study <span>↗</span>
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
