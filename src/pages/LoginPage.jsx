import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (email.trim()) {
            login(email, password);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            navigate('/');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-badge">WELCOME BACK</span>
                    <h2>ACCOUNT LOGIN</h2>
                    <p>Enter your credentials to access your account</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>EMAIL ADDRESS</label>
                        <input
                            type="email"
                            className="auth-input"
                            placeholder="e.g. john@princeac.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>PASSWORD</label>
                        <input
                            type="password"
                            className="auth-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-auth-submit">
                        Log In ↗
                    </button>
                </form>

                <div className="auth-footer">
                    Don't have an account? <Link to="/register">Register now</Link>
                </div>
            </div>
        </div>
    );
}
