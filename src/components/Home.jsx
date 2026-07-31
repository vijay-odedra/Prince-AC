import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAnimate } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';

import './Home.css';
import './Auth.css';

// ==========================================
// 1. HERO & AC TECHNOLOGY EXPERIENCE SECTION
// ==========================================
function AcTechnologyExperience() {
    const flyingACRef = useRef(null);
    const heroContentRef = useRef(null);
    const partsSectionRef = useRef(null);
    const partsTitleRef = useRef(null);
    const partsStageRef = useRef(null);
    const ringsRef = useRef(null);
    const centerGlowRef = useRef(null);
    const centerInfoRef = useRef(null);
    const progressBarRef = useRef(null);
    const typingTextRef = useRef(null);
    const partRefs = useRef([]);

    const typingStartedRef = useRef(false);
    const typingTimerRef = useRef(null);

    // TITLE & DESCRIPTION SCRIPTING ANIMATION STATE
    const [titleLine1, setTitleLine1] = useState("");
    const [titleLine2, setTitleLine2] = useState("");
    const [descText, setDescText] = useState("");
    const [activeStage, setActiveStage] = useState(1); // 1: line1, 2: line2, 3: desc, 4: complete
    const [parallax, setParallax] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        const x = ((clientX / innerWidth) - 0.5) * 14;
        const y = ((clientY / innerHeight) - 0.5) * 14;
        setParallax({ x, y });
    };

    const handleMouseLeave = () => {
        setParallax({ x: 0, y: 0 });
    };

    useEffect(() => {
        const text1 = "Cooling That";
        const text2 = "Works Smarter.";
        const fullDesc = "Precision climate engineering delivering powerful cooling, intelligent airflow, and 100% genuine component care.";
        
        let i = 0;
        let j = 0;
        let k = 0;
        let timer2 = null;
        let timer3 = null;

        const timer1 = setInterval(() => {
            if (i < text1.length) {
                i++;
                setTitleLine1(text1.slice(0, i));
            } else {
                clearInterval(timer1);
                setActiveStage(2);
                timer2 = setInterval(() => {
                    if (j < text2.length) {
                        j++;
                        setTitleLine2(text2.slice(0, j));
                    } else {
                        clearInterval(timer2);
                        setActiveStage(3);
                        timer3 = setInterval(() => {
                            if (k < fullDesc.length) {
                                k++;
                                setDescText(fullDesc.slice(0, k));
                            } else {
                                clearInterval(timer3);
                                setActiveStage(4);
                            }
                        }, 22);
                    }
                }, 50);
            }
        }, 50);

        return () => {
            clearInterval(timer1);
            if (timer2) clearInterval(timer2);
            if (timer3) clearInterval(timer3);
        };
    }, []);

    const positions = [
        { x: -500, y: -125, z: 30, r: -8, rx: 22, ry: -28 },
        { x: -330, y: -245, z: 80, r: -5, rx: -18, ry: 24 },
        { x: -100, y: -285, z: 125, r: -2, rx: 28, ry: -14 },
        { x: 155, y: -270, z: 110, r: 4, rx: -24, ry: 18 },
        { x: 420, y: -175, z: 60, r: 8, rx: 18, ry: -22 },
        { x: 500, y: 115, z: 30, r: -8, rx: -22, ry: 28 },
        { x: 330, y: 245, z: 80, r: -5, rx: 25, ry: -18 },
        { x: 70, y: 290, z: 125, r: 2, rx: -28, ry: 14 },
        { x: -210, y: 265, z: 100, r: 5, rx: 24, ry: -20 },
        { x: -440, y: 145, z: 50, r: 8, rx: -18, ry: 25 }
    ];

    const partsData = [
        { id: "part1", name: "AC Copper Coil", desc: "High efficiency heat transfer", src: "/images/1.jpeg", alt: "AC Spare Part" },
        { id: "part2", name: "Run Capacitor", desc: "Heavy duty motor start & run", src: "/images/ac-capacitor.png", alt: "AC Capacitor" },
        { id: "part3", name: "Rotary Compressor", desc: "High torque chilling engine", src: "/images/ac-compressor.png", alt: "AC Compressor" },
        { id: "part4", name: "Power Contactor", desc: "Surge-protected heavy relay", src: "/images/ac-contactor.png", alt: "AC Contactor" },
        { id: "part5", name: "Electrical Wiring", desc: "Fire-retardant copper harness", src: "/images/ac-electrical-components.png", alt: "AC Electrical Components" },
        { id: "part6", name: "Air Filter", desc: "Anti-bacterial micro filtration", src: "/images/ac-filter.png", alt: "AC Filter" },
        { id: "part7", name: "Blower Motor", desc: "Whisper-quiet airflow drive", src: "/images/ac-motor.png", alt: "AC Motor" },
        { id: "part8", name: "Inverter PCB Board", desc: "Smart PID climate control logic", src: "/images/ac-pcb-board.png", alt: "AC PCB Board" },
        { id: "part9", name: "Refrigerant Valves", desc: "R32/R410a precision brass fittings", src: "/images/ac-refrigerant-accessories.png", alt: "AC Refrigerant Accessories" },
        { id: "part10", name: "Thermal Sensor", desc: "Digital micro-temp monitoring", src: "/images/ac-sensor.png", alt: "AC Sensor" }
    ];

    useEffect(() => {
        const clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
        const range = (val, start, end) => clamp((val - start) / (end - start));
        const lerp = (start, end, amount) => start + (end - start) * amount;
        const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
        const ease = (t) => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
        const backEase = (t) => {
            t = clamp(t);
            const c1 = 1.70158;
            const c3 = c1 + 1;
            return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        };

        const distanceScale = () => {
            const w = window.innerWidth;
            if (w <= 450) return 0.35;
            if (w <= 760) return 0.49;
            if (w <= 1000) return 0.68;
            if (w <= 1250) return 0.84;
            return 1;
        };

        const startTyping = () => {
            if (typingStartedRef.current || !typingTextRef.current) return;
            typingStartedRef.current = true;
            typingTextRef.current.innerHTML = "";
            let i = 0;
            const typingMessage = "Technology\nFrom The Inside.";

            const typeNext = () => {
                if (!typingTextRef.current) return;
                if (i >= typingMessage.length) return;
                const char = typingMessage[i++];
                typingTextRef.current.innerHTML += char === "\n" ? "<br>" : char;
                const delay = char === "." ? 260 : char === " " ? 45 : 68;
                typingTimerRef.current = setTimeout(typeNext, delay);
            };
            typeNext();
        };

        const resetTyping = () => {
            if (typingStartedRef.current) {
                typingStartedRef.current = false;
                if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
                if (typingTextRef.current) typingTextRef.current.innerHTML = "";
            }
        };

        let ticking = false;

        const update = () => {
            const scroll = window.scrollY;
            const vh = window.innerHeight;

            /* HERO AC TRAVEL */
            const travel = ease(range(scroll, 0, vh));
            let startX = 74;
            let startY = 50;

            if (window.innerWidth <= 760) {
                startX = 66;
                startY = 79;
            }

            const acX = lerp(startX, 50, travel);
            const acY = lerp(startY, 55, travel);

            const heroRY = Math.sin(travel * Math.PI) * 18;
            const heroRX = Math.sin(travel * Math.PI) * -6;

            /* HERO CONTENT */
            const heroMove = smooth(range(travel, 0.10, 1));
            if (heroContentRef.current) {
                heroContentRef.current.style.transform = `
                    translate3d(${lerp(0, -55, heroMove)}px, ${lerp(0, -28, heroMove)}px, 0)
                    scale(${lerp(1, 0.96, heroMove)})
                `;
                heroContentRef.current.style.opacity = 1 - smooth(range(travel, 0.67, 1));
            }

            /* SECTION PROGRESS */
            if (!partsSectionRef.current) return;
            const rect = partsSectionRef.current.getBoundingClientRect();
            const length = partsSectionRef.current.offsetHeight - vh;
            const p = clamp(-rect.top / length);

            if (progressBarRef.current) {
                progressBarRef.current.style.height = `${p * 100}%`;
            }

            /* TITLE TIMELINE */
            const titleEnter = smooth(range(p, 0.01, 0.09));
            const titleHide = smooth(range(p, 0.14, 0.22));
            const titleReturn = smooth(range(p, 0.90, 0.98));

            let titleOpacity = titleEnter * (1 - titleHide);
            let titleY = lerp(-25, 0, titleEnter);

            if (p > 0.14) {
                titleY = lerp(0, -35, titleHide);
            }
            if (p > 0.90) {
                titleOpacity = titleReturn;
                titleY = lerp(25, 0, titleReturn);
            }

            if (partsTitleRef.current) {
                partsTitleRef.current.style.opacity = titleOpacity;
                partsTitleRef.current.style.transform = `
                    translateX(-50%)
                    translateY(${titleY}px)
                    scale(${lerp(0.96, 1, titleOpacity)})
                `;
            }

            /* PART OPENING */
            const open = ease(range(p, 0.20, 0.43));
            const rotationZone = p >= 0.42 && p <= 0.75;

            partRefs.current.forEach((part) => {
                if (part) {
                    if (rotationZone) {
                        part.classList.add("rotation-active");
                    } else {
                        part.classList.remove("rotation-active");
                    }
                }
            });

            /* CLOSING */
            const close = ease(range(p, 0.75, 0.91));

            /* MAIN AC */
            let acScale = lerp(1, 0.92, travel);
            let acOpacity = 1;
            let acRX = heroRX;
            let acRY = heroRY;

            if (scroll >= vh) {
                acScale = lerp(0.92, 0.48, open);
                acOpacity = lerp(1, 0.15, open);
                acRX = lerp(0, -3, open);
                acRY = Math.sin(open * Math.PI) * 8;
            }

            if (p >= 0.75) {
                acScale = lerp(0.48, 1, close);
                acOpacity = lerp(0.15, 1, close);
                acRX = lerp(-3, 0, close);
                acRY = lerp(8, 0, close);
            }

            // Hide flying AC when user scrolls past parts section
            if (rect.bottom < vh * 0.5) {
                acOpacity = 0;
            }

            if (flyingACRef.current) {
                flyingACRef.current.style.left = `${acX}%`;
                flyingACRef.current.style.top = `${acY}%`;
                flyingACRef.current.style.opacity = acOpacity;
                flyingACRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${acScale})
                `;
            }

            /* PART VISIBILITY */
            const fadeIn = smooth(range(p, 0.20, 0.29));
            const fadeOut = smooth(range(p, 0.82, 0.92));
            const opacity = fadeIn * (1 - fadeOut);
            const dist = distanceScale();

            partRefs.current.forEach((part, index) => {
                if (!part) return;
                const target = positions[index];
                const delay = index * 0.006;

                let local = backEase(range(p, 0.20 + delay, 0.43 + delay));

                if (p >= 0.75) {
                    local = 1 - ease(range(p, 0.75 + delay * 0.15, 0.90 + delay * 0.15));
                }

                local = clamp(local, 0, 1.06);

                const x = lerp(0, target.x * dist, local);
                const y = lerp(0, target.y * dist, local);
                const z = lerp(-130, target.z, local);

                const rx = lerp(0, target.rx || 15, clamp(local));
                const ry = lerp(0, target.ry || -15, clamp(local));
                const rz = lerp(0, target.r * 2.5, clamp(local));
                const partScale = lerp(0.85, 1, clamp(local));

                part.style.opacity = opacity;
                part.style.transform = `
                    translate(-50%, -50%)
                    translate3d(${x}px, ${y}px, ${z}px)
                    rotateX(${rx}deg)
                    rotateY(${ry}deg)
                    rotateZ(${rz}deg)
                    scale(${partScale})
                `;
            });

            /* STAGE 3D PERSPECTIVE & ORBIT TILT */
            const stageRotX = lerp(14, -10, ease(range(p, 0.22, 0.78)));
            const stageRotY = lerp(-18, 22, ease(range(p, 0.22, 0.78)));

            if (partsStageRef.current) {
                partsStageRef.current.style.transform = `
                    translate(-50%, -50%)
                    perspective(1100px)
                    rotateX(${stageRotX}deg)
                    rotateY(${stageRotY}deg)
                `;
            }

            /* RINGS */
            const ringIn = smooth(range(p, 0.28, 0.43));
            const ringOut = smooth(range(p, 0.74, 0.86));

            if (ringsRef.current) {
                ringsRef.current.style.opacity = ringIn * (1 - ringOut);
                ringsRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${lerp(0.7, 1, ringIn)})
                `;
            }

            /* CENTER GLOW */
            let glowAmount = open;
            if (p >= 0.75) {
                glowAmount = 1 - close;
            }

            if (centerGlowRef.current) {
                centerGlowRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${lerp(0.70, 1.28, glowAmount)})
                `;
            }

            /* CENTER INFO */
            const infoIn = smooth(range(p, 0.44, 0.50));
            const infoOut = smooth(range(p, 0.68, 0.75));

            if (centerInfoRef.current) {
                centerInfoRef.current.style.opacity = infoIn * (1 - infoOut);

                if (infoIn > 0.12) {
                    startTyping();
                } else if (p < 0.2) {
                    resetTyping();
                }

                centerInfoRef.current.style.transform = `
                    translate(-50%, -50%)
                    translateY(${lerp(18, 0, infoIn)}px)
                    scale(${lerp(0.82, 1, infoIn)})
                `;
            }
        };

        const requestUpdate = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                update();
                ticking = false;
            });
        };

        window.addEventListener("scroll", requestUpdate, { passive: true });
        window.addEventListener("resize", requestUpdate);

        update();

        return () => {
            window.removeEventListener("scroll", requestUpdate);
            window.removeEventListener("resize", requestUpdate);
            if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        };
    }, []);

    const handleExploreClick = () => {
        window.scrollTo({
            top: window.innerHeight * 1.25,
            behavior: 'smooth'
        });
    };

    return (
        <>
            {/* HERO SECTION */}
            <section
                className="hero"
                id="hero"
            >
                <div className="hero-grid"></div>
                <div className="hero-glow"></div>
                <div className="hero-circle"></div>
                <div className="hero-dot one"></div>
                <div className="hero-dot two"></div>

                <div
                    className="hero-content"
                    id="heroContent"
                    ref={heroContentRef}
                >
                    <div className="hero-label">
                        <div className="label-rotating-ring">
                            <svg viewBox="0 0 100 100" className="label-ring-svg">
                                <circle cx="50" cy="50" r="42" className="label-ring-circle" />
                                <circle cx="50" cy="50" r="4" className="label-ring-dot" />
                            </svg>
                        </div>
                        <span className="label-pulse-dot"></span>
                        Intelligent Climate Engineering
                    </div>

                    <h1 className="hero-title">
                        <span className="title-line">
                            <span className="title-word">{titleLine1}</span>
                            {activeStage === 1 && <span className="title-cursor"></span>}
                        </span>
                        <span className="title-line title-accent">
                            <span className="title-word">{titleLine2}</span>
                            {activeStage === 2 && <span className="title-cursor"></span>}
                        </span>
                    </h1>

                    <p className="hero-description">
                        <span>{descText}</span>
                        {activeStage === 3 && <span className="title-cursor desc-cursor"></span>}
                    </p>

                    <div className={`hero-features ${activeStage >= 3 ? 'active-reveal' : ''}`}>
                        <div className="hero-feature">
                            <div className="feature-dot"></div> Powerful Cooling
                        </div>
                        <div className="hero-feature">
                            <div className="feature-dot"></div> Intelligent Airflow
                        </div>
                        <div className="hero-feature">
                            <div className="feature-dot"></div> Energy Efficient
                        </div>
                        <div className="hero-feature">
                            <div className="feature-dot"></div> Genuine Spare Parts
                        </div>
                    </div>

                    <div className={`hero-stats ${activeStage >= 3 ? 'active-reveal' : ''}`}>
                        <div className="hero-stat">
                            <strong>100%</strong>
                            <span>Genuine Parts</span>
                        </div>
                        <div className="hero-stat">
                            <strong>10+</strong>
                            <span>Core Components</span>
                        </div>
                        <div className="hero-stat">
                            <strong>24/7</strong>
                            <span>Cooling Comfort</span>
                        </div>
                    </div>

                    <div className={`hero-buttons-wrap ${activeStage >= 3 ? 'active-reveal' : ''}`}>
                        <Link to="/about" className="hero-button primary-hero-btn">
                            <span>About Us</span>
                            <svg className="hero-btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 12h14"></path>
                                <path d="M12 5l7 7-7 7"></path>
                            </svg>
                        </Link>
                        <Link to="/book-service" className="hero-button secondary-hero-btn">
                            <span>Book AC Service</span>
                            <svg className="hero-btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            </svg>
                        </Link>
                    </div>
                </div>
            </section>

            {/* FLYING MAIN AC */}
            <div className="flying-ac" id="flyingAC" ref={flyingACRef}>
                <img src="/images/ac-main.png" alt="Air Conditioner" />
            </div>

            {/* PARTS SECTION */}
            <section className="parts-section" id="partsSection" ref={partsSectionRef}>
                <div className="parts-sticky">
                    <div className="parts-grid"></div>
                    <div className="bg-word">AIRFLOW</div>
                    <div className="center-glow" id="centerGlow" ref={centerGlowRef}></div>

                    <div className="rings" id="rings" ref={ringsRef}>
                        <div className="ring-dot"></div>
                        <div className="parts-radar-outer"></div>
                        <div className="parts-radar-inner"></div>
                        <div className="hologram-ring-3d"></div>
                        <div className="hologram-ring-3d secondary"></div>
                    </div>

                    <div className="parts-title" id="partsTitle" ref={partsTitleRef}>
                        <div className="parts-title-small">
                            Inside The Technology
                        </div>
                        <h2>Every Detail. Engineered.</h2>
                        <div className="parts-tech-badges">
                            <span className="tech-badge"><span className="badge-bullet"></span> 100% Genuine OEM</span>
                            <span className="tech-badge"><span className="badge-bullet"></span> Precision Airflow</span>
                            <span className="tech-badge"><span className="badge-bullet"></span> Smart Inverter PCB</span>
                            <span className="tech-badge"><span className="badge-bullet"></span> Thermal Sensors</span>
                        </div>
                    </div>

                    <div className="parts-stage" id="partsStage" ref={partsStageRef}>
                        {partsData.map((part, index) => (
                            <div
                                className="part"
                                id={part.id}
                                key={part.id}
                                ref={(el) => (partRefs.current[index] = el)}
                            >
                                <div className="part-inner">
                                    <img src={part.src} alt={part.alt} />
                                    <div className="part-hover-card">
                                        <div className="part-card-title">{part.name}</div>
                                        <div className="part-card-desc">{part.desc}</div>
                                        <div className="part-card-tag">100% Genuine Component</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="center-info" id="centerInfo" ref={centerInfoRef}>
                        <div className="center-info-line"></div>
                        <span>Precision Engineering</span>
                        <h3>
                            <span className="typing-text" id="typingText" ref={typingTextRef}></span>
                            <span className="typing-cursor"></span>
                        </h3>
                    </div>

                    <div className="progress">
                        <div className="progress-bar" id="progressBar" ref={progressBarRef}></div>
                    </div>
                </div>
            </section>
        </>
    );
}

// ==========================================
// UNIQUE INTERACTIVE MOSAIC SERVICES SECTION
// ==========================================
function MosaicServicesSection() {
    const handleBlockMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        e.currentTarget.style.setProperty('--x', `${x}px`);
        e.currentTarget.style.setProperty('--y', `${y}px`);
    };

    const handleCardClick = () => {
        window.location.href = '/services';
    };

    return (
        <section className="mosaic-services-section">
            <div className="mosaic-wrapper">
                {/* HEADER */}
                <header className="mosaic-header">
                    <div>
                        <div className="mosaic-small-title">PRINCE AC CAPABILITIES</div>
                        <h2 className="mosaic-title">
                            COOLING SERVICES &<br />
                            HVAC SOLUTIONS
                        </h2>
                    </div>
                    <p className="mosaic-description">
                        Engineering precision, advanced HVAC technology, and 24/7 climate solutions across Gujarat.
                    </p>
                </header>

                {/* MOSAIC GRID */}
                <div className="mosaic">
                    
                    {/* BLOCK 01 */}
                    <div 
                        className="block block-a"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="vertical-word">COOLING</div>
                        <span className="index">01 / CORE SYSTEMS</span>

                        <div>
                            <h2>VRF & CENTRAL<br />HVAC PLANTS</h2>
                            <p>
                                Multi-split VRV platforms & commercial chiller plant installations.
                            </p>
                        </div>

                        <div className="circle-button" aria-label="Explore VRF Systems">
                            <ArrowUpRight className="arrow-icon" size={36} strokeWidth={2.2} />
                        </div>
                    </div>

                    {/* BLOCK 02 */}
                    <div 
                        className="block block-b"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="b-index">02</div>
                        
                        <div className="b-content">
                            <span>RAPID RESPONSE</span>
                            <h2>24/7 Rapid AC Repair</h2>
                            <p>
                                Emergency diagnostics, PCB circuit fix & gas leak refilling.
                            </p>
                        </div>

                        <div className="b-side">
                            <div className="cross"></div>
                            <span>Explore</span>
                        </div>
                    </div>

                    {/* BLOCK 03 */}
                    <div 
                        className="block block-c"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="block-c-top">
                            <span className="index">03 / MAINTENANCE</span>
                            <span className="symbol">+</span>
                        </div>

                        <div>
                            <h2>ANNUAL AMC<br />CARE PACKAGES</h2>
                            <p>
                                Foam-jet filter washing & 365-day breakdown protection.
                            </p>
                        </div>
                    </div>

                    {/* BLOCK 04 */}
                    <div 
                        className="block block-d"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="d-main">
                            <span className="index">04 / GENUINE PARTS</span>
                            <div>
                                <h2>OEM Genuine<br />Spare Parts</h2>
                                <p>
                                    Factory compressors, copper coils & digital thermostats.
                                </p>
                            </div>
                        </div>

                        <div className="d-line">
                            <span>PRECISION / WARRANTY</span>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}

// ==========================================
// 2. AC BRANDS SECTION
// ==========================================
const NO_CLIP = "polygon(0 0, 100% 0, 100% 100%, 0% 100%)";
const BOTTOM_RIGHT_CLIP = "polygon(0 0, 100% 0, 0 0, 0% 100%)";
const TOP_RIGHT_CLIP = "polygon(0 0, 0 100%, 100% 100%, 0% 100%)";
const BOTTOM_LEFT_CLIP = "polygon(100% 100%, 100% 0, 100% 100%, 0 100%)";
const TOP_LEFT_CLIP = "polygon(0 0, 100% 0, 100% 100%, 100% 0)";

const ENTRANCE_KEYFRAMES = {
  left: [BOTTOM_RIGHT_CLIP, NO_CLIP],
  bottom: [BOTTOM_RIGHT_CLIP, NO_CLIP],
  top: [BOTTOM_RIGHT_CLIP, NO_CLIP],
  right: [TOP_LEFT_CLIP, NO_CLIP],
};

const EXIT_KEYFRAMES = {
  left: [NO_CLIP, TOP_RIGHT_CLIP],
  bottom: [NO_CLIP, TOP_RIGHT_CLIP],
  top: [NO_CLIP, TOP_RIGHT_CLIP],
  right: [NO_CLIP, BOTTOM_LEFT_CLIP],
};

function BrandLogo({ brand, colored }) {
  switch (brand) {
    case "voltas":
      return (
        <div className="flex items-center gap-1 font-extrabold tracking-tight text-xl sm:text-2xl italic">
          <span className={colored ? "text-[#00529B]" : "text-neutral-300"}>VOLTAS</span>
        </div>
      );
    case "daikin":
      return (
        <div className="flex items-center gap-2 font-black tracking-tighter text-xl sm:text-2xl">
          <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none">
            <path d="M3 3L21 12L3 21V3Z" fill={colored ? "#00A3E0" : "#A3A3A3"} />
          </svg>
          <span className={colored ? "text-[#004B87]" : "text-neutral-300"}>DAIKIN</span>
        </div>
      );
    case "bluestar":
      return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded font-bold text-sm sm:text-base border ${colored ? "bg-[#0033A0] text-white border-[#0033A0]" : "bg-neutral-800 text-neutral-300 border-neutral-700"}`}>
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
          <span>BLUE STAR</span>
        </div>
      );
    case "lg":
      return (
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm border-2 ${colored ? "bg-[#A50034] text-white border-[#A50034]" : "bg-neutral-700 text-neutral-200 border-neutral-600"}`}>
            LG
          </div>
          <span className={`font-black text-xl sm:text-2xl ${colored ? "text-[#6C6D70]" : "text-neutral-300"}`}>LG</span>
        </div>
      );
    case "samsung":
      return <span className={`font-black tracking-widest text-xl sm:text-2xl ${colored ? "text-[#1428A0]" : "text-neutral-300"}`}>SAMSUNG</span>;
    case "panasonic":
      return <span className={`font-extrabold tracking-tight text-xl sm:text-2xl ${colored ? "text-[#004098]" : "text-neutral-300"}`}>Panasonic</span>;
    case "hitachi":
      return (
        <div className="flex flex-col items-center">
          <span className={`font-black tracking-tighter text-xl sm:text-2xl uppercase ${colored ? "text-black" : "text-neutral-300"}`}>HITACHI</span>
          {colored && <div className="h-0.5 w-full bg-[#CC0000] mt-0.5"></div>}
        </div>
      );
    case "carrier":
      return (
        <div className={`px-4 py-1.5 rounded-full font-serif italic font-bold text-lg sm:text-xl border ${colored ? "bg-[#003876] text-white border-[#003876]" : "bg-neutral-800 text-neutral-300 border-neutral-700"}`}>
          Carrier
        </div>
      );
    case "general":
      return (
        <div className="flex items-center gap-1.5">
          <div className={`w-4 h-4 rounded-full border-2 ${colored ? "border-[#E30613] bg-[#E30613]" : "border-neutral-400"}`} />
          <span className={`font-black tracking-wider text-lg sm:text-xl ${colored ? "text-[#E30613]" : "text-neutral-300"}`}>GENERAL</span>
        </div>
      );
    case "mitsubishielectric":
      return (
        <div className="flex flex-col items-center text-center">
          <div className="flex gap-0.5 mb-1">
            <div className={`w-3 h-3 rotate-45 ${colored ? "bg-[#ED1C24]" : "bg-neutral-400"}`} />
            <div className={`w-3 h-3 rotate-45 ${colored ? "bg-[#ED1C24]" : "bg-neutral-400"}`} />
          </div>
          <span className={`font-bold text-xs sm:text-sm tracking-tight ${colored ? "text-black" : "text-neutral-300"}`}>MITSUBISHI ELECTRIC</span>
        </div>
      );
    case "mitsubishiheavy":
      return (
        <div className="flex flex-col items-center text-center">
          <div className="flex gap-0.5 mb-1">
            <div className={`w-3 h-3 rotate-45 ${colored ? "bg-[#ED1C24]" : "bg-neutral-400"}`} />
          </div>
          <span className={`font-bold text-[10px] sm:text-xs tracking-tighter ${colored ? "text-black" : "text-neutral-300"}`}>MITSUBISHI HEAVY</span>
        </div>
      );
    case "lloyd":
      return (
        <div className={`px-3 py-1 rounded font-black tracking-widest text-sm sm:text-base border ${colored ? "bg-[#002060] text-white border-[#002060]" : "bg-neutral-800 text-neutral-300 border-neutral-700"}`}>
          LLOYD
        </div>
      );
    case "godrej":
      return <span className={`font-serif italic font-extrabold text-2xl sm:text-3xl ${colored ? "text-[#C8102E]" : "text-neutral-300"}`}>Godrej</span>;
    case "haier":
      return <span className={`font-black text-xl sm:text-2xl tracking-tight ${colored ? "text-[#005BAC]" : "text-neutral-300"}`}>Haier</span>;
    case "whirlpool":
      return (
        <div className="flex items-center gap-1">
          <span className={`font-extrabold text-xl sm:text-2xl ${colored ? "text-[#00205B]" : "text-neutral-300"}`}>Whirlpool</span>
          {colored && <div className="w-3 h-3 rounded-full border-2 border-[#FDB913]" />}
        </div>
      );
    case "croma":
      return <span className={`font-medium tracking-tight text-xl sm:text-2xl lowercase ${colored ? "text-[#00A896]" : "text-neutral-300"}`}>cromā</span>;
    case "ifb":
      return (
        <div className="flex flex-col items-center">
          <span className={`font-black text-xl sm:text-2xl ${colored ? "text-black" : "text-neutral-300"}`}>IFB</span>
          <span className="text-[9px] uppercase tracking-wider text-neutral-500">Set yourself free</span>
        </div>
      );
    case "tcl":
      return <div className={`px-3 py-1 rounded font-black text-xl sm:text-2xl ${colored ? "bg-[#E2001A] text-white" : "bg-neutral-800 text-neutral-300"}`}>TCL</div>;
    case "hisense":
      return <span className={`font-extrabold tracking-wide text-xl sm:text-2xl ${colored ? "text-[#00A299]" : "text-neutral-300"}`}>Hisense</span>;
    case "midea":
      return (
        <div className="flex items-center gap-1">
          <div className={`w-4 h-4 rounded-full border-2 ${colored ? "border-[#0082C8]" : "border-neutral-400"}`} />
          <span className={`font-bold text-xl sm:text-2xl ${colored ? "text-[#0082C8]" : "text-neutral-300"}`}>Midea</span>
        </div>
      );
    case "gree":
      return <span className={`font-black tracking-wider text-xl sm:text-2xl ${colored ? "text-[#004A99]" : "text-neutral-300"}`}>GREE</span>;
    case "cruise":
      return <span className={`font-black italic text-xl sm:text-2xl ${colored ? "text-[#0B2545]" : "text-neutral-300"}`}>Cruise</span>;
    case "marq":
      return (
        <div className="flex flex-col items-center">
          <span className={`font-black text-xl sm:text-2xl lowercase ${colored ? "text-black" : "text-neutral-300"}`}>
            mar<span className={colored ? "text-[#E30613]" : "text-neutral-300"}>Q</span>
          </span>
          <span className="text-[9px] text-neutral-400">by Flipkart</span>
        </div>
      );
    case "kelvinator":
      return <span className={`font-serif italic font-bold text-lg sm:text-xl ${colored ? "text-[#0055A5]" : "text-neutral-300"}`}>Kelvinator</span>;
    case "onida":
      return <div className={`px-3 py-1 rounded font-black text-lg sm:text-xl ${colored ? "bg-[#E30613] text-white" : "bg-neutral-800 text-neutral-300"}`}>ONIDA</div>;
    case "kenstar":
      return (
        <div className="flex items-center font-black text-lg sm:text-xl">
          <span className={colored ? "text-black" : "text-neutral-300"}>KEN</span>
          <span className={colored ? "text-[#E30613]" : "text-neutral-400"}>STAR</span>
        </div>
      );
    case "supergeneral":
      return (
        <div className={`px-2 py-0.5 rounded border text-center ${colored ? "border-[#0A2540] bg-[#0A2540] text-white" : "border-neutral-700 bg-neutral-800 text-neutral-300"}`}>
          <span className="font-bold text-xs uppercase block">SUPER GENERAL</span>
        </div>
      );
    case "sansui":
      return <span className={`font-black tracking-widest text-lg sm:text-xl ${colored ? "text-[#E40046]" : "text-neutral-300"}`}>SANSUI</span>;
    case "akai":
      return <span className={`font-black text-2xl sm:text-3xl tracking-tighter ${colored ? "text-[#CC0000]" : "text-neutral-300"}`}>AKAI</span>;
    case "fujitsu":
      return <span className={`font-extrabold text-xl sm:text-2xl ${colored ? "text-[#ED1C24]" : "text-neutral-300"}`}>FUJITSU</span>;
    case "sharp":
      return <span className={`font-black tracking-widest text-xl sm:text-2xl ${colored ? "text-[#E60012]" : "text-neutral-300"}`}>SHARP</span>;
    case "bosch":
      return (
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${colored ? "border-black text-black" : "border-neutral-400 text-neutral-400"}`}>
            <div className="w-2 h-2 rounded-full bg-current" />
          </div>
          <span className={`font-black tracking-wider text-xl sm:text-2xl ${colored ? "text-[#E20015]" : "text-neutral-300"}`}>BOSCH</span>
        </div>
      );
    case "electrolux":
      return <span className={`font-bold text-lg sm:text-xl ${colored ? "text-[#011E41]" : "text-neutral-300"}`}>Electrolux</span>;
    case "aux":
      return (
        <div className="flex flex-col items-center">
          <span className={`font-black italic text-xl sm:text-2xl ${colored ? "text-[#004EA2]" : "text-neutral-300"}`}>AUX</span>
          <span className="text-[8px] text-neutral-400 tracking-wider uppercase">Air Conditioner</span>
        </div>
      );
    default:
      return null;
  }
}

