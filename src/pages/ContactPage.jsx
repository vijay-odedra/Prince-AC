import React from 'react';
import Contact from '../components/Contact/Contact';
import './Pages.css';

export default function ContactPage() {
    return (
        <div className="page-container">
            <div className="page-header">
                <span className="page-badge">GET IN TOUCH</span>
                <h1>START A CONVERSATION</h1>
                <p>
                    Have a project in mind, need custom engineering, or want to collaborate? We would love to talk with you.
                </p>
            </div>

            <div style={{ width: '100%' }}>
                <Contact />
            </div>
        </div>
    );
}
