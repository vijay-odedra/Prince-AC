import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import './Auth.css';

export default function RegisterPage() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const { register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = new URLSearchParams(location.search);
    const redirectTarget = searchParams.get('redirect') || '/';

    const calculateStrength = (pass) => {
        if (!pass) return { text: '', color: '', percent: 0 };
        if (pass.length < 6) return { text: 'Weak', color: '#EF4444', percent: 33 };
        if (pass.length < 10) return { text: 'Medium', color: '#F59E0B', percent: 66 };
        return { text: 'Strong', color: '#10B981', percent: 100 };
    };

    const strength = calculateStrength(password);

    const handleRegister = (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Password and Confirm Password do not match!');
            return;
        }

        const res = register(fullName, email, password, confirmPassword);
        if (res.success) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            navigate(redirectTarget);
        } else {
            setError(res.error || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="auth-page-root">
            <div className="auth-card-container">
                <div className="auth-header">
                    <span className="auth-badge">CUSTOMER REGISTRATION</span>
                    <h2>CREATE ACCOUNT</h2>
                    <p>Register for express AC service booking and 24/7 priority support</p>
                </div>

                {error && <div className="auth-error-banner">{error}</div>}

                <form className="auth-form" onSubmit={handleRegister}>
                    <div className="input-group">
                        <label>FULL NAME *</label>
                        <div className="input-with-icon">
                            <User size={18} className="input-icon" />
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="e.g. Rahul Sharma"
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
                                placeholder="e.g. rahul@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <div className="label-row">
                            <label>PASSWORD *</label>
                            {password && (
                                <span style={{ fontSize: '11px', fontWeight: '800', color: strength.color }}>
                                    {strength.text} Password
                                </span>
                            )}
                        </div>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="auth-input"
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-password-btn"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {password && (
                            <div className="strength-bar-bg">
                                <div
                                    className="strength-bar-fill"
                                    style={{ width: `${strength.percent}%`, backgroundColor: strength.color }}
                                ></div>
                            </div>
                        )}
                    </div>

                    <div className="input-group">
                        <div className="label-row">
                            <label>CONFIRM PASSWORD *</label>
                            {confirmPassword && password === confirmPassword && (
                                <span style={{ fontSize: '11px', fontWeight: '800', color: '#10B981', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <CheckCircle2 size={12} /> Passwords Match
                                </span>
                            )}
                        </div>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="auth-input"
                                placeholder="Re-enter password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-auth-submit">
                        <span>Create Account</span>
                        <ArrowRight size={16} />
                    </button>
                </form>

                <div className="auth-footer-action">
                    <span>Already have an account?</span>
                    <Link to={`/login${location.search}`} className="btn-secondary-link">
                        Log In
                    </Link>
                </div>
            </div>
        </div>
    );
}
