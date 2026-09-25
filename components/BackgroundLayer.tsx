'use client';

import React from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { BACKGROUND_PRESETS } from '../lib/backgrounds';

export const BackgroundLayer: React.FC = () => {
  const { selectedPresetId, customImageUrl, customYoutubeUrl, overlayOpacity } = useSettingsStore();

  const preset = BACKGROUND_PRESETS.find((p) => p.id === selectedPresetId);

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden select-none pointer-events-none">
      {/* 1. Gradient / Image Background */}
      {preset?.type === 'gradient' && (
        <div
          className="absolute inset-0 w-full h-full transition-all duration-700 ease-out"
          style={{ background: preset.value }}
        />
      )}

      {preset?.type === 'image' && (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-700 ease-out"
          style={{ backgroundImage: `url(${preset.value})` }}
        />
      )}

      {preset?.type === 'video' && (
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
          src={preset.value}
        />
      )}

      {/* Custom Image Background */}
      {selectedPresetId === 'custom-image' && customImageUrl && (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-700 ease-out"
          style={{ backgroundImage: `url(${customImageUrl})` }}
        />
      )}

      {/* Custom YouTube Background */}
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

      {/* 2. Adjustable Dark Overlay Tint (Configured via Slider) */}
      <div
        className="absolute inset-0 w-full h-full transition-opacity duration-300 backdrop-blur-[1px]"
        style={{
          backgroundColor: '#000000',
          opacity: overlayOpacity,
        }}
      />
    </div>
  );
};
