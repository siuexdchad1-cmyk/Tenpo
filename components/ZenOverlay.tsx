'use client';

import React, { useEffect, useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { useTimerStore } from '../store/timerStore';

interface ZenOverlayProps {
  children: (isZenFaded: boolean) => React.ReactNode;
}

export const ZenOverlay: React.FC<ZenOverlayProps> = ({ children }) => {
  const { zenModeEnabled } = useSettingsStore();
  const { isRunning } = useTimerStore();
  const [isZenFaded, setIsZenFaded] = useState(false);

  useEffect(() => {
    if (!zenModeEnabled || !isRunning) {
      setIsZenFaded(false);
      return;
    }

    let timeoutId: NodeJS.Timeout;

    const resetInactivityTimer = () => {
      setIsZenFaded(false);
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setIsZenFaded(true);
      }, 4000);
    };

    window.addEventListener('mousemove', resetInactivityTimer);
    window.addEventListener('keydown', resetInactivityTimer);
    window.addEventListener('click', resetInactivityTimer);
    window.addEventListener('touchstart', resetInactivityTimer);

    // Initial timeout
    timeoutId = setTimeout(() => {
      setIsZenFaded(true);
    }, 4000);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('mousemove', resetInactivityTimer);
      window.removeEventListener('keydown', resetInactivityTimer);
      window.removeEventListener('click', resetInactivityTimer);
      window.removeEventListener('touchstart', resetInactivityTimer);
    };
  }, [zenModeEnabled, isRunning]);

  return <>{children(isZenFaded)}</>;
};
