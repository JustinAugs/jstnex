import Link from "next/link";
import AtlasIllustration from "@/components/editorial/AtlasIllustration";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CONCEPTS, COUNTRIES, REGIONS, regionKey } from "@/lib/data";
import { pick } from "@/lib/i18n";

const singapore = COUNTRIES.find(({ code }) => code === "SG");
const shipping = CONCEPTS.find(({ id }) => id === "how-global-shipping-works");
const regionCounts = REGIONS.map((region) => ({
  region,
  count: COUNTRIES.filter((country) => country.region === region).length,
}));

export function AtlasCountries() {
  const { dict } = useLanguage();
  const content = dict.atlas.countries;

  return (
    <section id="atlas-countries" className="atlas-countries scroll-mt-24" aria-labelledby="atlas-countries-title" tabIndex={-1}>
      <div className="container-page atlas-spread">
        <div>
          <h2 id="atlas-countries-title">{content.title}</h2>
          <p>{content.description}</p>
          {singapore && (
            <Link className="atlas-text-link" href={`/global/${singapore.code.toLowerCase()}`}>
              {content.profile}
            </Link>
          )}
          <ul className="atlas-region-index">
            {regionCounts.map(({ region, count }) => (
              <li key={region}>
                {dict.regions[regionKey(region)]}
                <span>{(count === 1 ? content.oneProfile : content.manyProfiles).replace("{count}", String(count))}</span>
              </li>
            ))}
          </ul>
          <Link className="atlas-text-link" href="/global#country-directory">{content.directory}</Link>
        </div>
        <AtlasIllustration
          scene="transfer"
          caption={content.caption}
          sizes="(max-width: 700px) 91vw, (max-width: 1520px) 46vw, 690px"
        />
      </div>
    </section>
  );
}

export function AtlasShipping() {
  const { dict, language } = useLanguage();
  const content = dict.atlas.shipping;

  if (!shipping) return null;

  return (
    <section className="container-page atlas-shipping" aria-labelledby="atlas-shipping-title">
      <div className="atlas-chapter-intro">
        <h2 id="atlas-shipping-title">{pick(shipping.title, language)}</h2>
        <p>{pick(shipping.definition, language)}</p>
      </div>
      <div className="atlas-shipping-scenes">
        <div>
          <AtlasIllustration
            scene="quay"
            caption={content.quay.caption}
            sizes="(max-width: 700px) 91vw, (max-width: 1520px) 54vw, 810px"
          />
          <h3>{content.quay.title}</h3>
          <p>{content.quay.description}</p>
        </div>
        <div className="atlas-shipping-detail">
          <AtlasIllustration
            scene="lift"
            caption={content.lift.caption}
            sizes="(max-width: 700px) 91vw, (max-width: 1520px) 33vw, 490px"
          />
          <h3>{content.lift.title}</h3>
          <p>{content.lift.description}</p>
          <Link className="atlas-text-link mt-2" href="/supply-chain#lift-explorer">
            {dict.atlas.inspect}<span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </div>
      </div>
      <div className="atlas-shipping-note">
        <p>{content.handoffs}</p>
        <p>{content.unit}</p>
        <Link className="atlas-text-link" href="/supply-chain#concept-library">{content.library}</Link>
      </div>
    </section>
  );
}
