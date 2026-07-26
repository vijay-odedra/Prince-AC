import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './BookServicePage.css';
import './Auth.css';

export default function BookServicePage() {
    const { user } = useAuth();
    const [selectedService, setSelectedService] = useState('AC Repair');
    const [date, setDate] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [booked, setBooked] = useState(false);

    const servicesList = [
        '🔧 AC Repair',
        '❄️ AC Installation',
        '🧹 Maintenance Service',
        '🌬️ Duct Cleaning'
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        setBooked(true);
        setTimeout(() => setBooked(false), 5000);
    };

    return (
        <div className="book-service-container">
            <div className="book-service-card">
                <div className="book-service-header">
                    <span className="auth-badge">EXPRESS BOOKING</span>
                    <h1>BOOK AC SERVICE</h1>
                    <p>Select your service and preferred schedule</p>
                </div>

                {booked && (
                    <div className="success-banner">
                        ✓ Booking Confirmed! Our expert technician will call you shortly.
                    </div>
                )}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: 'var(--main-heading)' }}>
                        SELECT SERVICE TYPE
                    </label>
                    <div className="service-type-grid">
                        {servicesList.map((item) => (
                            <div
                                key={item}
                                className={`service-type-btn ${selectedService === item ? 'active' : ''}`}
                                onClick={() => setSelectedService(item)}
                            >
                                {item}
                            </div>
                        ))}
                    </div>

                    <div className="input-group">
                        <label>PREFERRED DATE</label>
                        <input
                            type="date"
                            className="auth-input"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>PHONE NUMBER</label>
                        <input
                            type="tel"
                            className="auth-input"
                            placeholder="+91 98765 43210"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>SERVICE ADDRESS</label>
                        <textarea
                            className="auth-input"
                            placeholder="Enter full address in Rajkot / India..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
                            style={{ minHeight: '80px' }}
                        ></textarea>
                    </div>

                    <button type="submit" className="btn-book-submit">
                        Confirm Service Booking ↗
                    </button>
                </form>
            </div>
        </div>
    );
}
