'use client';

import React from 'react';
import { useSettingsStore } from '../store/settingsStore';

export const BackgroundLayer: React.FC = () => {
  const { overlayOpacity, getActiveTheme, selectedPresetId, customYoutubeUrl } = useSettingsStore();
  const theme = getActiveTheme();

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden select-none pointer-events-none">
      {/* 1. Solid Minimal Background */}
      {theme.type === 'solid' && (
        <div
          className="absolute inset-0 w-full h-full transition-colors duration-700 ease-out"
          style={{ backgroundColor: theme.value }}
        />
      )}

      {/* 2. Scenic Photo Background */}
      {theme.type === 'image' && (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-700 ease-out"
          style={{ backgroundImage: `url(${theme.value})` }}
        />
      )}

      {/* 3. Ambient Video Background */}
      {theme.type === 'video' && (
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
          src={theme.value}
        />
      )}

      {/* 4. Custom YouTube Stream */}
      {selectedPresetId === 'custom-youtube' && customYoutubeUrl && (
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden scale-125">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${customYoutubeUrl}?autoplay=1&mute=1&controls=0&loop=1&playlist=${customYoutubeUrl}&showinfo=0&rel=0`}
            title="Ambient Video Background"
            allow="autoplay; encrypted-media"
          />
        </div>
      )}

      {/* 5. Adjustable Dark Overlay Tint */}
      {overlayOpacity > 0 && (
        <div
          className="absolute inset-0 w-full h-full transition-opacity duration-300 pointer-events-none"
          style={{
            backgroundColor: '#000000',
            opacity: overlayOpacity,
          }}
        />
      )}
    </div>
  );
};
