import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import './Auth.css';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [sentMessage, setSentMessage] = useState('');
    const { forgotPassword } = useAuth();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (email.trim()) {
            const res = forgotPassword(email);
            setSentMessage(res.message);
        }
    };

    return (
        <div className="auth-page-root">
            <div className="auth-card-container">
                <div className="auth-header">
                    <span className="auth-badge">PASSWORD RECOVERY</span>
                    <h2>FORGOT PASSWORD</h2>
                    <p>Enter your registered email address to receive password reset instructions</p>
                </div>

                {sentMessage ? (
                    <div className="auth-success-box">
                        <CheckCircle2 size={32} color="#10B981" />
                        <h3>Reset Email Sent!</h3>
                        <p>{sentMessage}</p>
                        <Link to="/login" className="btn-auth-submit" style={{ marginTop: '1.5rem', textAlign: 'center', textDecoration: 'none' }}>
                            Return to Login
                        </Link>
                    </div>
                ) : (
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>EMAIL ADDRESS *</label>
                            <div className="input-with-icon">
                                <Mail size={18} className="input-icon" />
                                <input
                                    type="email"
                                    className="auth-input"
                                    placeholder="Enter your registered email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn-auth-submit">
                            Send Reset Link
                        </button>
                    </form>
                )}

                <div className="auth-footer-action">
                    <Link to="/login" className="btn-secondary-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ArrowLeft size={16} /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
}
