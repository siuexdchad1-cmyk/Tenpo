'use client';

import React, { useState, useRef } from 'react';
import { Modal } from '../ui/Modal';
import { Slider } from '../ui/Slider';
import { useSettingsStore, CustomTimerStyleOption } from '../../store/settingsStore';
import { THEME_PRESETS, TenpoTheme } from '../../lib/backgrounds';
import {
  Palette,
  Check,
  Upload,
  Image as ImageIcon,
  Sliders,
  Sparkles,
  Mountain,
  Square,
  Wand2,
} from 'lucide-react';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({ isOpen, onClose }) => {
  const {
    selectedPresetId,
    setSelectedPresetId,
    customImageUrl,
    customThemeStyle,
    customTextColor,
    setCustomTheme,
    overlayOpacity,
    setOverlayOpacity,
  } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<'scenic' | 'solid' | 'custom'>('scenic');
  const [customInputUrl, setCustomInputUrl] = useState(customImageUrl);
  const [selectedStyle, setSelectedStyle] = useState<CustomTimerStyleOption>(customThemeStyle);
  const [selectedColor, setSelectedColor] = useState(customTextColor);
  const [previewImage, setPreviewImage] = useState(customImageUrl);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setPreviewImage(result);
        setCustomInputUrl(result);
        setCustomTheme(result, selectedStyle, selectedColor);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCustom = () => {
    if (!customInputUrl && !previewImage) return;
    const img = previewImage || customInputUrl;
    setCustomTheme(img, selectedStyle, selectedColor);
    onClose();
  };

  const scenicThemes = THEME_PRESETS.filter((t) => t.category === 'scenic');
  const solidThemes = THEME_PRESETS.filter((t) => t.category === 'solid');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wallpaper & Theme Studio" maxWidth="max-w-2xl">
      <div className="flex flex-col gap-5 text-foreground">
        {/* Category Tabs */}
        <div className="flex items-center p-1 rounded-2xl bg-black/40 border border-white/10 text-xs">
          <button
            onClick={() => setActiveTab('scenic')}
            className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 font-medium transition-all ${
              activeTab === 'scenic'
                ? 'bg-primary text-primary-foreground font-semibold shadow-md'
                : 'text-foreground/60 hover:text-foreground'
            }`}
          >
            <Mountain size={14} />
            <span>Scenic & Mountains</span>
          </button>

          <button
            onClick={() => setActiveTab('solid')}
            className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 font-medium transition-all ${
              activeTab === 'solid'
                ? 'bg-primary text-primary-foreground font-semibold shadow-md'
                : 'text-foreground/60 hover:text-foreground'
            }`}
          >
            <Square size={14} />
            <span>Minimal Solid</span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 font-medium transition-all ${
              activeTab === 'custom'
                ? 'bg-primary text-primary-foreground font-semibold shadow-md'
                : 'text-foreground/60 hover:text-foreground'
            }`}
          >
            <Wand2 size={14} />
            <span>Custom Theme</span>
          </button>
        </div>

        {/* 1. Scenic Mountain & Atmosphere Grid */}
        {activeTab === 'scenic' && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {scenicThemes.map((theme) => {
                const isSelected = selectedPresetId === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedPresetId(theme.id)}
                    className={`group relative rounded-2xl border text-left flex flex-col justify-between h-36 p-3 transition-all duration-200 overflow-hidden active:scale-[0.98] ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/40 shadow-xl shadow-primary/20'
                        : 'border-white/10 hover:border-white/25 hover:shadow-lg'
                    }`}
                    style={{
                      backgroundImage: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.75)), url(${
                        theme.thumbnail || theme.value
                      })`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {/* Top status */}
                    <div className="flex items-center justify-between z-10 w-full">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/60 text-white/90 backdrop-blur-md border border-white/10">
                        {theme.badge || 'Scenic'}
                      </span>
                      {isSelected && (
                        <span className="p-1 rounded-full bg-primary text-primary-foreground shadow-md">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    {/* Clock Preview representation */}
                    <div className="self-center my-auto z-10">
                      <span
                        className="font-lockscreen text-3xl font-normal drop-shadow-md select-none leading-none tracking-tight"
                        style={{
                          color: theme.timerStyle.textColor,
                          textShadow: theme.timerStyle.textShadow,
                        }}
                      >
                        12:05
                      </span>
                    </div>

                    {/* Bottom Title */}
                    <div className="z-10">
                      <span className="text-xs font-bold text-white drop-shadow-md block truncate">
                        {theme.name}
                      </span>
                      <span className="text-[10px] text-white/70 block truncate">
                        {theme.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Minimal Solid Themes (No Gradients) */}
        {activeTab === 'solid' && (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-foreground/60 leading-relaxed">
              Pure distraction-free solid color backdrops without gradients or visual noise.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {solidThemes.map((theme) => {
                const isSelected = selectedPresetId === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedPresetId(theme.id)}
                    className={`group relative rounded-2xl border text-left flex flex-col justify-between h-36 p-4 transition-all duration-200 active:scale-[0.98] ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/40 shadow-xl shadow-primary/20'
                        : 'border-white/10 hover:border-white/25'
                    }`}
                    style={{ backgroundColor: theme.value }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/90">
                        Solid Color
                      </span>
                      {isSelected && (
                        <span className="p-1 rounded-full bg-primary text-primary-foreground shadow-md">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    <div className="self-center my-auto">
                      <span
                        className="font-lockscreen text-4xl font-normal select-none leading-none tracking-tight"
                        style={{ color: theme.timerStyle.textColor }}
                      >
                        25:00
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-white block truncate">
                        {theme.name}
                      </span>
                      <span className="text-[10px] text-white/50 block truncate">
                        {theme.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Custom Image Theme Builder (Transforms user images into themes) */}
        {activeTab === 'custom' && (
          <div className="flex flex-col gap-4">
            <p className="text-xs text-foreground/60 leading-relaxed">
              Upload any wallpaper or photo from your device. Tenpo turns your picture into a custom
              theme and synchronizes the lockscreen timer typography to match.
            </p>

            {/* Upload or URL input */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-foreground text-xs font-medium border border-white/15 active:scale-95 transition-all shadow-sm"
              >
                <Upload size={14} />
                <span>Upload Wallpaper</span>
              </button>

              <span className="text-xs text-foreground/40 text-center sm:text-left">or enter URL:</span>

              <input
                type="text"
                placeholder="https://images.unsplash.com/..."
                value={customInputUrl}
                onChange={(e) => {
                  setCustomInputUrl(e.target.value);
                  setPreviewImage(e.target.value);
                }}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
              />
            </div>

            {/* Style Selector for Timer Numerals */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-foreground/80">
                Choose Timer Numerals Style:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {(
                  [
                    { id: 'velvet', label: 'Velvet Ivory', desc: 'Warm peach cream (#FBE4D8)' },
                    { id: 'frost', label: 'Frosted Glass', desc: 'Translucent silver glow' },
                    { id: 'dark', label: 'Deep Silhouette', desc: 'Dusk mountain navy' },
                    { id: 'white', label: 'Pure White', desc: 'Crisp bold illumination' },
                    { id: 'amber', label: 'Sunset Amber', desc: 'Warm cozy sunlight' },
                  ] as { id: CustomTimerStyleOption; label: string; desc: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      setSelectedStyle(st.id);
                      if (previewImage) {
                        setCustomTheme(previewImage, st.id, selectedColor);
                      }
                    }}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                      selectedStyle === st.id
                        ? 'bg-primary/20 border-primary text-primary font-semibold ring-1 ring-primary/40'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/20 text-foreground/70'
                    }`}
                  >
                    <span>{st.label}</span>
                    <span className="text-[10px] text-foreground/40 mt-0.5">{st.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Theme Preview Box */}
            {previewImage && (
              <div
                className="relative rounded-2xl h-44 border border-white/15 p-4 flex flex-col justify-between overflow-hidden shadow-2xl"
                style={{
                  backgroundImage: `linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.6)), url(${previewImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-black/60 text-white/90 backdrop-blur-md border border-white/10 self-start">
                  Theme Preview
                </span>

                <div className="self-center">
                  <span
                    className={`font-lockscreen text-6xl font-normal select-none leading-none tracking-tight ${
                      selectedStyle === 'frost'
                        ? 'text-white/45 drop-shadow-[0_4px_30px_rgba(0,0,0,0.95)] backdrop-blur-[2px]'
                        : selectedStyle === 'dark'
                        ? 'text-[#15223a] drop-shadow-[0_2px_20px_rgba(0,0,0,0.5)]'
                        : selectedStyle === 'amber'
                        ? 'text-amber-400 drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]'
                        : 'text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)]'
                    }`}
                  >
                    12:05
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-white/80">
                  <span className="text-[11px]">Lockscreen Timer View</span>
                  <button
                    onClick={handleApplyCustom}
                    className="px-4 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold shadow-lg active:scale-95 transition-all"
                  >
                    Apply Custom Theme
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. Dark Overlay Tint Slider */}
        <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-2 mt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground/85">
              <Sliders size={14} className="text-primary" />
              <span>Wallpaper Dimmer (Dark Overlay)</span>
            </div>
            <span className="text-xs font-mono text-foreground/60 tabular-nums">
              {Math.round(overlayOpacity * 100)}%
            </span>
          </div>
          <Slider
            min={0}
            max={0.9}
            step={0.05}
            value={overlayOpacity}
            onChange={(val) => setOverlayOpacity(val)}
            ariaLabel="Wallpaper Dimmer"
          />
        </div>
      </div>
    </Modal>
  );
};
