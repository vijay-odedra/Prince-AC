import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CheckCircle2, Sparkles, ShieldCheck, X, Clock, Shield, Star, Zap, AlertCircle } from 'lucide-react';
import LoginModal from './LoginModal';
import './BookServicePage.css';
import './Auth.css';

export default function BookServicePage() {
    const { user } = useAuth();
    const formRef = useRef(null);

    // Automatically trigger Login Modal on page visit if unauthenticated
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    useEffect(() => {
        if (!user) {
            setIsLoginModalOpen(true);
        }
    }, [user]);

    // Form Field States prefilled from user context if logged in
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [serviceMode, setServiceMode] = useState('standard_onsite_visit');
    const [preferredPlatform, setPreferredPlatform] = useState('morning_9_12');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [timeSlot, setTimeSlot] = useState('09:00 am - 12:00 pm');

    // Multiple Select Services Array State
    const [selectedServices, setSelectedServices] = useState(['⚙️ vrf air conditioning systems']);
    const [message, setMessage] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    // Success Popup Modal State & Booking Result
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [createdBookingResult, setCreatedBookingResult] = useState(null);

    useEffect(() => {
        if (user) {
            if (user.full_name || user.name) setFullName(user.full_name || user.name);
            if (user.email_address || user.email) setEmail(user.email_address || user.email);
            if (user.phone_number) setPhone(user.phone_number);
        }
    }, [user]);

    // Options mapping
    const platformPillOptions = [
        { label: '🌅 morning (9am - 12pm)', value: 'morning_9_12' },
        { label: '☀️ afternoon (12pm - 4pm)', value: 'afternoon_12_4' },
        { label: '🌆 evening (4pm - 8pm)', value: 'evening_4_8' }
    ];

    const servicePillOptions = [
        { label: '⚙️ vrf air conditioning systems', id: 1 },
        { label: '🌀 ductable air conditioning systems', id: 2 },
        { label: '📦 package air conditioning units', id: 3 },
        { label: '🛡️ hvac testing & commissioning', id: 4 }
    ];

    const toggleService = (serviceLabel) => {
        if (selectedServices.includes(serviceLabel)) {
            if (selectedServices.length > 1) {
                setSelectedServices(selectedServices.filter((s) => s !== serviceLabel));
            }
        } else {
            setSelectedServices([...selectedServices, serviceLabel]);
        }
    };

    const scrollToForm = () => {
        if (formRef.current) {
            formRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Submit Booking to PHP Backend & Save in MySQL Database
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');

        // Check if user is logged in
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        if (!fullName.trim() || !email.trim() || !phone.trim() || !address.trim()) {
            setSubmitError('Please complete all required fields (*).');
            return;
        }

        // Convert selected service labels to database Service IDs [1, 2, ...]
        const selectedIds = servicePillOptions
            .filter(opt => selectedServices.includes(opt.label))
            .map(opt => opt.id);

        const payload = {
            full_name: fullName,
            email_address: email,
            phone_number: phone,
            service_location_address: address,
            dispatch_mode: serviceMode,
            preferred_time_slot: preferredPlatform,
            select_date: date || new Date().toISOString().split('T')[0],
            select_time_slot: timeSlot,
            services_interested: selectedIds.length > 0 ? selectedIds : [1],
            message_requirements: message
        };

        setSubmitting(true);
        try {
            const token = localStorage.getItem('prince_ac_user_token');
            const res = await api.post('/booking/create', payload, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });

            if (res.success) {
                setCreatedBookingResult(res.data);
                setIsSuccessModalOpen(true);
            } else {
                setSubmitError(res.message || 'Booking submission failed.');
            }
        } catch (err) {
            console.error('Booking submission error:', err);
            setSubmitError('Error saving booking into server database.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCloseSuccessModal = () => {
        setIsSuccessModalOpen(false);
        // Reset form fields after successful booking
        setAddress('');
        setServiceMode('standard_onsite_visit');
        setPreferredPlatform('morning_9_12');
        setDate(new Date().toISOString().split('T')[0]);
        setTimeSlot('09:00 am - 12:00 pm');
        setSelectedServices(['⚙️ vrf air conditioning systems']);
        setMessage('');
    };

    const handleLoginSuccess = () => {
        setIsLoginModalOpen(false);
    };

    return (
        <div className="book-service-page-root">
            
            {/* HERO SECTION */}
            <section className="book-hero-section">
                <div className="hero-backdrop-glow"></div>
                <div className="hero-content-wrapper">
                    
                    <div className="hero-badge">
                        <Zap size={14} className="badge-zap-icon" />
                        <span>24/7 hvac emergency dispatch hub</span>
                    </div>

                    <h1 className="hero-main-title">
                        book ac service & inspection
                    </h1>

                    <p className="hero-description">
                        book certified hvac engineers in under 60 seconds. rapid on-site inspection, genuine oem spare parts, and guaranteed cooling performance in rajkot.
                    </p>

                    {/* HERO HIGHLIGHT CARDS */}
                    <div className="hero-highlights-grid">
                        <div className="hero-card-chip" onClick={scrollToForm}>
                            <Clock size={18} className="chip-icon" />
                            <div className="chip-text">
                                <strong>30-min rapid van dispatch</strong>
                                <span>instant technician response</span>
                            </div>
                        </div>

                        <div className="hero-card-chip" onClick={scrollToForm}>
                            <Shield size={18} className="chip-icon" />
                            <div className="chip-text">
                                <strong>90-day service warranty</strong>
                                <span>100% genuine OEM spare parts</span>
                            </div>
                        </div>

                        <div className="hero-card-chip" onClick={scrollToForm}>
                            <Star size={18} className="chip-icon" />
                            <div className="chip-text">
                                <strong>4.9/5 customer rating</strong>
                                <span>1,200+ jobs completed</span>
                            </div>
                        </div>
                    </div>

                    <button className="hero-scroll-btn" onClick={scrollToForm}>
                        <span>fill booking form below</span>
                    </button>

                </div>
            </section>

            {/* FORM CONTAINER */}
            <div className="underline-form-wrapper" ref={formRef}>

                <div className="underline-form-header">
                    <span className="auth-badge">
                        {user ? <><ShieldCheck size={14} /> welcome, {(user.full_name || user.name || 'customer').toLowerCase()}</> : 'express booking'}
                    </span>
                    <h2>express booking details</h2>
                    <p>fill out your contact details and preferred time window for instant dispatch.</p>
                </div>

                {submitError && (
                    <div className="auth-error-banner mb-4">
                        <AlertCircle size={16} /> {submitError}
                    </div>
                )}

                <form className="underline-form-layout" onSubmit={handleSubmit}>

                    {/* ROW 1: FULL NAME & EMAIL ADDRESS */}
                    <div className="u-form-row-2">
                        <div className="u-field-group">
                            <label className="u-label">full name *</label>
                            <input
                                type="text"
                                className="u-input"
                                placeholder="enter your full name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="u-field-group">
                            <label className="u-label">email address *</label>
                            <input
                                type="email"
                                className="u-input"
                                placeholder="enter your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* ROW 2: PHONE NUMBER & ADDRESS */}
                    <div className="u-form-row-2">
                        <div className="u-field-group">
                            <label className="u-label">phone number *</label>
                            <input
                                type="tel"
                                className="u-input"
                                placeholder="+91 98765 43210"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>

                        <div className="u-field-group">
                            <label className="u-label">service location address *</label>
                            <input
                                type="text"
                                className="u-input"
                                placeholder="enter your street address / location in rajkot"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* ROW 3: DISPATCH MODE */}
                    <div className="u-field-group">
                        <label className="u-label">dispatch mode *</label>
                        <div className="u-radio-group">
                            <label className={`u-radio-item ${serviceMode === 'standard_onsite_visit' ? 'active' : ''}`}>
                                <input
                                    type="radio"
                                    name="serviceMode"
                                    value="standard_onsite_visit"
                                    checked={serviceMode === 'standard_onsite_visit'}
                                    onChange={() => setServiceMode('standard_onsite_visit')}
                                />
                                <span className="radio-dot"></span>
                                <span>standard on-site visit</span>
                            </label>

                            <label className={`u-radio-item ${serviceMode === 'emergency_dispatch_24_7' ? 'active' : ''}`}>
                                <input
                                    type="radio"
                                    name="serviceMode"
                                    value="emergency_dispatch_24_7"
                                    checked={serviceMode === 'emergency_dispatch_24_7'}
                                    onChange={() => setServiceMode('emergency_dispatch_24_7')}
                                />
                                <span className="radio-dot"></span>
                                <span>⚡ 24/7 rapid emergency dispatch</span>
                            </label>
                        </div>
                    </div>

                    {/* ROW 4: PREFERRED TIME SLOT */}
                    <div className="u-field-group">
                        <label className="u-label">preferred time slot *</label>
                        <div className="u-pills-wrap">
                            {platformPillOptions.map((opt) => (
                                <button
                                    type="button"
                                    key={opt.value}
                                    className={`u-pill-btn ${preferredPlatform === opt.value ? 'active' : ''}`}
                                    onClick={() => setPreferredPlatform(opt.value)}
                                >
                                    <span>{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ROW 5: SELECT DATE & SELECT TIME SLOT */}
                    <div className="u-form-row-2">
                        <div className="u-field-group">
                            <label className="u-label">select date *</label>
                            <input
                                type="date"
                                className="u-input"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="u-field-group">
                            <label className="u-label">select time slot *</label>
                            <select
                                className="u-input u-select"
                                value={timeSlot}
                                onChange={(e) => setTimeSlot(e.target.value)}
                            >
                                <option value="09:00 am - 12:00 pm">09:00 am - 12:00 pm</option>
                                <option value="12:00 pm - 04:00 pm">12:00 pm - 04:00 pm</option>
                                <option value="04:00 pm - 08:00 pm">04:00 pm - 08:00 pm</option>
                            </select>
                        </div>
                    </div>

                    {/* ROW 6: SERVICES YOU'RE INTERESTED IN */}
                    <div className="u-field-group">
                        <label className="u-label">services you're interested in * (click multiple to select)</label>
                        <div className="u-pills-wrap">
                            {servicePillOptions.map((service) => {
                                const isSelected = selectedServices.includes(service.label);
                                return (
                                    <button
                                        type="button"
                                        key={service.id}
                                        className={`u-pill-btn ${isSelected ? 'active' : ''}`}
                                        onClick={() => toggleService(service.label)}
                                    >
                                        <span>{isSelected ? '✓ ' : ''}{service.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ROW 7: MESSAGE / REQUIREMENTS */}
                    <div className="u-field-group">
                        <label className="u-label">message / requirements</label>
                        <textarea
                            className="u-input u-textarea"
                            rows={3}
                            placeholder="describe your ac problem or special instructions..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        ></textarea>
                    </div>

                    {/* SUBMIT BUTTON */}
                    <div className="u-submit-row">
                        <button type="submit" disabled={submitting} className="btn-u-submit">
                            {submitting ? 'saving booking to database...' : 'confirm & dispatch technician'}
                        </button>
                    </div>

                </form>
            </div>

            {/* LOGIN MODAL */}
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                title="CUSTOMER LOGIN REQUIRED FOR BOOKING"
                onSuccess={handleLoginSuccess}
            />

            {/* SUCCESS POPUP MODAL */}
            {isSuccessModalOpen && (
                <div className="success-modal-overlay" onClick={handleCloseSuccessModal}>
                    <div className="success-modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close-btn" onClick={handleCloseSuccessModal}>
                            <X size={20} />
                        </button>
                        
                        <div className="success-icon-pulse">
                            <CheckCircle2 size={54} color="#10B981" />
                        </div>

                        <h2>booking confirmed & saved! 🚀</h2>
                        <p>thank you, <strong>{fullName || user?.full_name || 'valued customer'}</strong>! your booking has been saved directly to MySQL database and dispatched to our admin CRM.</p>

                        <div className="booking-details-summary">
                            {createdBookingResult?.booking_id && (
                                <div className="sum-row"><strong>BOOKING REF ID:</strong> <span className="font-mono text-blue-600">#BOOKING-{createdBookingResult.booking_id}</span></div>
                            )}
                            <div className="sum-row"><strong>services required:</strong> <span>{selectedServices.join(', ')}</span></div>
                            <div className="sum-row"><strong>service location:</strong> <span>{address}</span></div>
                            <div className="sum-row"><strong>dispatch mode:</strong> <span>{serviceMode.replace(/_/g, ' ')}</span></div>
                            <div className="sum-row"><strong>scheduled date:</strong> <span>{date}</span></div>
                            <div className="sum-row"><strong>time window:</strong> <span>{timeSlot}</span></div>
                            <div className="sum-row"><strong>contact phone:</strong> <span>{phone}</span></div>
                        </div>

                        <button className="btn-auth-submit" onClick={handleCloseSuccessModal}>
                            <Sparkles size={16} /> done & close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
