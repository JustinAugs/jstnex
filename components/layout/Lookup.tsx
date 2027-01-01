"use client";

import { useInteractive } from "../providers/useInteractive";
import {useTrade} from "@/components/providers/TradeProvider";
import {Calculation, amount, insightUrl} from "@/components/analytics/TradeInsights";
import {PairSources, PairSummary, pairUrl} from "@/components/analytics/PairSummary";
import {compareTrade, derivedLabels} from "@/lib/data/trade-derived";
import { useEffect, useRef, useState } from "react";
import { lookupAnswer } from "@/lib/retrieval";
import { formatMetricExact } from "@/lib/format-metric";
import { useLanguage } from "../providers/LanguageProvider";
import { useMotion } from "./Passage";

function Lens() {
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5"/>
  </svg>;
}

export default function Lookup({closeMenu}: {closeMenu: () => void}) {
  const interactive = useInteractive();
  const {dict:{lookup:t}}=useLanguage();
  // The browser may dispatch close after a subsequent shortcut has reopened the dialog.
  const sequence = useRef(0);
  const [session, setSession] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.isComposing || e.repeat || e.altKey || e.shiftKey || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      const active=document.querySelector("dialog[open]");
      if (active && !active.matches(".trade-lookup")) return;
      e.preventDefault();
      if (active) active.querySelector<HTMLInputElement>("input[type=search]")?.select();
      else trigger.current?.click();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return <>
    <button ref={trigger} type="button" className="lookup-open" disabled={!interactive} aria-label={t.title} aria-haspopup="dialog"
      aria-keyshortcuts="Control+k Meta+k" title={t.title + " (⌘/Ctrl K)"} onClick={() => {
        closeMenu();
        trigger.current?.focus({preventScroll:true});
        setSession(++sequence.current);
      }}><Lens/><span>{t.open}</span></button>
    {session !== null && <LookupDialog key={session}
      onDismiss={() => setSession(current => current === session ? null : current)}/>}
  </>;
}

