"use client";
import "./atlas-home.css";

import { useEffect, useRef } from "react";

import { AtlasCountries, AtlasShipping } from "@/components/home/AtlasChapters";
import Hero from "@/components/home/Hero";
import NetworkCard from "@/components/cards/NetworkCard";
import InsightCard from "@/components/cards/InsightCard";
import CompanyCard from "@/components/cards/CompanyCard";
import ToolCard from "@/components/cards/ToolCard";
import Section from "@/components/ui/Section";
import SectionHeader from "@/components/ui/SectionHeader";
import Badge from "@/components/ui/Badge";
import DemoBadge from "@/components/ui/DemoBadge";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { pick } from "@/lib/i18n";
// 内容数据全部来自 lib/data —— 它背后是 data/*.json，数量和文案改那里即可
import {
  SNAPSHOT,
  NETWORK_MODULES,
  featuredConcepts,
  COMPANIES,
  regionKey,
  TOOLS,
} from "@/lib/data";

// 卡片网格间距也统一，避免每个区块自己定 gap
const GRID = "grid gap-4";

export default function Home() {
  const { language, dict } = useLanguage();
  const home = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("atlas-arrived");
        observer.unobserve(entry.target);
      }
    });
    home.current?.querySelectorAll("h2, .atlas-spread figure, .atlas-shipping-scenes figure, .section-spacing .grid > *, .atlas-region-index")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={home} className="atlas-home">
      {/* ---------- 2. Hero ---------- */}
      <Hero content={dict.hero} atlas={dict.atlas} />

      <AtlasCountries />
      <AtlasShipping />

      <div className="atlas-field">
        <Section>
          <SectionHeader title={dict.network.title} description={dict.network.description} />
          <div className={`${GRID} md:grid-cols-3`}>
            {NETWORK_MODULES.map((module) => (
              <NetworkCard
                key={module.href}
                title={pick(module.title, language)}
                description={pick(module.description, language)}
                href={module.href}
                exploreLabel={dict.network.explore}
              />
            ))}
          </div>
        </Section>
      </div>

      {/* ---------- 3. Global Snapshot ---------- */}
      <Section>
        <SectionHeader
          title={dict.snapshot.title}
        />

        <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-4`}>
          {SNAPSHOT.map((item) => (
            <div key={pick(item.label, language)}>
              <p className="atlas-value">{item.value}<span> {item.unit}</span></p>
              <p>{pick(item.label, language)}</p>
              <div className="mt-3">{item.kind === "demo" ? <DemoBadge label={dict.snapshot.demoBadge} /> : <Badge>{dict.snapshot.coverageBadge}</Badge>}</div>
              <p className="mt-3">{pick(item.note, language)}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- 5. Supply Chain Insights ---------- */}
      <Section>
        <SectionHeader
          title={dict.insights.title}
          description={dict.insights.description}
        />

        <div className={`${GRID} sm:grid-cols-2`}>
          {/*
            数据来自 concepts.json 里 featured = true 的那几条 ——
            和 Supply Chain 页是同一份数据，不留两份内容各自维护。
            跳转目标固定为 /supply-chain（V1 还没有概念详情子页）。
          */}
          {featuredConcepts().map((concept) => (
            <InsightCard
              key={concept.id}
              title={pick(concept.title, language)}
              summary={pick(concept.summary, language)}
              href="/supply-chain"
              readLabel={dict.insights.read}
            />
          ))}
        </div>
      </Section>

      {/* ---------- 6. Companies ---------- */}
      <Section className="atlas-company-section">
        <SectionHeader
          title={dict.companies.title}
          description={dict.companies.description}
        />

        <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-3`}>
          {/* Three company summaries; full profiles remain in the directory. */}
          {COMPANIES.slice(0, 3).map((company) => (
            <CompanyCard
              key={company.id}
              name={pick(company.name, language)}
              industry={dict.companies.industries[company.industry]}
              role={dict.companies.roles[company.role]}
              country={pick(company.country, language)}
              region={dict.regions[regionKey(company.region)]}
              summary={pick(company.summary, language)}
              keyActivities={company.keyActivities.map((activity) =>
                pick(activity, language),
              )}
              strength={pick(company.supplyChainStrength, language)}
              risk={pick(company.supplyChainRisk, language)}
              labels={dict.companies.labels}
              // 沿用改造前的行为：首页卡片点进去是 /companies（真实存在的页面，不是死链）
              href="/companies"
            />
          ))}
        </div>
        <a href="/companies" className="atlas-text-link mt-4">{dict.review.allCompanies}</a>
      </Section>

      {/* ---------- 7. Tools ---------- */}
      <Section>
        <SectionHeader
          title={dict.tools.title}
          description={dict.tools.description}
        />

        <div className={`${GRID} sm:grid-cols-2 lg:grid-cols-4`}>
          {TOOLS.map((tool) => (
            <ToolCard
              key={pick(tool.name, language)}
              name={pick(tool.name, language)}
              description={pick(tool.description, language)}
              formula={tool.formula}
              openLabel={dict.tools.open}
              href={tool.href}
            />
          ))}
        </div>

        {/* 诚实标注：不要把简单公式包装成企业级预测系统 */}
        <p className="mt-6 text-small text-mist">{dict.tools.disclaimer}</p>
      </Section>
      <p className="container-page atlas-illustration-credit">{dict.atlas.credit}</p>
    </div>
  );
}
