'use client';

import React from 'react';
import { Drawer } from '../ui/Drawer';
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
} from 'lucide-react';

interface SoundMixerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const AMBIENT_DEFINITIONS: {
  id: AmbientTrackId;
  name: string;
  desc: string;
  icon: React.ComponentType<{ size: number; className?: string }>;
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
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/90">Master Ambience</span>
            <button
              onClick={toggleMuteAll}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                isMuted
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'bg-white/10 hover:bg-white/20 text-white/80'
              }`}
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span>{isMuted ? 'Muted' : 'Mute All'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <Volume2 size={16} className="text-white/40" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : masterVolume}
              onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
              className="w-full accent-indigo-500 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-xs font-mono text-white/60 w-8 text-right">
              {Math.round((isMuted ? 0 : masterVolume) * 100)}%
            </span>
          </div>
        </div>

        {/* 2. Synthesized Ambient Sound Tracks */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">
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
                  className={`p-3 rounded-2xl border transition-all ${
                    isActive
                      ? 'bg-indigo-600/10 border-indigo-500/30'
                      : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-xl ${
                          isActive
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-white/5 text-white/50'
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-white">{track.name}</span>
                        <span className="text-[10px] text-white/40">{track.desc}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setTrackVolume(track.id, isActive ? 0 : 0.5)}
                      className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                        isActive
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          : 'bg-white/5 text-white/40 hover:text-white'
                      }`}
                    >
                      {isActive ? 'Active' : 'Off'}
                    </button>
                  </div>

                  {/* Volume Slider */}
                  <div className="flex items-center gap-3 px-1">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={(e) => setTrackVolume(track.id, parseFloat(e.target.value))}
                      className="w-full accent-indigo-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-[11px] font-mono text-white/40 w-7 text-right">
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
            className="w-full p-4 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Music size={17} className="text-indigo-400" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">Focus Music & Streams</span>
                <span className="text-[10px] text-white/40">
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
                <span className="text-[11px] text-white/50 font-medium">Curated Free Streams</span>
                {CURATED_MUSIC_STREAMS.map((track) => (
                  <button
                    key={track.id}
                    onClick={() =>
                      setActiveMusicTrack(activeMusicTrack?.id === track.id ? null : track)
                    }
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-left text-xs transition-all ${
                      activeMusicTrack?.id === track.id
                        ? 'bg-indigo-600/20 border-indigo-500/40 text-white font-medium'
                        : 'bg-white/5 border-white/5 hover:border-white/10 text-white/70'
                    }`}
                  >
                    <div className="flex flex-col truncate pr-2">
                      <span className="truncate">{track.title}</span>
                      <span className="text-[10px] text-white/40">{track.artist}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-white/50 shrink-0">
                      {activeMusicTrack?.id === track.id ? 'Playing' : 'Play'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom YouTube or Spotify Embed */}
              <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
                <span className="text-[11px] text-white/50 font-medium">
                  Paste YouTube or Spotify Link
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="https://youtube.com/watch?v=... or spotify"
                    value={customMusicUrl}
                    onChange={(e) => setCustomMusicUrl(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 outline-none focus:border-indigo-400"
                  />
                  <button
                    onClick={applyCustomMusicUrl}
                    className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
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
