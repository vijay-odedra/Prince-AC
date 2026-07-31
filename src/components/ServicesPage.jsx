import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { 
    Wrench, ShieldCheck, Zap, Wind, CheckCircle2, ArrowRight, ArrowUpRight,
    Layers, Sliders, Package, Cpu, Award, ChevronDown, 
    Activity, Gauge, Check, ArrowDown, PhoneCall, Sparkles, Clock, Compass, FileCheck, Info,
    Settings, Play, Pause
} from 'lucide-react';
import LoginModal from './LoginModal';
import './ServicesPage.css';

export default function ServicesPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [activeFaq, setActiveFaq] = useState(null);
    
    // PREMIUM SERVICES EXPERIENCE STATES & REFS
    const [activeServiceIndex, setActiveServiceIndex] = useState(0);
    const [isNavVisible, setIsNavVisible] = useState(false);

    const servicesSectionRef = useRef(null);
    const panelsRef = useRef([]);
    const lightsRef = useRef([]);
    const catalogRef = useRef(null);
    const lenisRef = useRef(null);

    // LENIS SMOOTH SCROLL ENGINE INITIALIZATION
    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5,
        });
        lenisRef.current = lenis;

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        return () => {
            lenis.destroy();
        };
    }, []);

    const handleBookClick = () => {
        if (!user) {
            setIsLoginModalOpen(true);
        } else {
            navigate('/book-service');
        }
    };

    const scrollToCatalog = () => {
        if (servicesSectionRef.current) {
            if (lenisRef.current) {
                lenisRef.current.scrollTo(servicesSectionRef.current, { duration: 1.2 });
            } else {
                servicesSectionRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    const toggleFaq = (index) => {
        setActiveFaq(activeFaq === index ? null : index);
    };

    // CORE HVAC ENGINEERING SERVICES DATA (OUR CAPABILITIES)
    const coreServices = [
        {
            number: "01",
            step: "DISCOVER",
            name: "VRF Air Conditioning Systems",
            label: "MULTI-ZONE INVERTER",
            title: "VRF Air Conditioning Systems",
            description: "Advanced variable refrigerant flow (VRF) climate control for commercial towers, luxury villas, and multi-story offices.",
            tags: ["PROCESS ANALYSIS", "CONSULTING & DESIGN", "MULTI-ZONE INVERTER", "DIGITAL TRANSFORMATION"],
            type: "dark",
            icon: "✦"
        },
        {
            number: "02",
            step: "EXPERIENCE",
            name: "Ductable Air Conditioning",
            label: "CONCEALED AIRFLOW DESIGN",
            title: "Ductable Air Conditioning Systems",
            description: "Seamless concealed cooling solutions designed for large open spaces, banquet halls, corporate auditoriums, and commercial floors.",
            tags: ["CONCEALED DUCT", "AIR DISTRIBUTION", "ESP BALANCING", "ACOUSTIC LINING"],
            type: "browser",
            icon: "◇"
        },
        {
            number: "03",
            step: "BUILD",
            name: "Package Air Conditioning Units",
            label: "HEAVY INDUSTRIAL COOLING",
            title: "Package Air Conditioning Units",
            description: "Self-contained heavy industrial cooling engines engineered for high thermal load factories, cold storage units, and manufacturing plants.",
            tags: ["HEAVY INDUSTRIAL", "COMPACT FOOTPRINT", "WEATHERPROOF", "SCROLL COMPRESSOR"],
            type: "dashboard",
            icon: "⌘"
        },
        {
            number: "04",
            step: "AUTOMATE",
            name: "HVAC Commissioning & Audit",
            label: "ISO 9001 QUALITY CERTIFIED",
            title: "HVAC Commissioning & Quality Audit",
            description: "We ensure every system is thoroughly tested and commissioned to deliver maximum efficiency, safety, and long-term performance.",
            tags: ["AIRFLOW BALANCING", "REFRIGERANT LEAK AUDIT", "THERMAL IMAGING", "ISO 9001 COMPLIANT"],
            type: "blue",
            icon: "✧"
        }
    ];

    /* ========================================
       INTERSECTION OBSERVER
    ======================================== */
    useEffect(() => {
        const panels = panelsRef.current.filter(Boolean);

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const index = Number(entry.target.dataset.index);
                        if (!isNaN(index)) {
                            setActiveServiceIndex(index);
                        }
                    }
                });
            },
            {
                threshold: 0.55,
            }
        );

        panels.forEach((panel) => observer.observe(panel));

        return () => observer.disconnect();
    }, []);

    /* ========================================
       SCROLL PARALLAX
    ======================================== */
    useEffect(() => {
        let ticking = false;

        const updateParallax = () => {
            panelsRef.current.forEach((panel) => {
                if (!panel) return;

                const rect = panel.getBoundingClientRect();

                if (rect.bottom < 0 || rect.top > window.innerHeight) {
                    return;
                }

                const center = window.innerHeight / 2;
                const panelCenter = rect.top + rect.height / 2;
                const distance = center - panelCenter;

                const circle = panel.querySelector(".cap-circle");
                const browser = panel.querySelector(".cap-browser");
                const dashboard = panel.querySelector(".cap-dashboard");

                if (circle) {
                    circle.style.translate = `0 ${distance * 0.04}px`;
                }

                if (browser) {
                    browser.style.translate = `0 ${distance * 0.025}px`;
                }

                if (dashboard) {
                    dashboard.style.translate = `0 ${distance * 0.03}px`;
                }
            });

            ticking = false;
        };

        const handleScroll = () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        updateParallax();

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    // SCROLL NAVIGATION VISIBILITY OBSERVER
    useEffect(() => {
        const handleScroll = () => {
            if (!servicesSectionRef.current) return;
            const rect = servicesSectionRef.current.getBoundingClientRect();
            const visible = rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.5;
            setIsNavVisible(visible);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    /* ========================================
       MOUSE SPOTLIGHT & 3D TILT
    ======================================== */
    const handleMouseMove = (event, index) => {
        if (window.innerWidth < 950) return;

        const panel = panelsRef.current[index];
        if (!panel) return;

        const rect = panel.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const light = panel.querySelector(".cap-light");
        if (light) {
            light.style.left = `${x}px`;
            light.style.top = `${y}px`;
        }

        // Keep spotlight position active without tilting/moving the card box
        if (index !== activeServiceIndex) return;
        panel.style.transform = `scale(1)`;
    };

    /* ========================================
       RESET TILT
    ======================================== */
    const handleMouseLeave = (index) => {
        const panel = panelsRef.current[index];
        if (!panel) return;
        panel.style.transform = "";
    };

    // LENIS SMOOTH DOT NAVIGATION CLICK
    const handleDotClick = (index) => {
        if (panelsRef.current[index]) {
            if (lenisRef.current) {
                lenisRef.current.scrollTo(panelsRef.current[index], { offset: -50, duration: 1.2 });
            } else {
                panelsRef.current[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    };

    const activeServiceData = coreServices[activeServiceIndex] || coreServices[0];

    // 4-STEP HVAC WORKFLOW ROADMAP
    const workflowSteps = [
        {
            step: "01",
            title: "heat load & site audit",
            icon: <Compass size={24} color="#0757D5" />,
            desc: "precision thermal calculation based on room volume, occupancy, window exposure, and structural insulation."
        },
        {
            step: "02",
            title: "system design & CAD ducting",
            icon: <Layers size={24} color="#0757D5" />,
            desc: "custom equipment selection (VRF vs Package) and CAD ductwork layout planning for quiet, balanced air distribution."
        },
        {
            step: "03",
            title: "oem installation & piping",
            icon: <Wrench size={24} color="#0757D5" />,
            desc: "heavy-duty unit mounting, insulated copper piping, and 24-hour nitrogen pressure hold leak testing."
        },
        {
            step: "04",
            title: "testing & iso commissioning",
            icon: <FileCheck size={24} color="#0757D5" />,
            desc: "CFM air volume measurement, refrigerant mass balance, electrical amp load audit, and final commissioning handover."
        }
    ];

    // ADDITIONAL SERVICES & SPARE PARTS
    const repairServices = [
        {
            icon: <Wrench size={26} color="#0757D5" />,
            title: "split & window ac repair",
            desc: "rapid diagnostic repair for all major brands including PCB board soldering, fan motor replacement, and compressor overhauls."
        },
        {
            icon: <Zap size={26} color="#0757D5" />,
            title: "annual amc maintenance",
            desc: "365-day protection contracts with 4 high-pressure jet washes per year, zero labor charges, and priority hotline access."
        },
        {
            icon: <Award size={26} color="#0757D5" />,
            title: "genuine oem spare parts",
            desc: "100% factory-certified compressors, expansion valves, copper coils, and eco-friendly R32/R410a gas refilling at competitive prices."
        }
    ];

    // FAQ ACCORDION ITEMS
    const faqItems = [
        {
            q: "what is the main advantage of VRF air conditioning systems?",
            a: "VRF (Variable Refrigerant Flow) systems adjust refrigerant flow automatically based on exact zone demand. This allows individual temperature control in different rooms while saving up to 40% energy compared to standard fixed-speed systems."
        },
        {
            q: "why is HVAC testing & commissioning necessary after installation?",
            a: "Commissioning verifies that static air pressure, CFM airflow, electrical current draw, and refrigerant levels match original design specs. It prevents early compressor failure and guarantees peak energy efficiency."
        },
        {
            q: "do you supply genuine OEM spare parts for commercial AC units?",
            a: "Yes! Prince AC provides 100% original factory-certified spare parts including Scroll compressors, inverter control boards, expansion valves, and genuine R32/R410a refrigerant gases."
        },
        {
            q: "how quickly can Prince AC dispatch a technician for breakdown emergency repair?",
            a: "Our dedicated mobile service vans in Rajkot offer priority dispatch with average arrival times of under 30 to 60 minutes for emergency commercial or industrial outages."
        }
    ];

    return (
        <div className="services-page-root">
            
            {/* =====================================
                1. FULL SCREEN HERO SECTION (100VH)
               ===================================== */}
            <header className="services-fullscreen-hero">
                <div className="hero-glow-overlay"></div>
                <div className="hero-grid-lines"></div>

                <div className="hero-inner-container">
                    <div className="hero-pill-badge">
                        <Zap size={14} className="pulse-icon" />
                        <span>prince ac hvac engineering & services</span>
                    </div>

                    <h1 className="hero-title-main">
                        Your Trusted HVAC Installation & Service Partner
                    </h1>

                    <p className="hero-subtitle-text">
                        At Prince AC, we specialize in delivering professional air conditioning solutions for residential, commercial, and industrial projects. With a commitment to quality, reliability, and customer satisfaction, we provide complete HVAC installation, commissioning, maintenance, and genuine spare parts at competitive prices.
                    </p>

                    {/* HERO STAT COUNTER CHIPS */}
                    <div className="hero-stats-row">
                        <div className="hero-stat-chip">
                            <strong>15+ years</strong>
                            <span>hvac engineering experience</span>
                        </div>
                        <div className="hero-stat-chip">
                            <strong>1,200+</strong>
                            <span>projects completed</span>
                        </div>
                        <div className="hero-stat-chip">
                            <strong>100%</strong>
                            <span>genuine oem spare parts</span>
                        </div>
                        <div className="hero-stat-chip">
                            <strong>24/7</strong>
                            <span>rapid van dispatch</span>
                        </div>
                    </div>

                    {/* HERO ACTION BUTTONS */}
                    <div className="hero-action-buttons">
                        <button className="btn-hero-primary" onClick={handleBookClick}>
                            <span>{user ? 'book service & inspection' : 'log in to book service 🔒'}</span>
                            <ArrowRight size={18} />
                        </button>
                        <button className="btn-hero-secondary" onClick={scrollToCatalog}>
                            <span>explore hvac solutions</span>
                        </button>
                    </div>
                </div>
            </header>


            {/* =====================================
                2. OUR CAPABILITIES / SPECIALIZED HVAC SERVICES
               ===================================== */}
            <section className="capabilities" id="capabilities" ref={servicesSectionRef}>
                <div className="cap-grid-bg" />

                <div className="cap-container">

                    {/* =========================
                        LEFT STICKY CONTENT
                    ========================== */}
                    <div className="cap-left">

                        <div className="cap-eyebrow">
                            OUR CAPABILITIES
                        </div>

                        <h2>
                            NOT JUST<br />
                            SERVICES.<br />
                            <span>SOLUTIONS.</span>
                        </h2>

                        <p className="cap-description">
                            At Prince AC, we combine business thinking, engineering precision, advanced HVAC technology, and automated climate systems to solve real cooling challenges and create measurable value.
                        </p>

                        <div className="cap-active-info" key={activeServiceData.number}>
                            <div className="cap-active-number">
                                {activeServiceData.number}
                            </div>

                            <div className="cap-active-name">
                                {activeServiceData.name}
                            </div>
                        </div>

                        {/* PROGRESS */}
                        <div className="cap-progress-wrap">
                            <div className="cap-progress-line">
                                <div
                                    className="cap-progress-fill"
                                    style={{
                                        width: `${((activeServiceIndex + 1) / coreServices.length) * 100}%`,
                                    }}
                                />
                            </div>

                            <div className="cap-progress-labels">
                                {coreServices.map((service, index) => (
                                    <button
                                        key={service.number}
                                        className={
                                            index === activeServiceIndex
                                                ? "cap-progress-number active"
                                                : "cap-progress-number"
                                        }
                                        onClick={() => handleDotClick(index)}
                                    >
                                        {service.number}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* GIANT BACKGROUND NUMBER */}
                        <div className="cap-giant-number" key={`giant-${activeServiceData.number}`}>
                            {activeServiceData.number}
                        </div>

                    </div>


                    {/* =========================
                        RIGHT PANELS
                    ========================== */}
                    <div className="cap-right">

                        {coreServices.map((service, index) => (
                            <article
                                key={service.number}
                                ref={(element) => {
                                    panelsRef.current[index] = element;
                                }}
                                data-index={index}
                                className={`
                                    cap-panel
                                    ${service.type === "dark" ? "cap-dark" : ""}
                                    ${service.type === "blue" ? "cap-blue" : ""}
                                    ${index === activeServiceIndex ? "active" : ""}
                                `}
                                onMouseMove={(event) => handleMouseMove(event, index)}
                                onMouseLeave={() => handleMouseLeave(index)}
                            >

                                {/* Mouse spotlight */}
                                <div className="cap-light" />

                                {/* Decorative rings */}
                                {service.type !== "blue" && (
                                    <div className="cap-circle" />
                                )}


                                {/* =====================
                                    BROWSER VISUAL
                                ====================== */}
                                {service.type === "browser" && (
                                    <div className="cap-browser">
                                        <div className="cap-browser-top">
                                            <i />
                                            <i />
                                            <i />
                                            <div className="cap-browser-address">princeac.com</div>
                                        </div>

                                        <div className="cap-browser-body">
                                            <div className="cap-browser-sidebar">
                                                <span />
                                                <span />
                                                <span />
                                                <span />
                                            </div>

                                            <div className="cap-browser-main">
                                                <div className="cap-ui-line blue" />
                                                <div className="cap-ui-line long" />
                                                <div className="cap-ui-line short" />

                                                <div className="cap-mini-grid">
                                                    <div><span /></div>
                                                    <div><span /></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}


                                {/* =====================
                                    DASHBOARD VISUAL
                                ====================== */}
                                {service.type === "dashboard" && (
                                    <div className="cap-dashboard">
                                        <div className="cap-dash-top">
                                            <p>HVAC PERFORMANCE</p>
                                            <span>LIVE</span>
                                        </div>

                                        <div className="cap-dash-value">+40% SAVINGS</div>

                                        <div className="cap-chart">
                                            {[30, 48, 40, 72, 57, 90, 75].map((height, barIndex) => (
                                                <i
                                                    key={barIndex}
                                                    style={{ height: `${height}%` }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}


                                {/* =====================
                                    AI VISUAL
                                ====================== */}
                                {service.type === "blue" && (
                                    <div className="cap-ai-scene">
                                        <div className="cap-ai-orbit orbit-one">
                                            <div className="cap-orbit-dot" />
                                        </div>

                                        <div className="cap-ai-orbit orbit-two">
                                            <div className="cap-orbit-dot" />
                                        </div>

                                        <div className="cap-ai-core">
                                            <span>HVAC</span>
                                            <small>ACTIVE</small>
                                        </div>

                                        <div className="cap-ai-chip chip-one">AIRFLOW</div>
                                        <div className="cap-ai-chip chip-two">BALANCE</div>
                                    </div>
                                )}


                                {/* =====================
                                    PANEL CONTENT
                                ====================== */}
                                <div className="cap-panel-inner">
                                    <div className="cap-panel-top">
                                        <span>
                                            {service.number} / {service.step}
                                        </span>

                                        <div className="cap-icon">
                                            {service.icon}
                                        </div>
                                    </div>

                                    <div className="cap-content">
                                        <small>{service.label}</small>
                                        <h3>{service.title}</h3>
                                        <p>{service.description}</p>

                                        <div className="cap-tags">
                                            {service.tags.map((tag) => (
                                                <span key={tag}>{tag}</span>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        className="cap-arrow"
                                        aria-label={`Explore ${service.name}`}
                                        onClick={handleBookClick}
                                    >
                                        ↗
                                    </button>
                                </div>

                            </article>
                        ))}

                    </div>

                </div>
            </section>

            {/* FLOATING SIDE SCROLL NAV */}
            <div className={`scroll-nav ${isNavVisible ? 'visible' : ''}`}>
                {coreServices.map((_, dotIdx) => (
                    <div
                        key={dotIdx}
                        className={`scroll-dot ${activeServiceIndex === dotIdx ? 'active' : ''}`}
                        onClick={() => handleDotClick(dotIdx)}
                    ></div>
                ))}
            </div>


            {/* =====================================
                3. 4-STEP HVAC WORKFLOW ROADMAP (HORIZONTAL ZIG-ZAG TIMELINE)
               ===================================== */}
            <section className="workflow-roadmap-section">
                <div className="section-container">
                    
                    <div className="section-header-block text-center">
                        <span className="section-kicker">precision execution</span>
                        <h2>our 4-step hvac commissioning process</h2>
                        <p>from initial heat load audit to final ISO compliance handover.</p>
                    </div>

                    <div className="hz-zigzag-wrapper">
                        {/* Central Horizontal Axis Line */}
                        <div className="hz-axis-line">
                            <div className="hz-axis-glow" />
                        </div>

                        <div className="hz-zigzag-timeline">
                            {workflowSteps.map((stepItem, idx) => {
                                const isTop = idx % 2 === 0;
                                return (
                                    <div 
                                        key={idx} 
                                        className={`hz-timeline-node ${isTop ? 'node-top' : 'node-bottom'}`}
                                    >
                                        {/* Card Box */}
                                        <div className="hz-card-box">
                                            <div className="hz-card-top-bar">
                                                <span className="hz-step-badge">STEP {stepItem.step}</span>
                                                <div className="hz-icon-circle">{stepItem.icon}</div>
                                            </div>
                                            <h4 className="hz-card-title">{stepItem.title}</h4>
                                            <p className="hz-card-desc">{stepItem.desc}</p>
                                        </div>

                                        {/* Vertical Connector Stem */}
                                        <div className="hz-connector-stem">
                                            <div className="hz-stem-line" />
                                        </div>

                                        {/* Central Node Dot on Axis */}
                                        <div className="hz-axis-dot">
                                            <span className="hz-dot-inner">{stepItem.step}</span>
                                            <div className="hz-dot-halo" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                </div>
            </section>


            {/* =====================================
                4. QUALITY & ISO COMMISSIONING HIGHLIGHT (FULL WIDTH BANNER)
               ===================================== */}
            <section className="commissioning-highlight-section">
                <div className="comm-full-container">
                    <div className="highlight-split-box">
                        
                        <div className="highlight-left-content">
                            <span className="comm-badge">hvac commissioning & quality audit</span>
                            <h2>certified system testing & performance optimization</h2>
                            <p>
                                we ensure every system is thoroughly tested and commissioned to deliver maximum efficiency, safety, and long-term performance.
                            </p>

                            <div className="check-grid-2">
                                <div className="check-item"><Check size={18} color="#10B981" /> <span>CFM air volume balancing</span></div>
                                <div className="check-item"><Check size={18} color="#10B981" /> <span>static pressure testing</span></div>
                                <div className="check-item"><Check size={18} color="#10B981" /> <span>refrigerant mass balance</span></div>
                                <div className="check-item"><Check size={18} color="#10B981" /> <span>thermal imaging audit</span></div>
                            </div>

                            <button className="btn-comm-book" onClick={handleBookClick}>
                                <span>request commissioning audit</span>
                                <ArrowRight size={16} />
                            </button>
                        </div>

                        <div className="highlight-right-metrics">
                            <div className="metric-card">
                                <Gauge size={28} color="#0757D5" />
                                <div>
                                    <strong>+40% energy efficiency</strong>
                                    <span>optimized compressor thermal load</span>
                                </div>
                            </div>

                            <div className="metric-card">
                                <Activity size={28} color="#10B981" />
                                <div>
                                    <strong>zero pressure drops</strong>
                                    <span>custom duct louver balancing</span>
                                </div>
                            </div>

                            <div className="metric-card">
                                <ShieldCheck size={28} color="#F59E0B" />
                                <div>
                                    <strong>100% iso compliance</strong>
                                    <span>safety & refrigerant leak verification</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>


            {/* =====================================
                5. REPAIR, AMC & GENUINE SPARE PARTS (3-COLUMN GRID)
               ===================================== */}
            <section className="repair-spare-section">
                <div className="section-container">
                    
                    <div className="section-header-block text-center">
                        <span className="section-kicker">maintenance & parts</span>
                        <h2>residential repair & genuine spare parts</h2>
                        <p>reliable repairs, comprehensive AMC packages, and original OEM replacement components at competitive prices.</p>
                    </div>

                    <div className="repair-grid-3">
                        {repairServices.map((rItem, rIdx) => (
                            <div key={rIdx} className="repair-card-item">
                                <div className="r-icon-box">{rItem.icon}</div>
                                <h3>{rItem.title}</h3>
                                <p>{rItem.desc}</p>
                                <button className="btn-r-link" onClick={handleBookClick}>
                                    <span>inquire details</span>
                                    <ArrowRight size={14} />
                                </button>
                            </div>
                        ))}
                    </div>

                </div>
            </section>


            {/* =====================================
                6. FAQ ACCORDION SECTION
               ===================================== */}
            <section className="services-faq-section">
                <div className="section-container">
                    
                    <div className="section-header-block text-center">
                        <span className="section-kicker">frequently asked questions</span>
                        <h2>hvac service insights & specifications</h2>
                    </div>

                    <div className="faq-accordion-wrap">
                        {faqItems.map((faq, fIdx) => (
                            <div 
                                key={fIdx} 
                                className={`faq-accordion-item ${activeFaq === fIdx ? 'active' : ''}`}
                                onClick={() => toggleFaq(fIdx)}
                            >
                                <div className="faq-question">
                                    <h3>{faq.q}</h3>
                                    <ChevronDown size={20} className="faq-chevron" />
                                </div>
                                {activeFaq === fIdx && (
                                    <div className="faq-answer">
                                        <p>{faq.a}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                </div>
            </section>


            {/* =====================================
                7. HIGH-IMPACT FINAL CTA BANNER
               ===================================== */}
            <section className="services-cta-banner">
                <div className="cta-banner-content">
                    <span className="cta-badge">24/7 rapid hvac dispatch</span>
                    <h2>ready to book your hvac installation or inspection?</h2>
                    <p>contact our master HVAC engineering team in Rajkot for immediate site survey, system commissioning, or breakdown repairs.</p>
                    <button className="btn-cta-submit" onClick={handleBookClick}>
                        <Sparkles size={18} />
                        <span>{user ? 'schedule service inspection now' : 'log in & book service 🔒'}</span>
                    </button>
                </div>
            </section>


            {/* LOGIN POPUP MODAL */}
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                title="LOGIN TO BOOK SERVICE"
                onSuccess={() => navigate('/book-service')}
            />

        </div>
    );
}
