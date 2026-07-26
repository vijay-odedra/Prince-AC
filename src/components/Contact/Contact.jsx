import React, { useState } from 'react';
import './Contact.css';

export default function Contact() {
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 4000);
    };

    return (
        <section className="contact-section" id="contact">
            <div className="contact-header">
                <span className="contact-tag">CONNECT</span>
                <h2>LET'S TALK.</h2>
            </div>

            <div className="contact-container">
                <form className="contact-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>YOUR NAME</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="John Doe"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>EMAIL ADDRESS</label>
                            <input
                                type="email"
                                className="form-input"
                                placeholder="john@veronic.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>PROJECT DETAILS</label>
                        <textarea
                            className="form-input"
                            placeholder="Tell us about your project or vision..."
                            required
                        ></textarea>
                    </div>

                    <button type="submit" className="btn-submit">
                        {submitted ? 'Message Sent! ✓' : 'Send Message ↗'}
                    </button>
                </form>

                <div className="contact-meta">
                    <span>LOCATION: RAJKOT / INDIA</span>
                    <span>RESPONSE: WITHIN 24 HOURS</span>
                </div>
            </div>
        </section>
    );
}
