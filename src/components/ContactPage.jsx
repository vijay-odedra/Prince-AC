import React, { useState } from 'react';
import api from '../services/api';
import { Phone, Mail, MapPin, Clock, Send, ShieldCheck, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import './ContactPage.css';

export default function ContactPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [subject, setSubject] = useState('💬 general inquiry');
    const [message, setMessage] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const subjectOptions = [
        '💬 general inquiry',
        '🔧 ac repair request',
        '🏢 commercial hvac',
        '📜 amc maintenance'
    ];

    const topicMap = {
        '💬 general inquiry': 'general_inquiry',
        '🔧 ac repair request': 'ac_repair_request',
        '🏢 commercial hvac': 'commercial_hvac',
        '📜 amc maintenance': 'amc_maintenance'
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
            setError('Please fill in all required fields (*).');
            return;
        }

        setSubmitting(true);
        try {
            const res = await api.post('/contact/create', {
                full_name: name,
                email_address: email,
                phone_number: phone,
                inquiry_topic: topicMap[subject] || 'general_inquiry',
                message_requirements: message
            });

            if (res.success) {
                setSubmitted(true);
            } else {
                setError(res.message || 'Failed to submit contact message. Please try again.');
            }
        } catch (err) {
            console.error('Contact submit error:', err);
            setError('Error submitting message to server.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="contact-page-root">
            {/* HERO SECTION */}
            <div className="contact-hero">
                <span className="contact-badge">get in touch</span>
                <h1>contact prince ac</h1>
                <p>have a question or need emergency hvac service? reach out directly to harshad patel or visit our main office in rajkot.</p>
            </div>

            <div className="contact-container">
                {/* 2-COLUMN MAIN CONTENT */}
                <div className="contact-main-grid">
                    
                    {/* LEFT SIDE: COMPANY INFO & DISPATCH DETAILS */}
                    <div className="contact-left-info">
                        <div className="info-header-block">
                            <h2>company headquarters & hotline</h2>
                            <p>reach out to our engineering desk or visit our main office in rajkot, gujarat.</p>
                        </div>

                        {/* COMPANY INFO CARDS */}
                        <div className="info-cards-list">
                            <div className="info-card-item">
                                <div className="c-icon"><Phone size={20} color="#0757D5" /></div>
                                <div>
                                    <h3>24/7 hotline & contact person</h3>
                                    <p>harshad patel (emergency dispatch desk)</p>
                                    <a href="tel:+918347446858" className="c-link">+91 83474 46858</a>
                                </div>
                            </div>

                            <div className="info-card-item">
                                <div className="c-icon"><Mail size={20} color="#0757D5" /></div>
                                <div>
                                    <h3>support email</h3>
                                    <p>send project specifications or service inquiries.</p>
                                    <a href="mailto:Princeac2017@gmail.com" className="c-link">Princeac2017@gmail.com</a>
                                </div>
                            </div>

                            <div
                                className="info-card-item clickable-address-card"
                                onClick={() => window.open("https://www.google.com/maps/search/?api=1&query=207-LOTUS+EMPIRE+Kidwai+Nagar+Society+Raiya+Road+Nr+Salus+Hospital+Rajkot+360007", "_blank", "noopener,noreferrer")}
                            >
                                <div className="c-icon"><MapPin size={20} color="#0757D5" /></div>
                                <div>
                                    <h3>main office address</h3>
                                    <p>207-LOTUS EMPIRE Kidwai Nagar Society, Raiya Road, Nr. Salus Hospital, Rajkot - 360007</p>
                                    <span
                                        className="c-sub"
                                        style={{ display: 'inline-block', marginTop: '4px', color: '#0757D5', textDecoration: 'underline' }}
                                    >
                                        open in google maps &rarr;
                                    </span>
                                </div>
                            </div>

                            <div className="info-card-item">
                                <div className="c-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E1306C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                                    </svg>
                                </div>
                                <div>
                                    <h3>official instagram</h3>
                                    <p>follow our latest ac installations & updates</p>
                                    <a
                                        href="https://www.instagram.com/princeac74?igsh=MWk4NjQ0ejl6OGdheQ=="
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="c-link"
                                    >
                                        @princeac74
                                    </a>
                                </div>
                            </div>

                            <div className="info-card-item">
                                <div className="c-icon"><Clock size={20} color="#0757D5" /></div>
                                <div>
                                    <h3>operating hours</h3>
                                    <p>monday - sunday: 24/7 active emergency dispatch</p>
                                    <span className="c-sub"><Zap size={12} /> instant van response</span>
                                </div>
                            </div>
                        </div>

                        {/* RAPID DISPATCH BOX */}
                        <div className="left-dispatch-banner">
                            <span className="dispatch-badge"><Zap size={13} /> 24/7 rapid emergency dispatch</span>
                            <h3>need urgent ac repair today?</h3>
                            <p>our service vans carry digital pressure gauges, genuine OEM spare parts, and instant freon gas charging units.</p>
                            <a href="tel:+918347446858" className="btn-call-dispatch">
                                <Phone size={15} /> call harshad patel (+91 83474 46858)
                            </a>
                        </div>

                        {/* CERTIFIED GUARANTEE BOX */}
                        <div className="left-cert-box">
                            <ShieldCheck size={26} color="#0757D5" />
                            <div>
                                <h4>iso 9001 quality guarantee</h4>
                                <p>all repairs include 100% workmanship warranty and genuine manufacturer parts.</p>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDE: CONTACT FORM */}
                    <div className="contact-right-form">
                        <div className="contact-form-card">
                            <h2>send us a message</h2>
                            <p>fill out the form below and an hvac engineer will contact you within 15 minutes.</p>

                            {error && (
                                <div className="auth-error-banner mb-4">
                                    <AlertCircle size={16} /> {error}
                                </div>
                            )}

                            {submitted ? (
                                <div className="contact-success-box">
                                    <CheckCircle2 size={48} color="#10B981" />
                                    <h3>message sent successfully! 🚀</h3>
                                    <p>thank you, <strong>{name}</strong>! our engineering representative will respond to your inquiry at <strong>{email}</strong> shortly.</p>
                                    <button className="btn-contact-submit" onClick={() => { setSubmitted(false); setName(''); setEmail(''); setPhone(''); setMessage(''); }}>
                                        send another message
                                    </button>
                                </div>
                            ) : (
                                <form className="contact-form" onSubmit={handleSubmit}>
                                    
                                    {/* FULL NAME & EMAIL ADDRESS */}
                                    <div className="form-row-2">
                                        <div className="input-group">
                                            <label className="c-label">full name *</label>
                                            <input
                                                type="text"
                                                className="c-input"
                                                placeholder="enter your full name"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="c-label">email address *</label>
                                            <input
                                                type="email"
                                                className="c-input"
                                                placeholder="enter your email address"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* PHONE NUMBER */}
                                    <div className="input-group">
                                        <label className="c-label">phone number *</label>
                                        <input
                                            type="tel"
                                            className="c-input"
                                            placeholder="+91 98765 43210"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* INTERACTIVE SUBJECT PILLS */}
                                    <div className="input-group">
                                        <label className="c-label">select inquiry topic *</label>
                                        <div className="subject-pills-wrap">
                                            {subjectOptions.map((opt) => (
                                                <button
                                                    type="button"
                                                    key={opt}
                                                    className={`subject-pill ${subject === opt ? 'active' : ''}`}
                                                    onClick={() => setSubject(opt)}
                                                >
                                                    {opt}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* MESSAGE TEXTAREA */}
                                    <div className="input-group">
                                        <div className="label-with-counter">
                                            <label className="c-label">your message / requirements *</label>
                                            <span className="char-counter">
                                                {message.length}/500 chars
                                            </span>
                                        </div>
                                        <textarea
                                            className="c-input c-textarea"
                                            rows={4}
                                            maxLength={500}
                                            placeholder="describe your cooling problem, address, or HVAC project requirements..."
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            required
                                        ></textarea>
                                    </div>

                                    {/* SUBMIT BUTTON */}
                                    <button type="submit" disabled={submitting} className="btn-contact-submit">
                                        <span>{submitting ? 'sending message...' : 'send message'}</span>
                                        <Send size={16} />
                                    </button>

                                </form>
                            )}
                        </div>

                        {/* MAP LOCATION */}
                        <div
                            className="after-form-map-wrapper clickable-map-container"
                            onClick={() => window.open("https://www.google.com/maps/search/?api=1&query=207-LOTUS+EMPIRE+Kidwai+Nagar+Society+Raiya+Road+Nr+Salus+Hospital+Rajkot+360007", "_blank", "noopener,noreferrer")}
                            title="Click anywhere on the map to open in Google Maps"
                        >
                            <div className="map-hover-badge">
                                <MapPin size={13} /> Open in Google Maps ↗
                            </div>
                            <iframe
                                title="Prince AC Rajkot Location Map"
                                src="https://maps.google.com/maps?q=207-LOTUS+EMPIRE+Kidwai+Nagar+Society+Raiya+Road+Nr+Salus+Hospital+Rajkot+360007&t=&z=16&ie=UTF8&iwloc=&output=embed&hl=en"
                                width="100%"
                                height="280"
                                style={{ border: 0, borderRadius: '22px', pointerEvents: 'none' }}
                                loading="lazy"
                            ></iframe>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
}
