"use client";

/*
  SupplyChainView —— Supply Chain 页面的内容组合层

  为什么需要这一层，而不是让 page.tsx 自己拼？

  因为整页的文案（页头、SCOR、概念库）都要跟着语言变，
  而 page.tsx 必须留在服务端导出 metadata（"use client" 不允许 export metadata）。
  所以：page.tsx 只管 SEO，这一层负责把三个区块按顺序列出来。

  这个「服务端外壳 + 客户端组合层」的写法，TASK 05 / 06 的页面会原样复用。
*/

import AtlasIllustration from "@/components/editorial/AtlasIllustration";
import Section from "@/components/ui/Section";
import SectionHeader from "@/components/ui/SectionHeader";
import ScorFramework from "./ScorFramework";
import ConceptLibrary from "./ConceptLibrary";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function SupplyChainView() {
  const { dict } = useLanguage();

  return (
    <div className="interior-atlas interior-knowledge">
      <Section className="atlas-workspace interior-knowledge-intro">
        <div>
        <SectionHeader
          title={dict.supplyChain.title}
          description={dict.supplyChain.description}
          // 页面唯一主标题用 h1（G-01）；视觉仍是 text-h2，只改语义
          headingLevel="h1"
        />

        {/* SCOR：给整页一个坐标系 */}
        <nav aria-label={dict.supplyChain.title} className="flex flex-wrap gap-4 text-small font-medium text-deep">
          <a href="#concept-library" className="underline underline-offset-4">{dict.review.concepts}</a>
          <a href="#scor-processes" className="underline underline-offset-4">{dict.review.scor}</a>
          <a href="/tools" className="underline underline-offset-4">{dict.review.learn}</a>
        </nav>
        </div>
        <AtlasIllustration scene="quay" caption={dict.atlas.shipping.quay.caption} sizes="(max-width: 720px) 90vw, 440px" />
      </Section>

      <ConceptLibrary />
      <div className="interior-field">
        <Section className="interior-knowledge-spread">
          <div>
            <h2>{dict.atlas.shipping.lift.title}</h2>
            <p>{dict.atlas.shipping.lift.description}</p>
            <p>{dict.atlas.shipping.handoffs}</p>
            <p>{dict.atlas.shipping.unit}</p>
          </div>
          <AtlasIllustration scene="lift-study" caption={dict.atlas.shipping.lift.caption} sizes="(max-width: 720px) 90vw, 425px" />
        </Section>
      </div>
      <Section className="interior-scor">
        <ScorFramework />
        <p className="interior-art-credit mt-8">{dict.atlas.credit}</p>
      </Section>
    </div>
  );
}
