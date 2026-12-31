import { useInteractive } from "../providers/useInteractive";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../providers/LanguageProvider";
import { useMotion } from "../layout/Passage";

// A 10 × 10 sheet holds only the pixels changed by the Blender rig.
// The empty lift returns to the truck before reversing the transfer.
const last = 99;
const fps = 15;
const source = "/images/atlas-port-h06/";

export default function PortCycle({ caption }: { caption: string }) {
  const { dict: { hero: { cycle } } } = useLanguage();
  const interactive = useInteractive();
  const { paused, setPaused } = useMotion();
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(false);
  const clock = useRef(0);
  const [frame, setFrame] = useState(0);
  const [visible, setVisible] = useState(false);
  const [sheet, setSheet] = useState<HTMLImageElement>();
  const [poster, setPoster] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
    const preference = () => setEnabled(!media.matches && !connection?.saveData);
    let intersects = false;
    const visibility = () => setVisible(intersects && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      visibility();
    });
    observer.observe(stage.current!);
    preference();
    media.addEventListener("change", preference);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!poster || !enabled || !visible || sheet) return;
    const image = new window.Image();
    image.onload = () => setSheet(image);
    image.src = source + "travel.webp";
    return () => { image.onload = null; };
  }, [enabled, poster, visible, sheet]);

  useEffect(() => {
    if (!enabled || !visible || paused || !sheet) return;
    const start = performance.now();
    const origin = clock.current;
    const timer = window.setInterval(() => {
      clock.current = (origin + Math.round((performance.now() - start) * fps / 1000)) % (2 * last);
      setFrame(clock.current);
    }, 1000 / fps);
    return () => clearInterval(timer);
  }, [enabled, visible, paused, sheet]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !sheet) return;
    const cell = last - Math.abs(last - frame);
    ctx.clearRect(0, 0, 260, 320);
    ctx.drawImage(sheet, cell % 10 * 260, Math.floor(cell / 10) * 320, 260, 320, 0, 0, 260, 320);
  }, [sheet, frame]);

  const ready = enabled && !!sheet;
  const phase = frame < 31 ? cycle.lift : frame < 60 ? cycle.transfer : frame < 88 ? cycle.lower
    : frame < 108 ? cycle.release : frame < 138 ? cycle.pickup : frame < 167 ? cycle.return : cycle.stow;
  return <figure className="atlas-illustration working-port">
    <div className="port-window" data-closeup={zoom}>
      <div className="port-crop">
      <div className="harbor-stage" ref={stage}>
      <Image src={source + "harbor-cycle.webp"} unoptimized preload alt="" width={1200} height={800}
        onLoad={() => setPoster(true)} />
      <canvas width={260} height={320} ref={canvas} hidden={!ready} aria-hidden="true" />
      </div>
      </div>
      <button className="port-zoom" disabled={!interactive} type="button" aria-pressed={zoom} aria-label={zoom ? cycle.wide : cycle.zoom}
        onClick={() => setZoom(!zoom)}>
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="10" cy="10" r="7.5"/>
          <path d="M16 16 22 22 M7 10H13"/>
          {!zoom && <path d="M10 7V13"/>}
        </svg>
        <span>{zoom ? cycle.wide : cycle.zoom}</span>
      </button>
    </div>
    <figcaption className={ready ? "sr-only" : undefined}>{caption}</figcaption>
    <div className="cycle-controls" hidden={!ready}>
      <button type="button" aria-label={paused ? cycle.play : cycle.pause}
        onClick={() => setPaused(!paused)}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={paused ? "M4 2 14 8 4 14Z" : "M3 2H6V14H3Z M10 2H13V14H10Z"} />
        </svg>
      </button>
      <input type="range" min={0} max={last * 2} value={frame}
        aria-label={cycle.seek} aria-valuetext={phase}
        onPointerDown={() => setPaused(true)}
        onChange={event => {
          setPaused(true);
          clock.current = event.target.valueAsNumber;
          setFrame(clock.current);
        }} />
      <span>{phase}</span>
    </div>
  </figure>;
}
