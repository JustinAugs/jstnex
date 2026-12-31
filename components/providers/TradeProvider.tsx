"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { LookupPayload } from "@/lib/data/lookup";
import { createTradeCalculator } from "@/lib/data/trade-derived";

function unpack(packed: LookupPayload) {
  const data = {
    ...packed,
    observations: packed.series.flatMap(({fields,values}) =>
      values.map((value,index) => ({...fields,period:packed.periods[index],value}))),
  };
  return { data, calculate: createTradeCalculator(data) };
}
const Context = createContext<ReturnType<typeof unpack> | null>(null);

export function TradeProvider({packed,children}:{packed: LookupPayload; children:ReactNode}) {
  const value = useMemo(() => unpack(packed), [packed]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useTrade() {
  const context = useContext(Context);
  if (!context) throw new Error("Missing TradeProvider");
  return context;
}
