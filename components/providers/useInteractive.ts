"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const ready = () => true;
const prerender = () => false;

// Keep JS-only controls disabled until React has attached their handlers.
export function useInteractive() {
  return useSyncExternalStore(subscribe, ready, prerender);
}