function LinkBox({ brand, href }) {
  const [scope, animate] = useAnimate();

  const getNearestSide = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const sortedProximity = [
      { proximity: Math.abs(box.left - e.clientX), side: "left" },
      { proximity: Math.abs(box.right - e.clientX), side: "right" },
      { proximity: Math.abs(box.top - e.clientY), side: "top" },
      { proximity: Math.abs(box.bottom - e.clientY), side: "bottom" },
    ].sort((a, b) => a.proximity - b.proximity);

    return sortedProximity[0].side;
  };

  const handleMouseEnter = (e) => {
    const side = getNearestSide(e);
    animate(scope.current, { clipPath: ENTRANCE_KEYFRAMES[side] }, { duration: 0.3, ease: "easeOut" });
  };

  const handleMouseLeave = (e) => {
    const side = getNearestSide(e);
    animate(scope.current, { clipPath: EXIT_KEYFRAMES[side] }, { duration: 0.3, ease: "easeIn" });
  };

  return (
    <a
      href={href}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative grid h-24 sm:h-28 md:h-32 w-full place-content-center bg-neutral-900 hover:bg-neutral-850 transition-colors select-none group"
    >
      <div className="flex items-center justify-center p-2 opacity-60 group-hover:opacity-90 transition-opacity">
        <BrandLogo brand={brand} colored={false} />
      </div>

      <div
        ref={scope}
        style={{ clipPath: BOTTOM_RIGHT_CLIP }}
        className="absolute inset-0 grid place-content-center bg-white p-3 shadow-md border-neutral-200"
      >
        <BrandLogo brand={brand} colored={true} />
      </div>
    </a>
  );
}

