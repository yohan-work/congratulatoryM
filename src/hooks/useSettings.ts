import { useEffect, useState } from 'react';
import type { Settings } from '../types/gift';
import { defaultSettings, loadSettingsFromStorage, saveSettingsToStorage } from '../utils/storage';

export function useSettings() {
  const [settings, setSettingsState] = useState<Settings>(() => loadSettingsFromStorage());

  useEffect(() => {
    saveSettingsToStorage(settings);
  }, [settings]);

  const updateSettings = (updater: Partial<Settings> | ((current: Settings) => Settings)) => {
    setSettingsState((current) => {
      if (typeof updater === 'function') return updater(current);
      return { ...current, ...updater };
    });
  };

  const resetSettings = () => setSettingsState(defaultSettings);

  return { settings, updateSettings, resetSettings };
}
