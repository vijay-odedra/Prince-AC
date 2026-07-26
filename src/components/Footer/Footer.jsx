import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-top">
                    <Link to="/" className="footer-brand" onClick={scrollToTop}>
                        VERONIC
                    </Link>
                    <div className="footer-links">
                        <Link to="/" onClick={scrollToTop}>Home</Link>
                        <Link to="/about" onClick={scrollToTop}>About</Link>
                        <Link to="/services" onClick={scrollToTop}>Services</Link>
                        <Link to="/projects" onClick={scrollToTop}>Projects</Link>
                        <Link to="/contact" onClick={scrollToTop}>Contact</Link>
                    </div>
                </div>

                <div className="footer-bottom">
                    <span>RAJKOT / INDIA</span>
                    <span>VERONIC © 2026. ALL RIGHTS RESERVED.</span>
                </div>
            </div>
        </footer>
    );
}