// Mount only on demand. Keep the trigger synchronous even on slow connections.
function LookupDialog({onDismiss}:{onDismiss:()=>void}) {
  const {data,calculate}=useTrade();
  const {language, dict: {lookup: t}} = useLanguage();
  const {paused} = useMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [empty, setEmpty] = useState(false);
  const [reply, setReply] = useState<ReturnType<typeof lookupAnswer> | null>(null);
  const [code, setCode] = useState("CN");
  const years = data.periods;
  const latest = years.at(-1) ?? "";
  const [year, setYear] = useState(latest);
  const zh = language === "zh";
  const countries = data.countries.filter(c => data.observations.some(r => r.recordId === c.code));

  const question = (countryCode: string, period: string, incoming=false) => {
    const name = countries.find(c => c.code === countryCode)?.name[language] ?? countryCode;
    return zh ? name + period + (incoming ? "年货物与服务进口额" : "年货物与服务出口额") : (incoming ? "Imports" : "Exports") + " of goods and services from " + (countryCode === "US" ? "the " : "") + name + " in " + period;
  };
  const current = question(code, year);
  const result = reply ?? lookupAnswer(current,data,{},language,calculate);
  const observed = result.status === "observed";
  const derived = result.status==="derived" ? result.result : null;
  const pair=result.status==="pair" ? compareTrade(calculate,result.a,result.b,result.year,result.kind) : null;
  const pairContext=result.status==="pair" || result.status==="pairPrompt" ? result.context.pair : null;
  const active = observed || !!derived || !!pairContext;
  const pending = result.status === "clarify" ? result.context : undefined;
  const needsDirection = pending && "analysis" in pending && pending.analysis==="growth";
  const run = (text: string) => {
    // Initial example does not count as an explicit question.
    const context = reply?.status === "observed"
      ? { code: reply.country.code, period: reply.period, exports: !reply.imports, imports: reply.imports } : reply?.status==="derived" || reply?.status==="pair" || reply?.status==="pairPrompt" ? reply.context : pending;
    const next = lookupAnswer(text, data, context ?? {}, language,calculate);
    if (next.status==="derived") { setCode(next.context.code); setYear(next.context.period); }
    if (next.status === "observed") {
      setCode(next.country.code);
      setYear(next.period);
    }
    setEmpty(!text);
    setReply(next);
    setQuery("");
    input.current?.focus();
  };
  const select = (countryCode: string, period: string, incoming=observed && result.imports) => {
    setCode(countryCode);
    setYear(period);
    setEmpty(false);
    setReply(lookupAnswer(question(countryCode,period,incoming),data,{},language,calculate));
    setQuery("");
  };
  const prompt = result.status === "clarify" ? ({country:t.askCountry, year:t.askYear, metric:needsDirection ? (zh?"要查出口同比还是进口同比？":"Export YoY or import YoY?") : t.askMetric})[result.need] : "";
  useEffect(()=>{
    dialog.current?.showModal();
    input.current?.focus();
  },[]);
  return (
    <dialog className="trade-lookup" ref={dialog} aria-labelledby="lookup-title" data-paused={paused}
      onClose={onDismiss}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div className="lookup-body">
        <div className="lookup-top">
          <h2 id="lookup-title">{t.title}</h2>
          <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}>×</button>
        </div>
        <form onSubmit={e => { e.preventDefault(); run(query.trim()); }}>
          <Lens/>
          <input ref={input} aria-label={t.question} type="search" autoComplete="off" maxLength={220}
            placeholder={active && reply ? t.follow : t.placeholder} value={query} onChange={e => setQuery(e.target.value)}/>
          <button type="submit">{t.submit}</button>
        </form>
        <div className="lookup-examples">
          <span>{t.examples}</span>
          <button type="button" onClick={()=>run(zh ? "中国"+latest+"年贸易差额" : "China trade balance in "+latest)}>{zh?"贸易差额":"Trade balance"}</button>
          <button type="button" onClick={()=>run(zh ? "中国"+latest+"年出口同比" : "China export YoY in "+latest)}>{zh?"出口同比":"Export YoY"}</button>
          {[question("CN",latest), t.example].map(sample =>
            <button key={sample} type="button" onClick={() => run(sample)}>{sample === t.example ? sample : (zh ? `中国 ${latest} 年出口额` : `China’s ${latest} exports`)}</button>)}
          <button type="button" onClick={()=>run(zh?"中国和美国"+latest+"年出口同比":"Compare China and US export growth in "+latest)}>{zh?"两国比较":"Compare economies"}</button>
        </div>
        {pairContext ? <div className="lookup-controls pair-controls">
          <span>{[pairContext.a,pairContext.b].map(c=>countries.find(v=>v.code===c)?.name[language]).join(" − ")}</span>
          <button type="button" onClick={()=>run("swap")}>⇄ {zh?"交换":"Swap"}</button>
          <select aria-label={t.year} value={pairContext.year??""} onChange={e=>run(e.target.value)}>
            <option value="" disabled>{t.year}</option>
            {years.slice().reverse().map(y=><option key={y}>{y}</option>)}
          </select>
          <div>{(["balance","exportYoY","importYoY"] as const).map(k=>
            <button type="button" key={k} aria-pressed={k===pairContext.kind}
              onClick={()=>run(k==="balance"?"trade balance":k==="exportYoY"?"export growth":"import growth")}>
              {k==="balance"?(zh?"贸易差额":"Balance"):derivedLabels[k][language]}
            </button>)}</div>
        </div> : <div className="lookup-controls">
          <select aria-label={t.country} value={active ? code : pending?.code ?? ""}
            onChange={e => derived ? run("How about "+e.target.value) : pending ? run(countries.find(c=>c.code===e.target.value)!.name[language]) : select(e.target.value, year)}>
            <option disabled value="">{t.country}</option>
            {countries.map(c => <option key={c.code} value={c.code}>{c.name[language]}</option>)}
          </select>
          <div role="group" aria-label={t.askMetric}>
            {[false,true].map(incoming => <button key={String(incoming)} type="button"
              aria-pressed={observed ? result.imports===incoming : !!(incoming ? pending?.imports : pending?.exports)}
              onClick={() => pending ? run(incoming ? "imports" : "exports") : select(code,year,incoming)}>
              {needsDirection ? derivedLabels[incoming?"importYoY":"exportYoY"][language] :
                zh ? (incoming ? "进口额" : "出口额") : (incoming ? "Imports" : "Exports")}
            </button>)}
          </div>
          <select aria-label={t.year} value={active ? year : pending?.period ?? ""}
            onChange={e => derived ? run(e.target.value) : pending ? run(e.target.value + (zh ? "年" : "")) : select(code, e.target.value)}>
            <option value="" disabled>{t.year}</option>
            {years.slice().reverse().map(y => <option key={y}>{y}</option>)}
          </select>
        </div>}
        <div className="lookup-answer" role="status" aria-atomic="true">
          {result.status==="pair" && pair ? <>
            <p>{result.year} · {derivedLabels[result.kind][language]}</p>
            <PairSummary result={pair}/>
            <p>{zh?"比较各自对全球的指标，按未舍入数值计算。":"Worldwide figures compared before rounding."}</p>
          </> : result.status==="derived" ? <>
            <p>{data.countries.find(c=>c.code===result.result.country)?.name[language]} · {result.result.year} · {derivedLabels[result.result.kind][language]}</p>
            <p className="lookup-value">{amount(result.result,language)}</p>
            <p>{result.result.status==="calculated" && <>{result.result.direction && derivedLabels[result.result.direction][language]+" · "}{derivedLabels.calculated[language]}</>}</p>
          </> : observed ? <>
            <svg className="lookup-ship" viewBox="0 0 170 100" fill="none" aria-hidden="true">
              <path d="M0 77Q24 73 58 81T173 72M10 86Q42 81 71 89T175 81M60 96Q112 104 175 90" stroke="#a4ccec" strokeWidth="1.6"/>
              <g transform="translate(26 10)">
                <path d="M9 50h83l9-6h25l-14 22H24Z" fill="#34679b"/>
                <path d="M21 62h94l-3 5H24Z" fill="#e95d26"/>
                <path d="M20 49V25h18v24M17 26v-5h24v5" fill="#fff"/>
                <path d="M19 24h20M29 20V8m-5 6h10" stroke="#34679b" strokeWidth="2"/>
                <path d="M44 44h54M44 33h35" stroke="#86b6dd" strokeWidth="9" strokeDasharray="16 3"/>
                <path d="M82 33h16M63 22h16" stroke="#f28c55" strokeWidth="9"/>
              </g>
            </svg>
            <p>{result.country.name[language]} · {result.period} · {result.label}</p>
            <p className="lookup-value" key={result.id}>{formatMetricExact(result.value, language)} <small>USD</small></p>
            <p>{result.citation.publisher} · {result.citation.dataset}</p>
          </> : <>
            <strong>{empty ? t.empty : prompt || result.text}</strong>
            {result.status === "navigation" ?
              <><p>{result.definition}</p>
              <a href={result.url} onClick={() => {
                dialog.current?.close();
                if (location.pathname === "/supply-chain") {
                  window.dispatchEvent(new CustomEvent("jstnex:concept", {detail: result.id}));
                }
              }}>{t.library} →</a></> :
              <p>{t.scope.replace("{range}",years[0] + "–" + latest)}</p>}
          </>}
        </div>
        {result.status==="pair" && pair && <div className="lookup-foot">
          <PairSources result={pair}/>
          <a href={pairUrl(result.a,result.b,result.year,result.kind)} onClick={()=>dialog.current?.close()}>
            {zh?"查看比较图":"Compare trends"} →
          </a>
        </div>}
        {derived && <div className="lookup-foot">
          {derived.status==="calculated" && <Calculation result={derived}/>}
          <a href={insightUrl(derived)} onClick={()=>dialog.current?.close()}>{zh?"查看趋势":"Explore trend"} →</a>
        </div>}
        {observed && <div className="lookup-foot">
          <details key={result.id}>
            <summary>{t.source}</summary>
            <p>{result.citation.attribution}</p>
            <p>{t.checked} · {result.citation.checkedAt}</p>
            <a href={result.citation.url} target="_blank" rel="noopener noreferrer">{result.series} ↗</a>
            <a href={result.citation.license} target="_blank" rel="noopener noreferrer">{t.license} ↗</a>
          </details>
          <a href={`/analytics?country=${result.country.code}&flow=${result.imports ? "imports" : "exports"}&year=${result.period}#exact-values`} onClick={() => dialog.current?.close()}>{t.compare} →</a>
        </div>}
      </div>
    </dialog>
  );
}
