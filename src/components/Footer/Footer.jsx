import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Globe, ShieldCheck, ArrowUp, ArrowUpRight, User } from 'lucide-react';
import './Footer.css';

export default function Footer() {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="ebury-style-footer">
            {/* GIANT BACKGROUND WATERMARK BRAND TEXT */}
            <div className="footer-bg-watermark" aria-hidden="true">
                PRINCE AC
            </div>

            <div className="footer-content-container">
                {/* TOP BRAND & HEADLINE BLOCK */}
                <div className="footer-headline-block">
                    <div className="footer-brand-top-tag">EST. 2017 — GUJARAT'S PREMIER HVAC CARE</div>
                    <h2 className="footer-brand-h2">PRINCE AC SERVICES</h2>
                    <h2 className="footer-owner-h2">BY HARSHAD PATEL</h2>
                    <p className="footer-brand-sub">
                        Weightless cooling & precision climate engineering unlocked with 24/7 rapid dispatch across Rajkot & Gujarat.
                    </p>
                </div>

                {/* MULTI-COLUMN LINKS GRID */}
                <div className="footer-columns-grid">
                    {/* COL 1: HVAC Services & Maintenance */}
                    <div className="footer-col-group">
                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">HVAC SERVICES</h2>
                            <ul className="footer-menu-list">
                                <li><Link to="/book-service" onClick={scrollToTop}>Split & Window AC Repair</Link></li>
                                <li><Link to="/book-service" onClick={scrollToTop}>Cassette & Ductable AC</Link></li>
                                <li><Link to="/book-service" onClick={scrollToTop}>Commercial VRF Systems</Link></li>
                                <li><Link to="/book-service" onClick={scrollToTop}>Gas Refilling & Leak Audit</Link></li>
                            </ul>
                        </div>

                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">MAINTENANCE</h2>
                            <ul className="footer-menu-list">
                                <li><Link to="/book-service" onClick={scrollToTop}>Annual AMC Maintenance</Link></li>
                                <li><Link to="/book-service" onClick={scrollToTop}>Deep Chemical Wash</Link></li>
                                <li><Link to="/book-service" onClick={scrollToTop}>Compressor Overhaul</Link></li>
                                <li><Link to="/book-service" onClick={scrollToTop}>HEPA Filter Replacement</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* COL 2: Sectors & Quality */}
                    <div className="footer-col-group">
                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">SECTORS WE SERVE</h2>
                            <ul className="footer-menu-list">
                                <li><a href="/#services" onClick={scrollToTop}>Residential Homes & Villas</a></li>
                                <li><a href="/#services" onClick={scrollToTop}>Commercial Offices</a></li>
                                <li><a href="/#services" onClick={scrollToTop}>Hotels & Restaurants</a></li>
                                <li><a href="/#services" onClick={scrollToTop}>Hospitals & Cleanrooms</a></li>
                            </ul>
                        </div>

                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">QUALITY ASSURED</h2>
                            <ul className="footer-menu-list">
                                <li><Link to="/about" onClick={scrollToTop}>100% Genuine Spare Parts</Link></li>
                                <li><Link to="/about" onClick={scrollToTop}>ISO 9001 Standardised</Link></li>
                                <li><Link to="/about" onClick={scrollToTop}>EPA Certified Technicians</Link></li>
                                <li><Link to="/about" onClick={scrollToTop}>30-Min Rapid Dispatch</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* COL 3: Company & Resources */}
                    <div className="footer-col-group">
                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">COMPANY</h2>
                            <ul className="footer-menu-list">
                                <li><Link to="/about" onClick={scrollToTop}>Our Story & Vision</Link></li>
                                <li><Link to="/about" onClick={scrollToTop}>Precision Workflow</Link></li>
                                <li><Link to="/about" onClick={scrollToTop}>Quality Standards</Link></li>
                                <li><Link to="/contact" onClick={scrollToTop}>Contact Us</Link></li>
                            </ul>
                        </div>

                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">RESOURCES</h2>
                            <ul className="footer-menu-list">
                                <li><Link to="/book-service" onClick={scrollToTop}>Instant Price Calculator</Link></li>
                                <li><Link to="/book-service" onClick={scrollToTop}>24/7 Emergency Dispatch</Link></li>
                                <li><a href="#faq" onClick={scrollToTop}>HVAC FAQs</a></li>
                                <li><a href="#warranty" onClick={scrollToTop}>Warranty Guidelines</a></li>
                            </ul>
                        </div>
                    </div>

                    {/* COL 4: Connect & Support */}
                    <div className="footer-col-group">
                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">CONNECT & DISPATCH</h2>
                            <ul className="footer-menu-list">
                                <li>
                                    <a href="tel:+918347446858" className="contact-link highlight-owner">
                                        <Phone size={18} /> <span className="owner-phone-name">+91 83474 46858 (Harshad Patel)</span>
                                    </a>
                                </li>
                                <li>
                                    <a href="mailto:Princeac2017@gmail.com" className="contact-link">
                                        <Mail size={18} /> Princeac2017@gmail.com
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="https://www.google.com/maps/search/?api=1&query=207-LOTUS+EMPIRE+Kidwai+Nagar+Society+Raiya+Road+Nr+Salus+Hospital+Rajkot+360007"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="contact-link"
                                    >
                                        <MapPin size={18} /> 207-LOTUS EMPIRE, Raiya Rd, Rajkot - 360007
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="https://www.instagram.com/princeac74?igsh=MWk4NjQ0ejl6OGdheQ=="
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="contact-link"
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                                        </svg> @princeac74 (Instagram)
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div className="footer-col-section">
                            <h2 className="footer-col-heading">QUICK ACTIONS</h2>
                            <div className="footer-action-buttons">
                                <Link to="/book-service" className="btn-footer-app" onClick={scrollToTop}>
                                    Book Inspection <ArrowUpRight size={18} />
                                </Link>
                                <button className="btn-footer-top-circle" onClick={scrollToTop} aria-label="Back to top">
                                    <ArrowUp size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* DIVIDER LINE */}
                <div className="footer-divider-line"></div>

                {/* BOTTOM LEGAL & CERTIFICATION ROW */}
                <div className="footer-bottom-legal-row">
                    <div className="legal-left-block">
                        <div className="legal-links-inline">
                            <span className="copy-label">© 2026 PRINCE AC SERVICES — HARSHAD PATEL</span>
                            <a href="#privacy">Privacy Policy</a>
                            <a href="#terms">Terms of Service</a>
                            <a href="#warranty">Warranty Notice</a>
                        </div>
                        <p className="legal-disclaimer-text">
                            PRINCE AC SERVICES by Harshad Patel provides certified residential and commercial HVAC installation, gas refilling, and rapid diagnostic services across Rajkot and Gujarat. All trademarks belong to their respective owners.
                        </p>
                    </div>

                    <div className="legal-right-badges">
                        <div className="badge-lang-selector">
                            <Globe size={18} /> EN
                        </div>

                        <div className="cert-box-badge">
                            <ShieldCheck size={22} color="#38BDF8" />
                            <div>
                                <div className="cert-badge-title">ISO 9001</div>
                                <div className="cert-badge-sub">QUALITY CERTIFIED</div>
                            </div>
                        </div>

                        <div className="cert-box-badge border-cyan">
                            <div className="cert-badge-title">EPA UNIVERSAL</div>
                            <div className="cert-badge-sub">SECTION 608</div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
