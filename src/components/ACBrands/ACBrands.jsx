import React from "react";
import { useAnimate } from "framer-motion";
import "./ACBrands.css";

// Clips definition for directional hover effect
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

export const ACBrands = () => {
  return (
    <section className="ac-brands-section bg-neutral-950 py-12 px-0 text-white relative border-t border-neutral-800 w-full" id="ac-brands">
      <div className="w-full">
        {/* Section Header with ONLY "Top AC Brands in India & Worldwide" */}
        <div className="text-center mb-8 px-4">
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-normal text-white py-2 leading-tight">
            Top AC Brands in India & Worldwide
          </h2>
        </div>

        {/* Full width Clip Path Grid Links */}
        <ClipPathLinks />
      </div>
    </section>
  );
};

const ClipPathLinks = () => {
  return (
    <div className="w-full divide-y divide-neutral-800 border-y border-neutral-800 shadow-2xl bg-neutral-900">
      {/* Row 1 - 6 Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
        <LinkBox brand="voltas" href="#voltas" />
        <LinkBox brand="daikin" href="#daikin" />
        <LinkBox brand="bluestar" href="#bluestar" />
        <LinkBox brand="lg" href="#lg" />
        <LinkBox brand="samsung" href="#samsung" />
        <LinkBox brand="panasonic" href="#panasonic" />
      </div>

      {/* Row 2 - 5 Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 divide-x divide-neutral-800">
        <LinkBox brand="hitachi" href="#hitachi" />
        <LinkBox brand="carrier" href="#carrier" />
        <LinkBox brand="general" href="#general" />
        <LinkBox brand="mitsubishielectric" href="#mitsubishielectric" />
        <LinkBox brand="mitsubishiheavy" href="#mitsubishiheavy" />
      </div>

      {/* Row 3 - 6 Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
        <LinkBox brand="lloyd" href="#lloyd" />
        <LinkBox brand="godrej" href="#godrej" />
        <LinkBox brand="haier" href="#haier" />
        <LinkBox brand="whirlpool" href="#whirlpool" />
        <LinkBox brand="croma" href="#croma" />
        <LinkBox brand="ifb" href="#ifb" />
      </div>

      {/* Row 4 - 6 Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
        <LinkBox brand="tcl" href="#tcl" />
        <LinkBox brand="hisense" href="#hisense" />
        <LinkBox brand="midea" href="#midea" />
        <LinkBox brand="gree" href="#gree" />
        <LinkBox brand="cruise" href="#cruise" />
        <LinkBox brand="marq" href="#marq" />
      </div>

      {/* Row 5 - 6 Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-neutral-800">
        <LinkBox brand="kelvinator" href="#kelvinator" />
        <LinkBox brand="onida" href="#onida" />
        <LinkBox brand="kenstar" href="#kenstar" />
        <LinkBox brand="supergeneral" href="#supergeneral" />
        <LinkBox brand="sansui" href="#sansui" />
        <LinkBox brand="akai" href="#akai" />
      </div>

      {/* Row 6 - 5 Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 divide-x divide-neutral-800">
        <LinkBox brand="fujitsu" href="#fujitsu" />
        <LinkBox brand="sharp" href="#sharp" />
        <LinkBox brand="bosch" href="#bosch" />
        <LinkBox brand="electrolux" href="#electrolux" />
        <LinkBox brand="aux" href="#aux" />
      </div>
    </div>
  );
};

const LinkBox = ({ brand, href }) => {
  const [scope, animate] = useAnimate();

  const getNearestSide = (e) => {
    const box = e.currentTarget.getBoundingClientRect();

    const proximityToLeft = {
      proximity: Math.abs(box.left - e.clientX),
      side: "left",
    };
    const proximityToRight = {
      proximity: Math.abs(box.right - e.clientX),
      side: "right",
    };
    const proximityToTop = {
      proximity: Math.abs(box.top - e.clientY),
      side: "top",
    };
    const proximityToBottom = {
      proximity: Math.abs(box.bottom - e.clientY),
      side: "bottom",
    };

    const sortedProximity = [
      proximityToLeft,
      proximityToRight,
      proximityToTop,
      proximityToBottom,
    ].sort((a, b) => a.proximity - b.proximity);

    return sortedProximity[0].side;
  };

  const handleMouseEnter = (e) => {
    const side = getNearestSide(e);

    animate(
      scope.current,
      {
        clipPath: ENTRANCE_KEYFRAMES[side],
      },
      { duration: 0.3, ease: "easeOut" }
    );
  };

  const handleMouseLeave = (e) => {
    const side = getNearestSide(e);

    animate(
      scope.current,
      {
        clipPath: EXIT_KEYFRAMES[side],
      },
      { duration: 0.3, ease: "easeIn" }
    );
  };

  return (
    <a
      href={href}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative grid h-24 sm:h-28 md:h-32 w-full place-content-center bg-neutral-900 hover:bg-neutral-850 transition-colors select-none group"
    >
      {/* 1st State: Monochrome / Neutral Logo (Before Hover) */}
      <div className="flex items-center justify-center p-2 opacity-60 group-hover:opacity-90 transition-opacity">
        <BrandLogo brand={brand} colored={false} />
      </div>

      {/* 2nd State: Real Brand Colors Logo (On Mouse Hover - Directional Clip Path Reveal) */}
      <div
        ref={scope}
        style={{
          clipPath: BOTTOM_RIGHT_CLIP,
        }}
        className="absolute inset-0 grid place-content-center bg-white p-3 shadow-md border-neutral-200"
      >
        <BrandLogo brand={brand} colored={true} />
      </div>
    </a>
  );
};

