"use client";

import {useLanguage} from "@/components/providers/LanguageProvider";
import {useTrade} from "@/components/providers/TradeProvider";
import {type compareTrade, comparisonLabels, derivedLabels, type DerivedKind} from "@/lib/data/trade-derived";
import {formatMetricExact} from "@/lib/format-metric";
import {amount, Calculation} from "./TradeInsights";

export const pairKinds:DerivedKind[]=["balance","exportYoY","importYoY"];
type Pair = ReturnType<typeof compareTrade>;
export function pairUrl(a:string,b:string,year:string,kind:DerivedKind,flow=kind==="importYoY"?"imports":"exports",span?:string) {
  const params=new URLSearchParams({country:a,compare:b,flow,year,metric:kind});
  if(span) params.set("span",span);
  return "/analytics?"+params+"#trade-insights";
}

export function PairSummary({result:r}:{result:Pair}) {
  const {language:l}=useLanguage();
  const {data}=useTrade();
  const name=(code:string)=>data.countries.find(c=>c.code===code)?.name[l];
  if(r.status==="sameEconomy") return <p>{comparisonLabels.sameEconomy[l]}</p>;
  const sign=r.status!=="calculated"||r.display==="0.00"?"":r.display.startsWith("-")?"−":"+";
  return <div className="pair-values" data-kind={r.kind} aria-live="polite">
    <div><span>{name(r.leftCode)} − {name(r.rightCode)}</span>
      <strong>{r.status==="calculated" ? <>{sign}{formatMetricExact(r.display.replace(/^-/,""),l)} <small>{r.unit==="pp"?comparisonLabels.pp[l]:"USD"}</small></> :
        r.status==="unavailable" && r.left.status==="noPreviousYear" && r.right.status==="noPreviousYear"
          ? derivedLabels.noPreviousYear[l] : comparisonLabels[r.status][l]}</strong></div>
    {[r.left,r.right].map(side=><div key={side.country}>
      <span>{name(side.country)}</span><strong>{amount(side,l)}</strong>
    </div>)}
  </div>;
}

export function PairSources({result:r}:{result:Pair}) {
  const {language:l}=useLanguage();
  const {data}=useTrade();
  if(r.status==="sameEconomy") return null;
  return <details className="formula">
    <summary>{l==="zh"?"两国计算依据与来源":"Calculations and sources"}</summary>
    <p>{l==="zh"?"按两国各自对全球的未舍入数值相减，最后保留两位小数。":"Each economy’s worldwide figure is used at full precision. Only the final difference is rounded to two decimals."}</p>
    {[r.left,r.right].map(side=><div key={side.country}>
      <b>{data.countries.find(c=>c.code===side.country)?.name[l]} · {amount(side,l)}</b>
      <Calculation result={side}/>
    </div>)}
  </details>;
}
