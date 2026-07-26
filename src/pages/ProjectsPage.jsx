import React, { useState } from 'react';
import Projects from '../components/Projects/Projects';
import './Pages.css';

export default function ProjectsPage() {
    const [filter, setFilter] = useState('All');

    const categories = ['All', 'Web Apps', 'UI/UX Design', 'Automation'];

    return (
        <div className="page-container">
            <div className="page-header">
                <span className="page-badge">PORTFOLIO & CASES</span>
                <h1>CURATED PROJECTS</h1>
                <p>
                    Explore our flagship web applications, interactive dashboards, and design systems crafted for visionary brands.
                </p>
            </div>

            <div className="filter-tabs">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        className={`tab-btn ${filter === cat ? 'active' : ''}`}
                        onClick={() => setFilter(cat)}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div style={{ width: '100%' }}>
                <Projects />
            </div>
        </div>
    );
}
