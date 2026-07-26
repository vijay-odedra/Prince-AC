import React from 'react';
import Hero from '../components/Hero/Hero';
import About from '../components/About/About';
import ACBrands from '../components/ACBrands/ACBrands';
import Services from '../components/Services/Services';
import Projects from '../components/Projects/Projects';
import Contact from '../components/Contact/Contact';

export default function Home() {
    return (
        <div className="page-home">
            <Hero />
            <About />
            <ACBrands />
            <Services />
            <Projects />
            <Contact />
        </div>
    );
}