// SVG & Styling Renderer for all 34 AC Brands
const BrandLogo = ({ brand, colored }) => {
  switch (brand) {
    case "voltas":
      return (
        <div className="flex items-center gap-1 font-extrabold tracking-tight text-xl sm:text-2xl italic">
          <span className={colored ? "text-[#00529B]" : "text-neutral-300"}>
            VOLTAS
          </span>
        </div>
      );

    case "daikin":
      return (
        <div className="flex items-center gap-2 font-black tracking-tighter text-xl sm:text-2xl">
          <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 3L21 12L3 21V3Z"
              fill={colored ? "#00A3E0" : "#A3A3A3"}
            />
          </svg>
          <span className={colored ? "text-[#004B87]" : "text-neutral-300"}>
            DAIKIN
          </span>
        </div>
      );

    case "bluestar":
      return (
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded font-bold text-sm sm:text-base border ${
            colored
              ? "bg-[#0033A0] text-white border-[#0033A0]"
              : "bg-neutral-800 text-neutral-300 border-neutral-700"
          }`}
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
          <span>BLUE STAR</span>
        </div>
      );

    case "lg":
      return (
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm border-2 ${
              colored
                ? "bg-[#A50034] text-white border-[#A50034]"
                : "bg-neutral-700 text-neutral-200 border-neutral-600"
            }`}
          >
            LG
          </div>
          <span
            className={`font-black text-xl sm:text-2xl ${
              colored ? "text-[#6C6D70]" : "text-neutral-300"
            }`}
          >
            LG
          </span>
        </div>
      );

    case "samsung":
      return (
        <span
          className={`font-black tracking-widest text-xl sm:text-2xl ${
            colored ? "text-[#1428A0]" : "text-neutral-300"
          }`}
        >
          SAMSUNG
        </span>
      );

    case "panasonic":
      return (
        <span
          className={`font-extrabold tracking-tight text-xl sm:text-2xl ${
            colored ? "text-[#004098]" : "text-neutral-300"
          }`}
        >
          Panasonic
        </span>
      );

    case "hitachi":
      return (
        <div className="flex flex-col items-center">
          <span
            className={`font-black tracking-tighter text-xl sm:text-2xl uppercase ${
              colored ? "text-black" : "text-neutral-300"
            }`}
          >
            HITACHI
          </span>
          {colored && <div className="h-0.5 w-full bg-[#CC0000] mt-0.5"></div>}
        </div>
      );

    case "carrier":
      return (
        <div
          className={`px-4 py-1.5 rounded-full font-serif italic font-bold text-lg sm:text-xl border ${
            colored
              ? "bg-[#003876] text-white border-[#003876]"
              : "bg-neutral-800 text-neutral-300 border-neutral-700"
          }`}
        >
          Carrier
        </div>
      );

    case "general":
      return (
        <div className="flex items-center gap-1.5">
          <div
            className={`w-4 h-4 rounded-full border-2 ${
              colored ? "border-[#E30613] bg-[#E30613]" : "border-neutral-400"
            }`}
          />
          <span
            className={`font-black tracking-wider text-lg sm:text-xl ${
              colored ? "text-[#E30613]" : "text-neutral-300"
            }`}
          >
            GENERAL
          </span>
        </div>
      );

    case "mitsubishielectric":
      return (
        <div className="flex flex-col items-center text-center">
          <div className="flex gap-0.5 mb-1">
            <div
              className={`w-3 h-3 rotate-45 ${
                colored ? "bg-[#ED1C24]" : "bg-neutral-400"
              }`}
            />
            <div
              className={`w-3 h-3 rotate-45 ${
                colored ? "bg-[#ED1C24]" : "bg-neutral-400"
              }`}
            />
          </div>
          <span
            className={`font-bold text-xs sm:text-sm tracking-tight ${
              colored ? "text-black" : "text-neutral-300"
            }`}
          >
            MITSUBISHI ELECTRIC
          </span>
        </div>
      );

    case "mitsubishiheavy":
      return (
        <div className="flex flex-col items-center text-center">
          <div className="flex gap-0.5 mb-1">
            <div
              className={`w-3 h-3 rotate-45 ${
                colored ? "bg-[#ED1C24]" : "bg-neutral-400"
              }`}
            />
          </div>
          <span
            className={`font-bold text-[10px] sm:text-xs tracking-tighter ${
              colored ? "text-black" : "text-neutral-300"
            }`}
          >
            MITSUBISHI HEAVY
          </span>
        </div>
      );

    case "lloyd":
      return (
        <div
          className={`px-3 py-1 rounded font-black tracking-widest text-sm sm:text-base border ${
            colored
              ? "bg-[#002060] text-white border-[#002060]"
              : "bg-neutral-800 text-neutral-300 border-neutral-700"
          }`}
        >
          LLOYD
        </div>
      );

    case "godrej":
      return (
        <span
          className={`font-serif italic font-extrabold text-2xl sm:text-3xl ${
            colored ? "text-[#C8102E]" : "text-neutral-300"
          }`}
        >
          Godrej
        </span>
      );

    case "haier":
      return (
        <span
          className={`font-black text-xl sm:text-2xl tracking-tight ${
            colored ? "text-[#005BAC]" : "text-neutral-300"
          }`}
        >
          Haier
        </span>
      );

    case "whirlpool":
      return (
        <div className="flex items-center gap-1">
          <span
            className={`font-extrabold text-xl sm:text-2xl ${
              colored ? "text-[#00205B]" : "text-neutral-300"
            }`}
          >
            Whirlpool
          </span>
          {colored && (
            <div className="w-3 h-3 rounded-full border-2 border-[#FDB913]" />
          )}
        </div>
      );

    case "croma":
      return (
        <span
          className={`font-medium tracking-tight text-xl sm:text-2xl lowercase ${
            colored ? "text-[#00A896]" : "text-neutral-300"
          }`}
        >
          cromā
        </span>
      );

    case "ifb":
      return (
        <div className="flex flex-col items-center">
          <span
            className={`font-black text-xl sm:text-2xl ${
              colored ? "text-black" : "text-neutral-300"
            }`}
          >
            IFB
          </span>
          <span
            className={`text-[9px] uppercase tracking-wider ${
              colored ? "text-neutral-500" : "text-neutral-500"
            }`}
          >
            Set yourself free
          </span>
        </div>
      );

    case "tcl":
      return (
        <div
          className={`px-3 py-1 rounded font-black text-xl sm:text-2xl ${
            colored ? "bg-[#E2001A] text-white" : "bg-neutral-800 text-neutral-300"
          }`}
        >
          TCL
        </div>
      );

    case "hisense":
      return (
        <span
          className={`font-extrabold tracking-wide text-xl sm:text-2xl ${
            colored ? "text-[#00A299]" : "text-neutral-300"
          }`}
        >
          Hisense
        </span>
      );

    case "midea":
      return (
        <div className="flex items-center gap-1">
          <div
            className={`w-4 h-4 rounded-full border-2 ${
              colored ? "border-[#0082C8]" : "border-neutral-400"
            }`}
          />
          <span
            className={`font-bold text-xl sm:text-2xl ${
              colored ? "text-[#0082C8]" : "text-neutral-300"
            }`}
          >
            Midea
          </span>
        </div>
      );

    case "gree":
      return (
        <span
          className={`font-black tracking-wider text-xl sm:text-2xl ${
            colored ? "text-[#004A99]" : "text-neutral-300"
          }`}
        >
          GREE
        </span>
      );

    case "cruise":
      return (
        <span
          className={`font-black italic text-xl sm:text-2xl ${
            colored ? "text-[#0B2545]" : "text-neutral-300"
          }`}
        >
          Cruise
        </span>
      );

    case "marq":
      return (
        <div className="flex flex-col items-center">
          <span
            className={`font-black text-xl sm:text-2xl lowercase ${
              colored ? "text-black" : "text-neutral-300"
            }`}
          >
            mar<span className={colored ? "text-[#E30613]" : "text-neutral-300"}>Q</span>
          </span>
          <span className="text-[9px] text-neutral-400">by Flipkart</span>
        </div>
      );

    case "kelvinator":
      return (
        <span
          className={`font-serif italic font-bold text-lg sm:text-xl ${
            colored ? "text-[#0055A5]" : "text-neutral-300"
          }`}
        >
          Kelvinator
        </span>
      );

    case "onida":
      return (
        <div
          className={`px-3 py-1 rounded font-black text-lg sm:text-xl ${
            colored ? "bg-[#E30613] text-white" : "bg-neutral-800 text-neutral-300"
          }`}
        >
          ONIDA
        </div>
      );

    case "kenstar":
      return (
        <div className="flex items-center font-black text-lg sm:text-xl">
          <span className={colored ? "text-black" : "text-neutral-300"}>KEN</span>
          <span className={colored ? "text-[#E30613]" : "text-neutral-400"}>STAR</span>
        </div>
      );

    case "supergeneral":
      return (
        <div
          className={`px-2 py-0.5 rounded border text-center ${
            colored
              ? "border-[#0A2540] bg-[#0A2540] text-white"
              : "border-neutral-700 bg-neutral-800 text-neutral-300"
          }`}
        >
          <span className="font-bold text-xs uppercase block">SUPER GENERAL</span>
        </div>
      );

    case "sansui":
      return (
        <span
          className={`font-black tracking-widest text-lg sm:text-xl ${
            colored ? "text-[#E40046]" : "text-neutral-300"
          }`}
        >
          SANSUI
        </span>
      );

    case "akai":
      return (
        <span
          className={`font-black text-2xl sm:text-3xl tracking-tighter ${
            colored ? "text-[#CC0000]" : "text-neutral-300"
          }`}
        >
          AKAI
        </span>
      );

    case "fujitsu":
      return (
        <span
          className={`font-extrabold text-xl sm:text-2xl ${
            colored ? "text-[#ED1C24]" : "text-neutral-300"
          }`}
        >
          FUJITSU
        </span>
      );

    case "sharp":
      return (
        <span
          className={`font-black tracking-widest text-xl sm:text-2xl ${
            colored ? "text-[#E60012]" : "text-neutral-300"
          }`}
        >
          SHARP
        </span>
      );

    case "bosch":
      return (
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
              colored ? "border-black text-black" : "border-neutral-400 text-neutral-400"
            }`}
          >
            <div className="w-2 h-2 rounded-full bg-current" />
          </div>
          <span
            className={`font-black tracking-wider text-xl sm:text-2xl ${
              colored ? "text-[#E20015]" : "text-neutral-300"
            }`}
          >
            BOSCH
          </span>
        </div>
      );

    case "electrolux":
      return (
        <span
          className={`font-bold text-lg sm:text-xl ${
            colored ? "text-[#011E41]" : "text-neutral-300"
          }`}
        >
          Electrolux
        </span>
      );

    case "aux":
      return (
        <div className="flex flex-col items-center">
          <span
            className={`font-black italic text-xl sm:text-2xl ${
              colored ? "text-[#004EA2]" : "text-neutral-300"
            }`}
          >
            AUX
          </span>
          <span className="text-[8px] text-neutral-400 tracking-wider uppercase">
            Air Conditioner
          </span>
        </div>
      );

    default:
      return null;
  }
};

export default ACBrands;
