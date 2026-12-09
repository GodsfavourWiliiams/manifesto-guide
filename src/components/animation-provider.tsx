"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MotionConfig, useReducedMotion } from "motion/react";

type Preferences = {
  largeText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  lowData: boolean;
};
const defaults: Preferences = {
  largeText: false,
  highContrast: false,
  reducedMotion: false,
  lowData: false,
};
const key = "manifesto-reading-preferences";
let memory = "";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(key, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(key, callback);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(key) ?? memory;
  } catch {
    return memory;
  }
}
const PreferencesContext = createContext<{
  settings: Preferences;
  reducedMotion: boolean;
  update: (name: keyof Preferences, value: boolean) => void;
}>({ settings: defaults, reducedMotion: false, update: () => {} });
export const usePreferences = () => useContext(PreferencesContext);

export function AnimationProvider({ children }: { children: ReactNode }) {
  const stored = useSyncExternalStore(subscribe, snapshot, () => "");
  const systemReduced = useReducedMotion();
  const settings = useMemo(() => {
    try {
      const value = JSON.parse(stored);
      return Object.fromEntries(
        Object.keys(defaults).map((name) => [name, value[name] === true]),
      ) as Preferences;
    } catch {
      return defaults;
    }
  }, [stored]);
  const reducedMotion = settings.reducedMotion || systemReduced === true;
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.largeText = String(settings.largeText);
    root.dataset.highContrast = String(settings.highContrast);
    root.dataset.reducedMotion = String(reducedMotion);
  }, [settings, reducedMotion]);
  function update(name: keyof Preferences, value: boolean) {
    memory = JSON.stringify({ ...settings, [name]: value });
    try {
      localStorage.setItem(key, memory);
    } catch {
      /* Preferences still work for this session. */
    }
    window.dispatchEvent(new Event(key));
  }
  return (
    <PreferencesContext value={{ settings, reducedMotion, update }}>
      <MotionConfig reducedMotion={settings.reducedMotion ? "always" : "user"}>
        {children}
      </MotionConfig>
    </PreferencesContext>
  );
}
