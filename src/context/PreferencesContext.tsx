import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { ColorMode } from '@/theme/theme';

export type Density = 'compact' | 'comfortable';

interface Preferences {
  mode: ColorMode;
  density: Density;
  pageSize: number;
}

interface PreferencesValue extends Preferences {
  toggleMode: () => void;
  setDensity: (density: Density) => void;
  setPageSize: (pageSize: number) => void;
}

const STORAGE_KEY = 'ops-console:preferences';
const DEFAULTS: Preferences = { mode: 'light', density: 'comfortable', pageSize: 15 };

function load(): Preferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Preferences>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>(load);

  const update = useCallback((patch: Partial<Preferences>) => {
    setPrefs((current) => {
      const next = { ...current, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Not saving is fine: the choice still applies to this session.
      }
      return next;
    });
  }, []);

  const value = useMemo<PreferencesValue>(
    () => ({
      ...prefs,
      toggleMode: () => update({ mode: prefs.mode === 'dark' ? 'light' : 'dark' }),
      setDensity: (density) => update({ density }),
      setPageSize: (pageSize) => update({ pageSize }),
    }),
    [prefs, update],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider');
  return value;
}
