import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, Mail, User, Phone, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import './LoginModal.css';

export default function LoginModal({ isOpen, onClose, onSuccess, title = "CUSTOMER LOGIN REQUIRED" }) {
    const { customerAuth } = useAuth();
    const [userName, setUserName] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!userName.trim() || !fullName.trim() || !email.trim() || !password.trim()) {
            setError('Please enter Username, Full Name, Email Address, and Password.');
            return;
        }

        setLoading(true);
        const res = await customerAuth({
            user_name: userName,
            full_name: fullName,
            email_address: email,
            phone_number: phone || '9876543210',
            password: password
        });
        setLoading(false);

        if (res.success) {
            if (onSuccess) onSuccess();
            onClose();
        } else {
            setError(res.message || 'Authentication failed. Please check inputs.');
        }
    };

    return (
        <div className="login-modal-overlay" onClick={onClose}>
            <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose} aria-label="Close Modal">
                    <X size={20} />
                </button>

                <div className="modal-header">
                    <span className="modal-badge"><ShieldCheck size={14} /> {title}</span>
                    <h2>CUSTOMER LOGIN & ACCESS</h2>
                    <p>Enter your details to confirm your AC service booking and save into database.</p>
                </div>

                {error && <div className="modal-error-banner">{error}</div>}

                <form className="modal-form" onSubmit={handleLogin}>
                    <div className="input-group">
                        <label>USER NAME *</label>
                        <div className="input-with-icon">
                            <UserCheck size={18} className="input-icon" />
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="e.g. rajesh_kumar"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>FULL NAME *</label>
                        <div className="input-with-icon">
                            <User size={18} className="input-icon" />
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="e.g. Rajesh Kumar"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>EMAIL ADDRESS *</label>
                        <div className="input-with-icon">
                            <Mail size={18} className="input-icon" />
                            <input
                                type="email"
                                className="auth-input"
                                placeholder="rajesh@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>PHONE NUMBER (OPTIONAL)</label>
                        <div className="input-with-icon">
                            <Phone size={18} className="input-icon" />
                            <input
                                type="tel"
                                className="auth-input"
                                placeholder="+91 98765 43210"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>PASSWORD *</label>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type="password"
                                className="auth-input"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-modal-submit">
                        <span>{loading ? 'Logging in...' : 'Log In & Continue Booking'}</span>
                        <ArrowRight size={16} />
                    </button>
                </form>
            </div>
        </div>
    );
}
