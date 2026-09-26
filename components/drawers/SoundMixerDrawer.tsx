'use client';

import React from 'react';
import { Drawer } from '../ui/Drawer';
import { Slider } from '../ui/Slider';
import { useSoundStore } from '../../store/soundStore';
import { AmbientTrackId } from '../../lib/audio';
import { CURATED_MUSIC_STREAMS } from '../../lib/music';
import {
  Volume2,
  VolumeX,
  CloudRain,
  Flame,
  Coffee,
  Trees,
  Radio,
  Music,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  LucideIcon,
} from 'lucide-react';

interface SoundMixerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const AMBIENT_DEFINITIONS: {
  id: AmbientTrackId;
  name: string;
  desc: string;
  icon: LucideIcon;
}[] = [
  { id: 'rain', name: 'Gentle Rain', desc: 'Soft rainfall & gentle droplets', icon: CloudRain },
  { id: 'fireplace', name: 'Cozy Hearth', desc: 'Warm crackling fireplace', icon: Flame },
  { id: 'brown_noise', name: 'Deep Brown Noise', desc: 'Low-frequency rumble for focus', icon: Radio },
  { id: 'white_noise', name: 'Pure White Noise', desc: 'Smooth full-spectrum masking', icon: Radio },
  { id: 'coffee_shop', name: 'Cafe Murmur', desc: 'Warm ambient coffee house chatter', icon: Coffee },
  { id: 'night_forest', name: 'Night Forest', desc: 'Subtle breeze & night crickets', icon: Trees },
];

export const SoundMixerDrawer: React.FC<SoundMixerDrawerProps> = ({ isOpen, onClose }) => {
  const {
    masterVolume,
    isMuted,
    trackVolumes,
    setMasterVolume,
    toggleMuteAll,
    setTrackVolume,
    isMusicPanelOpen,
    toggleMusicPanel,
    activeMusicTrack,
    setActiveMusicTrack,
    customMusicUrl,
    setCustomMusicUrl,
    applyCustomMusicUrl,
  } = useSoundStore();

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Ambient Sound Mixer" side="left" width="max-w-md">
      <div className="flex flex-col gap-6">
        {/* 1. Master Volume & Mute All */}
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col gap-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground/90">Master Ambience</span>
            <button
              onClick={toggleMuteAll}
              className={`min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold active:scale-[0.96] transition-[transform,background-color,border-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isMuted
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'bg-white/[0.08] hover:bg-white/[0.14] text-foreground/80'
              }`}
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span>{isMuted ? 'Muted' : 'Mute All'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <Volume2 size={16} className="text-foreground/40 shrink-0" />
            <Slider
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : masterVolume}
              onChange={(val) => setMasterVolume(val)}
              ariaLabel="Master Ambience Volume"
              disabled={isMuted}
            />
            <span className="text-xs font-mono text-foreground/70 w-9 text-right tabular-nums">
              {Math.round((isMuted ? 0 : masterVolume) * 100)}%
            </span>
          </div>
        </div>

        {/* 2. Synthesized Ambient Sound Tracks */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold text-foreground/50 uppercase tracking-wider">
            Synthesized Soundscapes (100% Royalty Free)
          </span>

          <div className="flex flex-col gap-2.5">
            {AMBIENT_DEFINITIONS.map((track) => {
              const Icon = track.icon;
              const volume = trackVolumes[track.id] || 0;
              const isActive = volume > 0;

              return (
                <div
                  key={track.id}
                  className={`p-3.5 rounded-2xl border transition-[background-color,border-color] duration-200 ease-spring ${
                    isActive
                      ? 'bg-primary/10 border-primary/30 shadow-md'
                      : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-xl transition-colors ${
                          isActive
                            ? 'bg-primary/20 text-primary'
                            : 'bg-white/5 text-foreground/50'
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-foreground">{track.name}</span>
                        <span className="text-[10px] text-foreground/40">{track.desc}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setTrackVolume(track.id, isActive ? 0 : 0.5)}
                      className={`min-h-[32px] text-xs px-3 py-1 rounded-xl font-semibold active:scale-[0.96] transition-[transform,background-color,border-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isActive
                          ? 'bg-primary/20 text-primary border border-primary/30'
                          : 'bg-white/5 text-foreground/50 hover:text-foreground hover:bg-white/10'
                      }`}
                    >
                      {isActive ? 'Active' : 'Off'}
                    </button>
                  </div>

                  {/* Accessible Volume Slider */}
                  <div className="flex items-center gap-3 px-1">
                    <Slider
                      min={0}
                      max={1}
                      step={0.01}
                      value={volume}
                      onChange={(val) => setTrackVolume(track.id, val)}
                      ariaLabel={`${track.name} Volume`}
                    />
                    <span className="text-[11px] font-mono text-foreground/60 w-8 text-right tabular-nums">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Collapsible Music Streams & Embed Player */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
          <button
            onClick={toggleMusicPanel}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-white/[0.04] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2.5">
              <Music size={17} className="text-primary" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-foreground">Focus Music & Streams</span>
                <span className="text-[10px] text-foreground/40">
                  {activeMusicTrack ? activeMusicTrack.title : 'Curated Lofi & Embeds'}
                </span>
              </div>
            </div>
            {isMusicPanelOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {isMusicPanelOpen && (
            <div className="p-4 pt-0 border-t border-white/5 flex flex-col gap-4 mt-2">
              {/* Curated Tracks */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] text-foreground/50 font-medium">Curated Free Streams</span>
                {CURATED_MUSIC_STREAMS.map((track) => (
                  <button
                    key={track.id}
                    onClick={() =>
                      setActiveMusicTrack(activeMusicTrack?.id === track.id ? null : track)
                    }
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-left text-xs active:scale-[0.96] transition-[transform,background-color,border-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      activeMusicTrack?.id === track.id
                        ? 'bg-primary/20 border-primary/40 text-foreground font-semibold'
                        : 'bg-white/5 border-white/5 hover:border-white/10 text-foreground/70'
                    }`}
                  >
                    <div className="flex flex-col truncate pr-2">
                      <span className="truncate">{track.title}</span>
                      <span className="text-[10px] text-foreground/40">{track.artist}</span>
                    </div>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-lg bg-white/10 text-foreground/60 shrink-0 font-medium">
                      {activeMusicTrack?.id === track.id ? 'Playing' : 'Play'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom YouTube or Spotify Embed */}
              <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
                <span className="text-[11px] text-foreground/50 font-medium">
                  Paste YouTube or Spotify Link
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="https://youtube.com/watch?v=... or spotify"
                    value={customMusicUrl}
                    onChange={(e) => setCustomMusicUrl(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
                  />
                  <button
                    onClick={applyCustomMusicUrl}
                    className="px-3 py-2 bg-primary hover:bg-primary-hover active:scale-[0.96] text-primary-foreground text-xs font-bold rounded-xl transition-[transform,background-color] duration-150 ease-spring"
                  >
                    Load
                  </button>
                </div>
              </div>

              {/* Active Embedded Player */}
              {activeMusicTrack && (
                <div className="mt-2 rounded-xl overflow-hidden border border-white/10 aspect-video w-full bg-black/50">
                  <iframe
                    src={activeMusicTrack.url}
                    className="w-full h-full"
                    title={activeMusicTrack.title}
                    allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};
