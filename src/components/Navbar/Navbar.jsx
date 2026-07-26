import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
    const [navHidden, setNavHidden] = useState(false);
    const [navRevealVisible, setNavRevealVisible] = useState(false);
    const [showUserDropdown, setShowUserDropdown] = useState(false);

    const { user, logout } = useAuth();
    const location = useLocation();

    const autoHideTimerRef = useRef(null);
    const lastScrollYRef = useRef(0);
    const navHiddenRef = useRef(navHidden);

    useEffect(() => {
        navHiddenRef.current = navHidden;
    }, [navHidden]);

    const showNavbar = (autoHide = true) => {
        setNavHidden(false);
        setNavRevealVisible(false);

        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }

        // Auto hide after 3 seconds if not at top of page
        if (autoHide) {
            autoHideTimerRef.current = setTimeout(() => {
                if (window.scrollY > 40) {
                    hideNavbar();
                }
            }, 3000);
        }
    };

    const hideNavbar = () => {
        setNavHidden(true);
        setNavRevealVisible(true);
        setShowUserDropdown(false);

        if (autoHideTimerRef.current) {
            clearTimeout(autoHideTimerRef.current);
        }
    };

    const toggleUserDropdown = (e) => {
        e.stopPropagation();
        showNavbar(true); // reset timer on interaction
        setShowUserDropdown(!showUserDropdown);
    };

    const handleNavRevealClick = (e) => {
        e.stopPropagation();
        showNavbar(true);
    };

    useEffect(() => {
        lastScrollYRef.current = window.scrollY;

        const handleScroll = () => {
            const currentY = window.scrollY;
            const difference = currentY - lastScrollYRef.current;

            if (currentY < 40) {
                // At top of page, always show
                showNavbar(false);
            } else if (difference > 5) {
                // Scrolling down -> SHOW navbar with 3-second auto-hide
                showNavbar(true);
            } else if (difference < -5) {
                // Scrolling up -> HIDE navbar
                hideNavbar();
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
    }, []);

    const navLinks = [
        { id: '01', title: 'Home', path: '/' },
        { id: '02', title: 'About', path: '/about' },
        { id: '03', title: 'Services', path: '/services' },
        { id: '04', title: 'Projects', path: '/projects' },
        { id: '05', title: 'Contact', path: '/contact' },
    ];

    const emailFirstLetter = user && user.email ? user.email.charAt(0).toUpperCase() : '?';

    const handleLinkClick = () => {
        setShowUserDropdown(false);
        showNavbar(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            {/* NAVBAR */}
            <nav className={`navbar ${navHidden ? 'nav-hidden' : ''}`} id="navbar">
                {/* LEFT LOGO */}
                <Link to="/" className="logo" aria-label="PRINCE AC Home" onClick={handleLinkClick}>
                    <img
                        src="images/logo.png"
                        alt="PRINCE AC"
                        className="logo-img"
                        onError={(e) => {
                            e.target.src = 'images/logo.jpeg';
                        }}
                    />
                </Link>

                {/* CENTER STATIC NAV LINKS */}
                <ul className="nav-links-center">
                    {navLinks.map((item) => (
                        <li key={item.id}>
                            <Link
                                to={item.path}
                                className={`nav-link-item ${location.pathname === item.path ? 'active-page' : ''}`}
                                onClick={handleLinkClick}
                            >
                                {item.title}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* RIGHT ACTIONS: BOOK SERVICE + USER EMAIL AVATAR ICON */}
                <div className="nav-actions">
                    <Link to="/book-service" className="btn-book-nav" onClick={handleLinkClick}>
                        <span>Book Service</span>
                    </Link>

                    {user ? (
                        <div className="user-avatar-wrapper">
                            <button
                                className="user-avatar-btn"
                                aria-label="User Profile"
                                onClick={toggleUserDropdown}
                                title={user.email}
                            >
                                {emailFirstLetter}
                            </button>

                            {showUserDropdown && (
                                <div className="user-dropdown" onClick={(e) => e.stopPropagation()}>
                                    <div className="user-dropdown-info">
                                        <strong>{user.name || 'User'}</strong>
                                        <span>{user.email}</span>
                                    </div>
                                    <button
                                        className="btn-logout"
                                        onClick={() => {
                                            logout();
                                            setShowUserDropdown(false);
                                        }}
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
                </div>
            </nav>

            {/* FLOATING REVEAL BUTTON WHEN NAVBAR IS HIDDEN */}
            <button
                className={`nav-reveal ${navRevealVisible ? 'visible' : ''}`}
                id="navReveal"
                aria-label="Show Navbar"
                onClick={handleNavRevealClick}
            >
                <span></span>
            </button>
        </>
    );
}
