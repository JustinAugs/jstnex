import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import AtlasIllustration from "@/components/editorial/AtlasIllustration";

export default function Hero({ content }: { content: Dictionary["hero"] }) {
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
      <AtlasIllustration
        scene="harbor"
        caption={content.harborCaption}
        sizes="(max-width: 700px) 91vw, (max-width: 1520px) 52vw, 780px"
        preload
      />
    </section>
  );
}
