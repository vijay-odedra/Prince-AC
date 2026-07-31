import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, User, Lock, Mail, Phone, ArrowRight, Eye, EyeOff, UserCheck } from 'lucide-react';
import './Auth.css';

export default function LoginPage() {
    const [loginType, setLoginType] = useState('customer'); // 'customer' or 'admin'
    
    // Form fields for Customer
    const [userName, setUserName] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { customerAuth, adminLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = new URLSearchParams(location.search);
    const redirectTarget = searchParams.get('redirect') || (loginType === 'admin' ? '/admin/dashboard' : '/book-service');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (loginType === 'admin') {
            if (!email.trim() || !password.trim()) {
                setError('Please enter both Email Address and Password.');
                return;
            }

            setLoading(true);
            const res = await adminLogin(email, password);
            setLoading(false);

            if (res.success) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const target = searchParams.get('redirect') || '/admin/dashboard';
                navigate(target);
            } else {
                setError(res.message || 'Invalid admin credentials. Please try again.');
            }
        } else {
            if (!userName.trim() || !fullName.trim() || !email.trim() || !password.trim()) {
                setError('Please fill in Username, Full Name, Email, and Password.');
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
                window.scrollTo({ top: 0, behavior: 'smooth' });
                navigate(redirectTarget);
            } else {
                setError(res.message || 'Customer authentication failed. Please try again.');
            }
        }
    };

    return (
        <div className="auth-page-root">
            <div className="auth-card-container">
                {/* LOGIN TYPE TOGGLE SWITCH */}
                <div className="auth-role-tabs">
                    <button
                        type="button"
                        className={`role-tab-btn ${loginType === 'customer' ? 'active' : ''}`}
                        onClick={() => { setLoginType('customer'); setError(''); }}
                    >
                        <User size={16} /> Customer Login
                    </button>
                    <button
                        type="button"
                        className={`role-tab-btn ${loginType === 'admin' ? 'active' : ''}`}
                        onClick={() => { setLoginType('admin'); setError(''); }}
                    >
                        <ShieldCheck size={16} /> Admin Login
                    </button>
                </div>

                <div className="auth-header">
                    <span className="auth-badge">
                        {loginType === 'admin' ? 'SYSTEM ACCESS' : 'CUSTOMER PORTAL'}
                    </span>
                    <h2>{loginType === 'admin' ? 'ADMINISTRATOR LOGIN' : 'CUSTOMER LOGIN & ACCESS'}</h2>
                    <p>
                        {loginType === 'admin'
                            ? 'Enter administrative credentials for dashboard control'
                            : 'Enter your customer details to log in or book an AC service'}
                    </p>
                </div>

                {searchParams.get('redirect') === '/book-service' && (
                    <div className="auth-info-banner">
                        🔒 Please enter your customer details to access Express AC Service Booking.
                    </div>
                )}

                {error && <div className="auth-error-banner">{error}</div>}

                <form className="auth-form" onSubmit={handleLogin}>
                    
                    {/* CUSTOMER EXTRA FIELDS */}
                    {loginType === 'customer' && (
                        <>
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
                        </>
                    )}

                    {/* EMAIL ADDRESS */}
                    <div className="input-group">
                        <label>EMAIL ADDRESS *</label>
                        <div className="input-with-icon">
                            <Mail size={18} className="input-icon" />
                            <input
                                type="email"
                                className="auth-input"
                                placeholder={loginType === 'admin' ? 'admin@princeac.com' : 'rajesh@gmail.com'}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* PHONE NUMBER FOR CUSTOMER */}
                    {loginType === 'customer' && (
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
                    )}

                    {/* PASSWORD */}
                    <div className="input-group">
                        <div className="label-row">
                            <label>PASSWORD *</label>
                        </div>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="auth-input"
                                placeholder="••••••••"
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
                    </div>

                    <button type="submit" disabled={loading} className="btn-auth-submit">
                        <span>
                            {loading
                                ? 'Processing...'
                                : loginType === 'admin'
                                ? 'Login to Admin Dashboard'
                                : 'Login / Access Customer Portal'}
                        </span>
                        <ArrowRight size={16} />
                    </button>
                </form>
            </div>
        </div>
    );
}