function ACBrandsSection() {
  return (
    <section className="ac-brands-section bg-neutral-950 py-20 px-0 text-white relative border-t border-b border-neutral-800 w-full" id="ac-brands">
      <div className="w-full">
        {/* Main Section Header Centered with Uniform Margin & Padding */}
        <div className="w-full flex justify-center items-center text-center my-12 py-12 px-6">
          <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight max-w-5xl mx-auto text-center" style={{ color: "#ffffff", textAlign: "center", margin: "40px auto", padding: "40px 24px" }}>
            Top AC Brands Serviced & Servicing All Models
          </h2>
        </div>

        {/* 100% Full Width Brands Grid */}
        <div className="w-full divide-y divide-neutral-800 border-y border-neutral-800 shadow-2xl bg-neutral-900">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
            <LinkBox brand="voltas" href="#voltas" />
            <LinkBox brand="daikin" href="#daikin" />
            <LinkBox brand="bluestar" href="#bluestar" />
            <LinkBox brand="lg" href="#lg" />
            <LinkBox brand="samsung" href="#samsung" />
            <LinkBox brand="panasonic" href="#panasonic" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 divide-x divide-neutral-800">
            <LinkBox brand="hitachi" href="#hitachi" />
            <LinkBox brand="carrier" href="#carrier" />
            <LinkBox brand="general" href="#general" />
            <LinkBox brand="mitsubishielectric" href="#mitsubishielectric" />
            <LinkBox brand="mitsubishiheavy" href="#mitsubishiheavy" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
            <LinkBox brand="lloyd" href="#lloyd" />
            <LinkBox brand="godrej" href="#godrej" />
            <LinkBox brand="haier" href="#haier" />
            <LinkBox brand="whirlpool" href="#whirlpool" />
            <LinkBox brand="croma" href="#croma" />
            <LinkBox brand="ifb" href="#ifb" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
            <LinkBox brand="tcl" href="#tcl" />
            <LinkBox brand="hisense" href="#hisense" />
            <LinkBox brand="midea" href="#midea" />
            <LinkBox brand="gree" href="#gree" />
            <LinkBox brand="cruise" href="#cruise" />
            <LinkBox brand="marq" href="#marq" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
            <LinkBox brand="kelvinator" href="#kelvinator" />
            <LinkBox brand="onida" href="#onida" />
            <LinkBox brand="kenstar" href="#kenstar" />
            <LinkBox brand="supergeneral" href="#supergeneral" />
            <LinkBox brand="sansui" href="#sansui" />
            <LinkBox brand="akai" href="#akai" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 divide-x divide-neutral-800">
            <LinkBox brand="fujitsu" href="#fujitsu" />
            <LinkBox brand="sharp" href="#sharp" />
            <LinkBox brand="bosch" href="#bosch" />
            <LinkBox brand="electrolux" href="#electrolux" />
            <LinkBox brand="aux" href="#aux" />
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// SMOOTH DOUBLE MARQUEE SECTION
// ==========================================
function DoubleMarqueeSection() {
    const marquee1Ref = useRef(null);
    const marquee2Ref = useRef(null);

    useEffect(() => {
        const setupMarquee = (el, direction = 'left', speed = 85) => {
            if (!el) return;
            const track = el.querySelector('.marquee-track');
            const original = el.querySelector('.marquee-group');
            if (!track || !original) return;

            // Remove old clones
            track.querySelectorAll('.clone').forEach(c => c.remove());

            const originalWidth = original.offsetWidth || 300;
            const screenWidth = el.offsetWidth || window.innerWidth;
            const copies = Math.max(6, Math.ceil(screenWidth / originalWidth) + 5);

            for (let i = 0; i < copies; i++) {
                const clone = original.cloneNode(true);
                clone.classList.add('clone');
                clone.setAttribute('aria-hidden', 'true');
                track.appendChild(clone);
            }

            let position = direction === 'right' ? -originalWidth : 0;
            let lastTime = null;
            let animId = null;

            const animate = (time) => {
                if (lastTime === null) lastTime = time;
                let delta = (time - lastTime) / 1000;
                delta = Math.min(delta, 0.05);
                lastTime = time;

                const movement = speed * delta;

                if (direction === 'left') {
                    position -= movement;
                    if (position <= -originalWidth) {
                        position += originalWidth;
                    }
                } else {
                    position += movement;
                    if (position >= 0) {
                        position -= originalWidth;
                    }
                }

                track.style.transform = `translate3d(${position}px,0,0)`;
                animId = requestAnimationFrame(animate);
            };

            animId = requestAnimationFrame(animate);

            return () => {
                if (animId) cancelAnimationFrame(animId);
            };
        };

        const cleanup1 = setupMarquee(marquee1Ref.current, 'left', 85);
        const cleanup2 = setupMarquee(marquee2Ref.current, 'right', 70);

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
        };
    }, []);

    return (
        <section className="marquee-section">
            {/* FIRST LINE RIGHT TO LEFT */}
            <div className="marquee marquee-one" ref={marquee1Ref} data-direction="left" data-speed="85">
                <div className="marquee-track">
                    <div className="marquee-group">
                        <div className="marquee-item">
                            HVAC SOLUTIONS <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            SMART COOLING <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            PRECISION AIR <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            ENERGY EFFICIENT <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            CLIMATE CONTROL <span className="dot"></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* SECOND LINE LEFT TO RIGHT */}
            <div className="marquee marquee-two" ref={marquee2Ref} data-direction="right" data-speed="70">
                <div className="marquee-track">
                    <div className="marquee-group">
                        <div className="marquee-item">
                            AIR CONDITIONING <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            VRF SYSTEMS <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            COMMERCIAL HVAC <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            COOLING TECHNOLOGY <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            ENGINEERED COMFORT <span className="dot"></span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}



// ==========================================
// 3.5 AC SERVICE COUNTER SECTION
// ==========================================
function AcStatsSection() {
    const sectionRef = useRef(null);
    const [counts, setCounts] = useState([0, 0, 0, 0]);
    const [hasAnimated, setHasAnimated] = useState(false);

    const statsData = [
        {
            index: '01',
            target: 850,
            symbol: '+',
            title: 'AC Installations',
            text: 'Residential and commercial cooling systems successfully installed.'
        },
        {
            index: '02',
            target: 1200,
            symbol: '+',
            title: 'Services Completed',
            text: 'Preventive maintenance, servicing and system optimization.'
        },
        {
            index: '03',
            target: 98,
            symbol: '%',
            title: 'Client Satisfaction',
            text: 'Built through dependable service and consistent cooling performance.'
        },
        {
            index: '04',
            target: 12,
            symbol: '+',
            title: 'Years Experience',
            text: 'Years of hands-on HVAC installation, repair and engineering.'
        }
    ];

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry.isIntersecting && !hasAnimated) {
                    setHasAnimated(true);

                    const duration = 2000;
                    const startTime = performance.now();

                    const animateCounters = (currentTime) => {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const ease = 1 - Math.pow(1 - progress, 4);

                        const currentValues = statsData.map((stat) => 
                            Math.floor(stat.target * ease)
                        );
                        setCounts(currentValues);

                        if (progress < 1) {
                            requestAnimationFrame(animateCounters);
                        } else {
                            setCounts(statsData.map(s => s.target));
                        }
                    };

                    requestAnimationFrame(animateCounters);
                }
            },
            { threshold: 0.25 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, [hasAnimated]);

    return (
        <section className="ac-stats" id="acStats" ref={sectionRef}>
            <div className="circle circle-one"></div>
            <div className="circle circle-two"></div>

            <div className="ac-stats-container">
                {/* HEADER */}
                <div className="stats-header">
                    <div>
                        <span className="stats-tag">Performance in Numbers</span>
                        <h2>
                            Cooling spaces.<br />
                            <span>Building trust.</span>
                        </h2>
                    </div>

                    <p className="stats-description">
                        From precision AC installation to preventive maintenance,
                        our numbers represent years of reliable HVAC service,
                        engineering and customer satisfaction.
                    </p>
                </div>

                {/* COUNTERS */}
                <div className="stats-grid">
                    {statsData.map((stat, idx) => (
                        <div className="stat-item" key={idx}>
                            <div className="stat-top">
                                <span className="stat-index">{stat.index}</span>
                            </div>

                            <div className="stat-bottom">
                                <div className="stat-number-wrap">
                                    <span className="stat-number">
                                        {counts[idx].toLocaleString()}
                                    </span>
                                    <span className="stat-symbol">{stat.symbol}</span>
                                </div>

                                <h3 className="stat-title">{stat.title}</h3>
                                <p className="stat-text">{stat.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ==========================================
// 4. PROJECTS SECTION
// ==========================================
function ProjectsSection() {
    const projectList = [
        {
            title: 'Rajkot Commercial Complex HVAC',
            category: 'COMMERCIAL INSTALLATION',
            description: 'Multi-zone VRF system with central airflow ducting for 50,000 sq ft office space.',
            image: '/images/1.jpeg'
        },
        {
            title: 'Luxury Villa Central Cooling',
            category: 'RESIDENTIAL CASSETTE AC',
            description: 'Inverter-driven multi-split AC setup engineered for zero-noise ambient cooling.',
            image: '/images/AC_repering.png'
        },
        {
            title: 'Industrial Cold Storage Unit',
            category: 'PRECISION TEMPERATURE CONTROL',
            description: 'High-capacity industrial chilling engine with automated thermal monitoring.',
            image: '/images/modern_ac_hero.png'
        }
    ];

    return (
        <section className="projects-section" id="projects">
            <div className="projects-header">
                <span className="projects-tag">COMPLETED PROJECTS / 2026</span>
                <h2>FEATURED INSTALLATIONS.</h2>
            </div>

            <div className="projects-grid">
                {projectList.map((item, idx) => (
                    <div key={idx} className="project-card">
                        <div className="project-preview">
                            <img src={item.image} alt={item.title} className="project-img" />
                        </div>
                        <div className="project-content">
                            <span className="project-cat">{item.category}</span>
                            <h3 className="project-title">{item.title}</h3>
                            <p className="project-desc">{item.description}</p>
                            <a href="/contact" className="project-link">
                                Request Details <span>↗</span>
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// ==========================================
// 4.5 CUSTOMER REVIEWS SECTION (CLEAN & SIMPLE)
// ==========================================
function CustomerReviewsSection() {
    const [current, setCurrent] = useState(0);

    const reviewsData = [
        {
            text: "“The entire space now feels consistently comfortable. Quiet, efficient and exactly what we needed.”",
            name: "Aarav Mehta",
            role: "Commercial Workspace",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“We noticed the difference immediately. Better airflow, lower energy usage and almost silent operation.”",
            name: "Rohan Patel",
            role: "Manufacturing Facility",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“From planning to installation, everything was handled with precision and incredible attention to detail.”",
            name: "Neha Shah",
            role: "Hospitality Project",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“The cooling feels balanced everywhere now. No noisy airflow and no uncomfortable temperature zones.”",
            name: "Vikram Joshi",
            role: "Premium Residence",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“Reliable performance, thoughtful engineering and a system that simply works beautifully every day.”",
            name: "Dev Sharma",
            role: "Retail Infrastructure",
            rating: "★ ★ ★ ★ ★"
        }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % reviewsData.length);
        }, 5000);

        return () => clearInterval(timer);
    }, [reviewsData.length]);

    return (
        <section className="reviews" id="reviews">
            <div className="review-container">
                <div className="review-header">
                    <span className="review-tag">CLIENT TESTIMONIALS</span>
                    <h2 className="label">WHAT OUR CUSTOMERS SAY.</h2>
                </div>

                <div className="review-stage">
                    {reviewsData.map((item, index) => (
                        <div 
                            key={index} 
                            className={`review ${index === current ? 'active' : ''}`}
                        >
                            <p className="review-text">{item.text}</p>

                            <div className="customer">
                                <div className="customer-name">{item.name}</div>
                                <div className="customer-role">{item.role}</div>
                                <div className="rating">{item.rating}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* DOT NAVIGATION */}
                <div className="review-navigation">
                    {reviewsData.map((_, idx) => (
                        <button 
                            key={idx}
                            className={`dot ${idx === current ? 'active' : ''}`}
                            onClick={() => setCurrent(idx)}
                            aria-label={`Go to review ${idx + 1}`}
                        />
                    ))}
                </div>

                <div className="status">
                    <span className="status-text">CUSTOMER EXPERIENCE</span>
                </div>
            </div>
        </section>
    );
}

// ==========================================
// 5. CRT (CLIMATE RESPONSE TEAM) & INTERACTIVE CTA
// ==========================================
function CrtSection() {
    const { user } = useAuth();
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const sectionRef = useRef(null);

    const handleMouseMove = (e) => {
        if (!sectionRef.current) return;
        const rect = sectionRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        sectionRef.current.style.setProperty('--x', `${x}px`);
        sectionRef.current.style.setProperty('--y', `${y}px`);
    };

    const handleBookingClick = () => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }
        window.location.href = '/book-service';
    };

    return (
        <section 
            className="crt-section interactive-crt" 
            id="crt" 
            ref={sectionRef}
            onMouseMove={handleMouseMove}
        >
            <div className="crt-spotlight"></div>
            <div className="crt-container">
                
                {/* CRT BADGE */}
                <div className="crt-badge">
                    <span className="crt-pulse-dot"></span>
                    24/7 CLIMATE RESPONSE TEAM (CRT)
                </div>

                {/* CRT HEADLINE */}
                <h2 className="crt-title">
                    INSTANT AC SERVICE DISPATCH.<br />
                    <span>ENGINEER AT YOUR DOORSTEP.</span>
                </h2>

                <p className="crt-description">
                    Need emergency AC repair, deep foam washing, or VRF diagnostic? 
                    Our Certified Climate Response Team (CRT) delivers rapid 30-minute 
                    on-site technician dispatch across Rajkot & Gujarat.
                </p>

                {/* INTERACTIVE FEATURE PILLS (NO CARDS) */}
                <div className="crt-interactive-pills">
                    <div className="crt-pill">
                        <span className="crt-pill-icon">⚡</span>
                        <span>30-Min Rapid Dispatch</span>
                    </div>
                    <div className="crt-pill">
                        <span className="crt-pill-icon">🛡️</span>
                        <span>100% OEM Spare Parts</span>
                    </div>
                    <div className="crt-pill">
                        <span className="crt-pill-icon">❄️</span>
                        <span>Zero Inspection Fee</span>
                    </div>
                </div>

                {/* CRT ACTIONS */}
                <div className="crt-actions">
                    <button onClick={handleBookingClick} className="crt-btn-primary">
                        {user ? 'Book Rapid AC Service ↗' : 'Log In to Book Service 🔒'}
                    </button>
                    
                    <a href="tel:+919876543210" className="crt-btn-secondary">
                        📞 Call 24/7 Hotline: +91 98765 43210
                    </a>
                </div>

                {/* CRT FOOTNOTE */}
                <div className="crt-footnote">
                    <span>📍 RAJKOT / AHMEDABAD / GUJARAT</span>
                    <span>⚡ AVERAGE RESPONSE TIME: 24 MINUTES</span>
                </div>

            </div>

            {/* POPUP LOGIN MODAL IF UNAUTHENTICATED USER CLICKS */}
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                title="LOGIN TO BOOK AC SERVICE"
                onSuccess={() => window.location.href = '/book-service'}
            />
        </section>
    );
}

// ==========================================
// MAIN HOME PAGE COMPONENT
// ==========================================
export default function Home() {
    return (
        <div className="page-home">
            <AcTechnologyExperience />
            <MosaicServicesSection />
            <ACBrandsSection />
            <DoubleMarqueeSection />
            <AcStatsSection />
            <CustomerReviewsSection />
            <CrtSection />
        </div>
    );
}
