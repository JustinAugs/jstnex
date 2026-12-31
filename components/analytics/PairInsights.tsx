"use client";

import {useState} from "react";
import {useLanguage} from "@/components/providers/LanguageProvider";
import {useTrade} from "@/components/providers/TradeProvider";
import {compareTrade, comparisonLabels, derivedLabels, type DerivedKind} from "@/lib/data/trade-derived";
import {formatMetricExact} from "@/lib/format-metric";
import {amount, Calculation} from "./TradeInsights";

export const pairKinds:DerivedKind[]=["balance","exportYoY","importYoY"];
type Pair = ReturnType<typeof compareTrade>;
type Language = "en"|"zh";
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

type Props={a:string;b:string;kind:DerivedKind;setKind:(k:DerivedKind)=>void;
  years:string[];year:string;setYear:(year:string)=>void;span:string;setSpan:(value:string)=>void;flow:string;swap:()=>void};

function copyLabel(state:string,l:Language) {
  if(state==="ok") return l==="zh"?"已复制":"Copied";
  return l==="zh"?"复制比较链接":"Copy comparison link";
}

export default function PairInsights({a,b,year,years,kind,setKind,setYear,span,setSpan,flow,swap}:Props) {
  const {language:l}=useLanguage();
  const zh=l==="zh";
  const {data,calculate}=useTrade();
  const rows=years.map(y=>compareTrade(calculate,a,b,y,kind));
  const selected=years.indexOf(year);
  const current=rows[selected];
  const [copied,setCopied]=useState("");
  const url=pairUrl(a,b,year,kind,flow,span);
  const divider=kind==="balance"?1e9:1;
  const series=(key:"left"|"right")=>rows.map(r=>{
    if(r.status!=="calculated") return null;
    const x=r[key].exact;
    return Number(x.numerator)/Number(x.denominator)/divider;
  });
  const lines=[series("left"),series("right")];
  const values=lines.flat().map(v=>v??0);
  const max=Math.max(0,...values),min=Math.min(0,...values);
  const rough=(max-min)/4||1;
  const power=10**Math.floor(Math.log10(rough));
  const step=Math.ceil(rough/power)*power;
  const top=Math.ceil(max/step)||(!min?1:0),bottom=Math.floor(min/step);
  const x=(i:number)=>1000*i/Math.max(1,years.length-1);
  const y=(v:number)=>200*(top-v/step)/(top-bottom);
  const unit=kind==="balance"?(zh?"十亿美元":"USD billions"):"%";
  return <section id="trade-insights" className="insights pair-panel" aria-labelledby="pair-heading">
    <div className="insight-head">
      <h2 id="pair-heading">{zh?"双经济体比较":"Compare economies"}</h2>
      <button className="pair-swap" onClick={swap}>⇄ {zh?"交换顺序":"Swap order"}</button>
      <select aria-label={zh?"分析年份":"Analysis year"} value={year} onChange={e=>setYear(e.target.value)}>
        {data.periods.slice().reverse().map(v=><option key={v}>{v}</option>)}
      </select>
    </div>
    <div className="pair-tabs">{pairKinds.map(k=><button key={k} aria-pressed={k===kind} onClick={()=>setKind(k)}>
      {k==="balance"?(zh?"贸易差额":"Balance"):derivedLabels[k][l]}
    </button>)}</div>
    <PairSummary result={current}/>
    <div className="pair-scale">
      <div className="insight-caption">{derivedLabels[kind][l]} · {unit}</div>
      <select aria-label={zh?"比较时间范围":"Comparison range"} value={span} onChange={e=>setSpan(e.target.value)}>
        {["5","10","20","all"].map(n=><option key={n} value={n}>
          {n==="all"?(zh?"全部年份":"All years"):zh?"近 "+n+" 年":"Last "+n+" years"}
        </option>)}
      </select>
    </div>
    <div className="pair-plot">
      {Array.from({length:top-bottom+1},(_,i)=><span key={i} data-zero={i===top}
        style={{top:i*100/(top-bottom)+"%"}}><b>{Number(((top-i)*step).toPrecision(6))}</b></span>)}
      <svg aria-hidden="true" viewBox="0 0 1000 200" preserveAspectRatio="none">
        <path d={"M"+x(selected)+" 0v200"} stroke="#8ba1b4" strokeDasharray="3 4"/>
        {lines.map((line,j)=><path key={j} d={line.map((v,i)=>v===null?"":(line[i-1]==null?"M":"L")+x(i)+" "+y(v)).join(" ")}
          stroke={j?"#b44b19":"#1c669e"} strokeDasharray={j?"7 4":undefined} fill="none"
          strokeWidth="2.6" vectorEffect="non-scaling-stroke" />)}
      </svg>
      {lines.map((line,j)=>{
        const v=line[selected];
        return v!==null && <i key={j} style={{left:x(selected)/10+"%",top:y(v)/2+"%"}}/>;
      })}
      <input type="range" min={0} max={years.length-1} value={selected}
        aria-label={zh?"图表年份":"Chart year"} aria-valuetext={year}
        onChange={e=>setYear(years[Number(e.target.value)])}
        onPointerMove={e=>{
          if(e.pointerType!=="mouse") return;
          const box=e.currentTarget.getBoundingClientRect();
          const next=years[Math.round((e.clientX-box.left)/box.width*(years.length-1))];
          if(next && next!==year) setYear(next);
        }}/>
    </div>
    <div className="bar-years"><span>{years[0]}</span><strong>{year}</strong><span>{years.at(-1)}</span></div>
    <p className="pair-note">{zh?"两国各自对全球的指标，差值按未舍入数值计算。":"Worldwide figures for each economy. Differences use unrounded values."}</p>
    <div className="insight-end">
      <PairSources result={current}/>
      <button className="pair-copy" aria-live="polite" onClick={async()=>{
        try {await navigator.clipboard.writeText(new URL(url,location.origin).href);setCopied(url);}
        catch {setCopied("manual");}
      }}>{copyLabel(copied===url?"ok":"",l)}</button>
      {copied==="manual"&&<a href={url}>{zh?"打开可分享链接":"Open shareable link"} ↗</a>}
    </div>
  </section>;
}
