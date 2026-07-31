import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, User, Menu, X } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
    const [navHidden, setNavHidden] = useState(false);
    const [navRevealVisible, setNavRevealVisible] = useState(false);
    const [showUserDropdown, setShowUserDropdown] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const autoHideTimerRef = useRef(null);
    const lastScrollYRef = useRef(0);
    const navHiddenRef = useRef(navHidden);

    // Compute display names safely
    const displayName = user?.full_name || user?.user_name || user?.name || (user?.email_address ? user.email_address.split('@')[0] : (user?.email ? user.email.split('@')[0] : 'User'));
    const displayEmail = user?.email_address || user?.email || '';
    const userInitial = displayName ? displayName.charAt(0).toUpperCase() : 'U';

    useEffect(() => {
        navHiddenRef.current = navHidden;
    }, [navHidden]);

    const showNavbar = (autoHide = true) => {
        setNavHidden(false);
        setNavRevealVisible(false);

        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }

        if (autoHide && !isMobileMenuOpen) {
            autoHideTimerRef.current = setTimeout(() => {
                if (window.scrollY > 40 && !isMobileMenuOpen) {
                    hideNavbar();
                }
            }, 3500);
        }
    };

    const hideNavbar = () => {
        if (isMobileMenuOpen) return;
        setNavHidden(true);
        setNavRevealVisible(true);
        setShowUserDropdown(false);

        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }
    };

    const toggleUserDropdown = (e) => {
        e.stopPropagation();
        showNavbar(true);
        setShowUserDropdown(!showUserDropdown);
    };

    useEffect(() => {
        lastScrollYRef.current = window.scrollY;

        const handleScroll = () => {
            const currentY = window.scrollY;
            const difference = currentY - lastScrollYRef.current;

            if (currentY < 40) {
                showNavbar(false);
            } else if (difference > 5 && !isMobileMenuOpen) {
                hideNavbar();
            } else if (difference < -5) {
                showNavbar(true);
            }

            lastScrollYRef.current = currentY;
        };

        const handleMouseMove = (e) => {
            if (e.clientY <= 15 && navHiddenRef.current) {
                showNavbar(true);
            }
        };

        const handleGlobalClick = () => {
            setShowUserDropdown(false);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('click', handleGlobalClick);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('click', handleGlobalClick);
            if (autoHideTimerRef.current) {
                clearTimeout(autoHideTimerRef.current);
            }
        };
    }, [isMobileMenuOpen]);

    const navLinks = [
        { id: '01', title: 'Home', path: '/', target: null },
        { id: '02', title: 'About', path: '/about', target: null },
        { id: '04', title: 'Services', path: '/services', target: null },
        { id: '05', title: 'Contact', path: '/contact', target: null },
    ];

    const handleSectionClick = (e, item) => {
        setShowUserDropdown(false);
        setIsMobileMenuOpen(false);
        showNavbar(true);

        if (item.path !== '/' || !item.target) {
            return;
        }

        if (location.pathname !== '/') {
            return;
        }

        if (item.target) {
            e.preventDefault();
            const element = document.querySelector(item.target);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    };

    const handleLinkClick = () => {
        setShowUserDropdown(false);
        setIsMobileMenuOpen(false);
        showNavbar(true);
    };

    // Handle "Book Service" Click (checks login status)
    const handleBookServiceClick = (e) => {
        e.preventDefault();
        setShowUserDropdown(false);
        setIsMobileMenuOpen(false);
        showNavbar(true);

        if (!user) {
            navigate('/login?redirect=/book-service');
        } else {
            navigate('/book-service');
        }
    };

    // Handle Logout Click (clears session and redirects to Home)
    const handleLogoutClick = () => {
        logout();
        setShowUserDropdown(false);
        setIsMobileMenuOpen(false);
        navigate('/');
    };

    return (
        <>
            {/* NAVBAR */}
            <nav className={`navbar ${navHidden ? 'nav-hidden' : ''}`} id="navbar">
                {/* LEFT LOGO */}
                <Link to="/" className="logo" aria-label="PRINCE AC Home" onClick={handleLinkClick}>
                    <img
                        src="/images/logo.png"
                        alt="PRINCE AC"
                        className="logo-img"
                        onError={(e) => {
                            e.target.src = '/images/logo.jpeg';
                        }}
                    />
                </Link>

                {/* CENTER DESKTOP NAV LINKS */}
                <ul className="nav-links-center">
                    {navLinks.map((item) => (
                        <li key={item.id}>
                            <Link
                                to={item.target ? `/${item.target}` : item.path}
                                className="nav-link-item"
                                onClick={(e) => handleSectionClick(e, item)}
                            >
                                {item.title}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* RIGHT ACTIONS: BOOK SERVICE + USER NAME BADGE + HAMBURGER */}
                <div className="nav-actions">
                    <button
                        onClick={handleBookServiceClick}
                        className="btn-book-nav"
                    >
                        <span>Book Service</span>
                    </button>

                    {user ? (
                        <div className="user-avatar-wrapper">
                            <button
                                className="user-avatar-btn"
                                aria-label="User Profile"
                                onClick={toggleUserDropdown}
                                title={displayName}
                            >
                                <span className="user-initial-badge">{userInitial}</span>
                                <span className="user-name-label">{displayName}</span>
                            </button>

                            {showUserDropdown && (
                                <div className="user-dropdown" onClick={(e) => e.stopPropagation()}>
                                    <div className="user-dropdown-info">
                                        <strong>{displayName}</strong>
                                        {displayEmail && <span>{displayEmail}</span>}
                                        <span className="user-role-tag">{user.role === 'admin' ? '🛡️ Admin' : '👤 Customer'}</span>
                                    </div>

                                    {user.role === 'admin' && (
                                        <Link to="/admin-dashboard" className="dropdown-link-item" onClick={handleLinkClick}>
                                            <ShieldCheck size={14} /> Admin Dashboard
                                        </Link>
                                    )}

                                    <button
                                        className="btn-logout"
                                        onClick={handleLogoutClick}
                                    >
                                        Log Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="btn-login-nav" onClick={handleLinkClick}>
                            Login
                        </Link>
                    )}

                    {/* HAMBURGER TOGGLE BUTTON */}
                    <button
                        className="hamburger-btn"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label="Toggle Navigation Menu"
                    >
                        {isMobileMenuOpen ? <X size={26} color="#0757D5" /> : <Menu size={26} color="#171B24" />}
                    </button>
                </div>
            </nav>

            {/* MOBILE MENU DRAWER OVERLAY */}
            {isMobileMenuOpen && (
                <div className="mobile-drawer-overlay" onClick={() => setIsMobileMenuOpen(false)}>
                    <div className="mobile-drawer-content" onClick={(e) => e.stopPropagation()}>
                        <div className="mobile-drawer-header">
                            <span className="mobile-drawer-title">prince ac navigation</span>
                            <button className="btn-close-drawer" onClick={() => setIsMobileMenuOpen(false)}>
                                <X size={24} color="#171B24" />
                            </button>
                        </div>

                        <ul className="mobile-nav-list">
                            {navLinks.map((item) => (
                                <li key={item.id}>
                                    <Link
                                        to={item.target ? `/${item.target}` : item.path}
                                        className="mobile-nav-link"
                                        onClick={(e) => handleSectionClick(e, item)}
                                    >
                                        <span className="mobile-link-text">{item.title}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <div className="mobile-drawer-actions">
                            <button onClick={handleBookServiceClick} className="mobile-btn-book">
                                ⚡ book ac service
                            </button>

                            {user ? (
                                <div className="mobile-user-box">
                                    <div className="m-user-info">
                                        <strong>{displayName}</strong>
                                        {displayEmail && <span>{displayEmail}</span>}
                                    </div>
                                    {user.role === 'admin' && (
                                        <Link to="/admin-dashboard" className="mobile-admin-link" onClick={handleLinkClick}>
                                            <ShieldCheck size={16} /> Admin Dashboard
                                        </Link>
                                    )}
                                    <button
                                        className="mobile-btn-logout"
                                        onClick={handleLogoutClick}
                                    >
                                        Log Out
                                    </button>
                                </div>
                            ) : (
                                <Link to="/login" className="mobile-btn-login" onClick={handleLinkClick}>
                                    🔑 customer login
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </>
    );
}
