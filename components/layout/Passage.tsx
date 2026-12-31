"use client";

import { useInteractive } from "../providers/useInteractive";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import RouteArt, { lanes } from "./RouteArt";
import { usePathname } from "next/navigation";
import { useLanguage } from "../providers/LanguageProvider";

const MotionContext = createContext<{paused: boolean; setPaused: (p: boolean) => void} | null>(null);

export function MotionProvider({children}: {children: React.ReactNode}) {
  const [paused, setPaused] = useState(false);
  return <MotionContext.Provider value={{paused, setPaused}}>{children}</MotionContext.Provider>;
}

export function useMotion() {
  const value = useContext(MotionContext);
  if (!value) throw new Error("MotionProvider missing");
  return value;
}

export function MotionSwitch() {
  const interactive = useInteractive();
  const {paused, setPaused} = useMotion();
  const {language} = useLanguage();
  const label = language === "zh" ? (paused ? "继续场景动画" : "暂停场景动画")
    : (paused ? "Resume scene animation" : "Pause scene animation");
  return <button type="button" className="tide-switch" disabled={!interactive} data-paused={paused}
    aria-label={label} title={label} onClick={() => setPaused(!paused)}>
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d={paused ? "M4 2 14 8 4 14Z" : "M3 2H6V14H3Z M10 2H13V14H10Z"}/>
    </svg>
  </button>;
}

const shore = "M1440 -80 C1240 170 975 -52 758 101 S654 446 455 552 S122 509 -80 720";
const seaLane = "M-90 710 C180 535 460 804 598 470 S800 64 1050 93 S1350 120 1540 -30";

export default function Passage() {
  const route = usePathname();
  const home = route === "/";
  const mode = route === "/companies" ? "truck" : route === "/global" ? "plane"
    : route === "/tools" ? "rail" : route === "/analytics" ? "signal" : route === "/supply-chain" ? "quay" : "port";
  const course = home ? seaLane : lanes[mode];
  const wake = useRef<HTMLDivElement>(null);
  const sea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = wake.current!;
    const field = sea.current!;
    const fine = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    const stage = document.querySelector<HTMLElement>(".port-study");
    let frame = 0;
    let timer = 0;
    function hide() { node.style.opacity = "0"; }
    function move(e: PointerEvent) {
      if (!fine.matches || frame || e.pointerType !== "mouse" || document.querySelector('.tide-switch[data-paused="true"]')) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
        const overControl = e.target instanceof Element && e.target.closest("a,button,input,summary,select,textarea,[role=button]");
        node.style.opacity = overControl ? "0" : "1";
        clearTimeout(timer);
        timer = window.setTimeout(hide, 620);
        if (scrollY < field.offsetHeight) {
          stage?.style.setProperty("--depth-x", (e.clientX / innerWidth - .5) * -14 + "px");
          stage?.style.setProperty("--depth-y", (e.clientY / innerHeight - .5) * -10 + "px");
          field.style.setProperty("--drift", (e.clientX / innerWidth - .5) * 22 + "px");
        }
      });
    }
    const observer = new IntersectionObserver(([entry]) => {
      field.classList.toggle("offscreen", !entry.isIntersecting);
    });
    observer.observe(field);
    const hero = document.querySelector(".atlas-hero");
    const followHero = new ResizeObserver(() => {
      if (hero) field.style.setProperty("--cover", hero.getBoundingClientRect().height + "px");
    });
    if (hero) followHero.observe(hero);
    document.addEventListener("pointermove", move, {passive:true});
    document.addEventListener("pointerleave", hide);
    return () => {
      observer.disconnect();
      followHero.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
    };
  }, [route]);

  return <>
    <div className="passage" data-mode={mode} ref={sea} aria-hidden="true">
      <svg key={route} viewBox={home ? "0 0 1440 740" : "0 0 1440 520"} preserveAspectRatio="none" width="100%" height="100%" fill="none">
        {home ? <>
        <path d={shore+" H1500 V-80 Z"} fill="var(--shoal)"/>
        <g className="shelf">
          {[42,90,151,235,345].map((x,i) =>
            <path key={x} d={shore+" H1600 V-80 Z"} transform={`translate(${x} ${x*.32})`} fill="var(--water)" opacity={i === 0 ? .35 : .22}/>)}
          {[14,29,77,119,193,296].map(x =>
            <path key={x} d={shore} transform={`translate(${x} ${x*.32})`} stroke="white" opacity=".68" strokeWidth="1.6"/>)}
          {Array.from({length:30},(_,i) =>
            <path key={i} d="M0 0h16m5 0h4m-26 6h7" stroke="white" strokeWidth="2" strokeLinecap="round"
              transform={`translate(${735+i*277%710} ${139+i*89%585})`} opacity=".7"/>)}
        </g>
        </> : <RouteArt mode={mode} />}
        <g>
        <path d={course} stroke="var(--route)" strokeDasharray="5 9" strokeWidth="2" strokeLinecap="round"/>
        <g className="vessel" style={{offsetPath:`path("${course}")`}}>
          {mode === "plane" ? (
            <g fill="#215188" stroke="#fff" strokeWidth="1.5">
              <path d="M-29 -3 -36 -12 -30 -12 -19 -5 -5 -5 -16 -30 -8 -30 9 -5 25 -5 Q43 0 25 5 H9 L-8 30 -16 30 -5 5 -19 5 -30 12 -36 12 -29 3Z"/>
              <path d="M15 -4H25Q35 0 25 4H15Z" fill="#ff7628"/>
            </g>
          ) : mode === "truck" ? (
            <g>
              <rect x="-36" y="-10" width="48" height="20" rx="3" fill="#1a3964"/>
              <path d="M-30 0H6" stroke="#6594c3" strokeWidth="13" strokeDasharray="3 3"/>
              <rect x="13" y="-10" width="19" height="20" rx="4" fill="#f26626"/>
              <path d="M25 -8V8" stroke="white" strokeWidth="4"/>
            </g>
          ) : mode === "rail" ? (
            <g fill="#173d69">
              <rect x="-44" y="-7" width="28" height="14" rx="3"/>
              <rect x="-14" y="-7" width="28" height="14" rx="3" fill="#f06d32"/>
              <path d="M16 -7 H34 Q54 0 34 7 H16Z"/>
            </g>
          ) : mode === "signal" ? (
            <circle r="9" fill="#ed6727" stroke="white" strokeWidth="4"/>
          ) : <g>
          <path fill="white" d="M-75 -14 -10 -7 8 0 -10 7 -75 14 -41 5 -62 4 -24 0 -62 -4 -41 -5Z" opacity=".86"/>
          <path fill="#18365d" d="M-24 -8H13L27 0 13 8H-24Z"/>
          <path stroke="#fff" strokeWidth="5" d="M-18 -7V7"/>
          <path stroke="#fa702e" strokeWidth="10" d="M-12 0H-5M5 0H12"/>
          <path stroke="#8bb0e2" strokeWidth="10" d="M-4 0H4"/>
          </g>}
        </g>
        {home && <g transform="translate(1243 101)" fill="#f56a26">
          <circle className="beacon" r="12"/><circle r="6" stroke="white" strokeWidth="3"/>
        </g>}
        </g>
      </svg>
    </div>
    <div className="tide-wake" ref={wake} aria-hidden="true"><i/><i/></div>
  </>;
}
