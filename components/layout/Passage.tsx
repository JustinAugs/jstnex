"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "../providers/LanguageProvider";

export function MotionSwitch() {
  const [paused, setPaused] = useState(false);
  const {language} = useLanguage();
  const label = language === "zh" ? (paused ? "继续背景动态" : "暂停背景动态")
    : (paused ? "Resume background motion" : "Pause background motion");
  return <button type="button" className="tide-switch" data-paused={paused}
    aria-label={label} title={label} onClick={() => setPaused(!paused)}>
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d={paused ? "M4 2 14 8 4 14Z" : "M3 2H6V14H3Z M10 2H13V14H10Z"}/>
    </svg>
  </button>;
}

const shore = "M1440 -80 C1240 170 975 -52 758 101 S654 446 455 552 S122 509 -80 720";
const course = "M-90 710 C180 535 460 804 598 470 S800 64 1050 93 S1350 120 1540 -30";

export default function Passage() {
  const route = usePathname();
  const home = route === "/";
  const wake = useRef<HTMLDivElement>(null);
  const sea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = wake.current!;
    const field = sea.current!;
    const fine = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    let frame = 0;
    let timer = 0;
    function hide() { node.style.opacity = "0"; }
    function move(e: PointerEvent) {
      if (!fine.matches || frame || e.pointerType !== "mouse" || document.querySelector('.tide-switch[data-paused="true"]')) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
        node.style.opacity = "1";
        clearTimeout(timer);
        timer = window.setTimeout(hide, 620);
        if (scrollY < field.offsetHeight) {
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
    <div className="passage" ref={sea} aria-hidden="true">
      <svg key={route} viewBox="0 0 1440 740" preserveAspectRatio="none" width="100%" height="100%" fill="none">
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
        <g transform={home ? undefined : "translate(679 -8) scale(.55 .7)"}>
        <path d={course} stroke="var(--route)" strokeDasharray="5 9" strokeWidth="2" strokeLinecap="round"/>
        <g className="vessel" style={{offsetPath:`path("${course}")`}}>
          <path fill="white" d="M-75 -14 -10 -7 8 0 -10 7 -75 14 -41 5 -62 4 -24 0 -62 -4 -41 -5Z" opacity=".86"/>
          <path fill="#18365d" d="M-24 -8H13L27 0 13 8H-24Z"/>
          <path stroke="#fff" strokeWidth="5" d="M-18 -7V7"/>
          <path stroke="#fa702e" strokeWidth="10" d="M-12 0H-5M5 0H12"/>
          <path stroke="#8bb0e2" strokeWidth="10" d="M-4 0H4"/>
        </g>
        <g transform="translate(1243 101)" fill="#f56a26">
          <circle className="beacon" r="12"/><circle r="6" stroke="white" strokeWidth="3"/>
        </g>
        </g>
        {!home && <path d="M0 633 Q315 679 780 586 T1440 482 V740 H0Z" fill="var(--ground)"/>}
      </svg>
    </div>
    <div className="tide-wake" ref={wake} aria-hidden="true"><i/><i/></div>
  </>;
}
