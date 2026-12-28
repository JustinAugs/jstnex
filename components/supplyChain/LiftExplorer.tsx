"use client";

import { useState } from "react";
import Image from "next/image";
import Section from "@/components/ui/Section";
import { useLanguage } from "@/components/providers/LanguageProvider";

const points = [[66, 15], [46, 40], [67.5, 59.5]];

export default function LiftExplorer() {
  const { dict: { atlas } } = useLanguage();
  const [active, setActive] = useState(0);
  const [detail, setDetail] = useState(false);

  function select(index: number) {
    setDetail(false);
    setActive(index);
  }

  return (
    <Section className="interior-knowledge-spread scroll-mt-24" id="lift-explorer">
      <div>
        <h2>{atlas.shipping.lift.title}</h2>
        <p>{atlas.shipping.lift.description}</p>
        <div role="group" aria-label={atlas.inspect} className="part-list">
          {atlas.parts.map((part, i) => (
            <button key={i} type="button" aria-pressed={active === i} onClick={() => select(i)}>
              <span>{i + 1}</span>{part.name}
            </button>
          ))}
        </div>
        <p className="part-note" aria-live="polite">{atlas.parts[active].note}</p>
        <button className="freight-reset" aria-expanded={detail} aria-controls="lift-figure"
          onClick={() => { setActive(2); setDetail(!detail); }}>
          {detail ? atlas.overview : atlas.closer}
        </button>
      </div>
      <figure id="lift-figure">
        <div className="lift-stage">
          <Image src={detail ? "/images/atlas-port-h06/corner.webp" : "/images/atlas-port-h06/clear/lift-study.webp"}
            width={detail ? 1080 : 1536} height={detail ? 720 : 1024}
            alt={detail ? atlas.detail : atlas.shipping.lift.caption} sizes="(max-width:720px) 90vw, 540px" />
          {!detail && points.map(([left, top], i) => (
            <button key={i} style={{ left: left + "%", top: top + "%" }}
              type="button" aria-pressed={active === i} aria-label={atlas.parts[i].name}
              onClick={() => select(i)}><span>{i + 1}</span></button>
          ))}
        </div>
        <figcaption className="interior-art-credit mt-3">{detail ? atlas.detail : atlas.shipping.lift.caption}</figcaption>
      </figure>
      <p>{atlas.shipping.handoffs}</p>
      <p>{atlas.shipping.unit}</p>
    </Section>
  );
}
