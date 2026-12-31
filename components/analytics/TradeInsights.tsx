"use client";
import { useState } from "react";
import { useTrade } from "@/components/providers/TradeProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { derivedLabels as labels, type DerivedKind, type createTradeCalculator } from "@/lib/data/trade-derived";
import { formatMetricExact } from "@/lib/format-metric";

type Result = ReturnType<ReturnType<typeof createTradeCalculator>>;
const kinds: DerivedKind[] = ["balance","exportYoY","importYoY"];
export const insightUrl = (r:Result) => `/analytics?country=${r.country}&flow=${r.kind==="importYoY"?"imports":"exports"}&year=${r.year}&metric=${r.kind}#trade-insights`;

export function amount(r:Result,lang:"en"|"zh") {
  if (r.status!=="calculated") return labels[r.status][lang];
  const sign=r.display.startsWith("-")?"−":r.display==="0.00"?"":"+";
  return sign+formatMetricExact(r.display.replace(/^-/,""),lang)+(r.unit==="%"?"%":" USD");
}

export function Calculation({result:r}:{result:Result}) {
  const {language:l}=useLanguage();
  const {data}=useTrade();
  const zh=l==="zh";
  if (r.status!=="calculated") return <p>{labels[r.status][l]}</p>;
  const balance=r.kind==="balance";
  return <details className="formula">
    <summary>{zh?"计算依据与来源":"Calculation and sources"}</summary>
    <p>{labels.calculated[l]} · {balance ? (zh?"出口额 − 进口额":"Exports − imports") :
      (zh?"（本年值 − 上年值）÷ 上年值 × 100%":"(Current − previous) ÷ previous × 100%")}</p>
    {r.inputs.map(row=><p key={row.period+row.indicatorId}>
      <a href={row.url} target="_blank" rel="noopener noreferrer">{row.period} {row.indicatorId.startsWith("exports")?(zh?"出口额":"Exports"):(zh?"进口额":"Imports")} ↗</a>
      {" · "}{formatMetricExact(row.value,l)} USD
    </p>)}
    <p>{amount(r,l)} · {zh?"按当年美元计算，结果保留两位小数。":"Current USD inputs. Results rounded to two decimals."}</p>
    <p>{data.sources.find(s=>s.id===r.inputs[0].sourceId)?.attribution[l]} <a href={r.inputs[0].license}>CC BY 4.0</a></p>
  </details>;
}

export default function TradeInsights({code,year,years,initial,onKind,onYear}:{
  code:string;year?:string;years?:string[];initial?:string|null;onKind?:(k:DerivedKind)=>void;onYear?:(y:string)=>void;
}) {
  const {data,calculate}=useTrade();
  const {language:l}=useLanguage();
  const zh=l==="zh";
  const [local,setLocal]=useState(data.periods.at(-1)!);
  const [kind,setKind]=useState<DerivedKind>(kinds.find(k=>k===initial)??"balance");
  const period=year??local;
  const setYear=onYear??setLocal;
  const current=calculate(code,period,kind);
  const points=(years??[]).map(y=>calculate(code,y,kind));
  const values=points.map(r=>r.status==="calculated"?Number(r.exact.numerator)/Number(r.exact.denominator):null);
  const scale=kind==="balance"?1e9:1;
  const scaled=values.map(v=>(v??0)/scale);
  const high=Math.max(0,...scaled), low=Math.min(0,...scaled);
  const rawStep=(high-low)/4||1;
  const magnitude=10**Math.floor(Math.log10(rawStep));
  const step=Math.ceil(rawStep/magnitude)*magnitude;
  const top=Math.ceil(high/step)||(!low?1:0);
  const bottom=Math.floor(low/step);
  const span=top-bottom;
  const zero=top/span*100;
  const name=data.countries.find(c=>c.code===code)?.name[l];
  return <section className="insights" id="trade-insights" aria-labelledby="insights-heading">
    <div className="insight-head">
      <h2 id="insights-heading">{name} · {zh?"贸易差额与增速":"Balance and growth"}</h2>
      <select aria-label={zh?"分析年份":"Analysis year"} value={period} onChange={e=>setYear(e.target.value)}>
        {data.periods.slice().reverse().map(y=><option key={y}>{y}</option>)}
      </select>
    </div>
    <div className="insight-tabs">
      {kinds.map(k=>{
        const r=calculate(code,period,k);
        return <button type="button" key={k} aria-pressed={kind===k} onClick={()=>{setKind(k);onKind?.(k);}}>
          <span>{k==="balance"?(zh?"贸易差额":"Balance"):labels[k][l]}
          {r.status==="calculated"&&r.direction?" · "+labels[r.direction][l]:""}</span>
          <strong>{amount(r,l)}</strong>
        </button>;
      })}
    </div>
    {years&&<>
      <div className="insight-caption">{labels[kind][l]} · {years[0]}–{years.at(-1)} · {kind==="balance"?(zh?"十亿美元":"USD billions"):"%"}</div>
      <div className="signed-chart">
        <div aria-hidden="true">{Array.from({length:span+1},(_,i)=>
          <span key={i}>{Number(((top-i)*step).toPrecision(4))}</span>)}</div>
        <div className="signed-bars" role="group" aria-label={labels[kind][l]}>
          {Array.from({length:span+1},(_,i)=>
            <span aria-hidden="true" key={i} className={i===top?"axis-zero":"axis-guide"} style={{top:i/span*100+"%"}}/>)}
          {points.map((p,i)=>{
            const v=values[i];
            const negative=v!==null&&v<0;
            const text=p.year+" · "+amount(p,l);
            return <button type="button" key={p.year} aria-label={text} title={text}
              aria-pressed={period===p.year} tabIndex={period===p.year?0:-1}
              onClick={()=>setYear(p.year)}
              onPointerEnter={e=>{if(e.pointerType==="mouse")setYear(p.year)}}
              onKeyDown={e=>{
                if (!["ArrowRight","ArrowLeft"].includes(e.key))return;
                e.preventDefault();
                const next=i+(e.key==="ArrowRight"?1:-1);
                if(years[next]){
                  setYear(years[next]);
                  (e.currentTarget.parentElement?.querySelectorAll("button")[next] as HTMLButtonElement)?.focus();
                }
              }}>
              {v===null?<span>–</span>:<i data-negative={negative} style={{
                top:(negative?zero:zero-Math.abs(v)/scale/step/span*100)+"%",height:Math.abs(v)/scale/step/span*100+"%"}}/>}
            </button>;
          })}
        </div>
      </div>
      <div className="bar-years"><span>{years[0]}</span><strong>{period} · {amount(current,l)}</strong><span>{years.at(-1)}</span></div>
    </>}
    <div className="insight-end">
      <Calculation result={current}/>
      {!years&&<a href={insightUrl(current)}>{zh?"查看趋势":"Explore trend"} →</a>}
    </div>
  </section>;
}
