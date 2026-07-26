import React from 'react';
import Services from '../components/Services/Services';
import './Pages.css';

export default function ServicesPage() {
    return (
        <div className="page-container">
            <div className="page-header">
                <span className="page-badge">OUR EXPERTISE</span>
                <h1>MODERN SERVICES & SOLUTIONS</h1>
                <p>
                    Transforming ideas into high-end web platforms with reactive architectures, glass UI components, and end-to-end automation.
                </p>
            </div>

            <div className="glass-box">
                <h2>HOW WE HELP YOU SUCCEED</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginTop: '24px' }}>
                    <div>
                        <h4 style={{ fontWeight: '800', marginBottom: '8px' }}>⚡ Frontend Excellence</h4>
                        <p style={{ fontSize: '14px', color: 'rgba(17,17,17,0.7)' }}>React, Vite, CSS Glassmorphism, Responsive UI.</p>
                    </div>
                    <div>
                        <h4 style={{ fontWeight: '800', marginBottom: '8px' }}>⚙️ Automation Systems</h4>
                        <p style={{ fontSize: '14px', color: 'rgba(17,17,17,0.7)' }}>Scripting, API integrations, Headless workflows.</p>
                    </div>
                    <div>
                        <h4 style={{ fontWeight: '800', marginBottom: '8px' }}>🎨 UI/UX System Design</h4>
                        <p style={{ fontSize: '14px', color: 'rgba(17,17,17,0.7)' }}>Design tokens, typography, micro-interactions.</p>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '20px', width: '100%' }}>
                <Services />
            </div>
        </div>
    );
}
