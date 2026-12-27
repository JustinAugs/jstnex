import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import PortCycle from "./PortCycle";
import AtlasIllustration from "@/components/editorial/AtlasIllustration";

const views = ["harbor", "quay", "lift"] as const;

export default function Hero({ content, atlas }: {
  content: Dictionary["hero"];
  atlas: Dictionary["atlas"];
}) {
  const [scene, setScene] = useState<(typeof views)[number]>("harbor");
  const captions = {
    harbor: content.harborCaption,
    quay: atlas.shipping.quay.caption,
    lift: atlas.shipping.lift.caption,
  };
  return (
    <section className="container-page atlas-hero" aria-labelledby="atlas-heading">
      <div className="atlas-intro">
        <h1 id="atlas-heading">{content.titleTop}<br />{content.titleBottom}</h1>
        <p className="atlas-deck">{content.description}</p>
        <div className="atlas-actions">
          <Link className="atlas-primary" href="#atlas-countries">
            {content.primaryCta}
            <span className="atlas-action-arrow" aria-hidden="true">→</span>
          </Link>
          <Link className="atlas-text-link" href="/supply-chain">{content.secondaryCta}</Link>
        </div>
      </div>
      <div className="port-study">
        {scene === "harbor" ? <PortCycle caption={captions.harbor} /> : (
        <div aria-live="polite" aria-atomic="true">
          <AtlasIllustration
            key={scene}
            scene={scene}
            caption={captions[scene]}
            sizes="(max-width: 700px) 91vw, (max-width: 1520px) 52vw, 780px"
          />
        </div>
        )}
        <div className="port-views" role="group" aria-label={content.views.label}>
          {views.map((view) => (
            <button key={view} type="button" aria-pressed={view === scene}
              onClick={() => setScene(view)}>
              {content.views[view]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
