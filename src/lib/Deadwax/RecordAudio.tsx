'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import type { DeadwaxRecord } from './types';

type PlaybackEvent = { data: { isPaused: boolean; isBuffering: boolean; position: number; duration: number } };
type SpotifyController = {
  play: () => void;
  pause: () => void;
  resume: () => void;
  destroy: () => void;
  addListener: (event: 'ready' | 'playback_update', callback: (event: PlaybackEvent) => void) => void;
};
type SpotifyAPI = {
  createController: (element: HTMLElement, options: { uri: string; width: string; height: number }, callback: (controller: SpotifyController) => void) => void;
};
type SpotifyWindow = Window & { onSpotifyIframeApiReady?: (api: SpotifyAPI) => void };
let spotifyAPI: Promise<SpotifyAPI> | undefined;

function loadSpotifyAPI() {
  if (spotifyAPI) return spotifyAPI;
  spotifyAPI = new Promise((resolve, reject) => {
    const host = window as SpotifyWindow;
    const previous = host.onSpotifyIframeApiReady;
    const timeout = window.setTimeout(() => reject(new Error('Spotify did not respond')), 15000);
    host.onSpotifyIframeApiReady = api => {
      window.clearTimeout(timeout);
      resolve(api);
      previous?.(api);
    };
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = () => { window.clearTimeout(timeout); reject(new Error('Spotify is unavailable')); };
    document.head.appendChild(script);
  });
  return spotifyAPI;
}

export type RecordAudioHandle = { toggle: () => void; pause: () => void };

const RecordAudio = forwardRef<RecordAudioHandle, {
  record: DeadwaxRecord;
  playing: boolean;
  onPlaying: (playing: boolean) => void;
}> (function RecordAudio({ record, playing, onPlaying }, ref) {
  const mount = useRef<HTMLDivElement>(null);
  const controller = useRef<SpotifyController | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const current = useRef({ playing, onPlaying });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  useEffect(() => { current.current = { playing, onPlaying }; }, [playing, onPlaying]);

  useEffect(() => {
    const media = audio.current;
    return () => { media?.pause(); };
  }, [record.audioSrc]);

  useEffect(() => {
    if (record.audioSrc || !record.spotifyAlbumId || !mount.current) return;
    let active = true;
    let instance: SpotifyController | undefined;
    const placeholder = document.createElement('div');
    mount.current.appendChild(placeholder);
    const readyTimeout = window.setTimeout(() => { if (active) setError(true); }, 18000);
    loadSpotifyAPI().then(api => {
      if (!active) return;
      api.createController(placeholder, { uri: `spotify:album:${record.spotifyAlbumId}`, width: '100%', height: 80 }, value => {
        if (!active) { value.destroy(); return; }
        controller.current = instance = value;
        value.addListener('ready', () => { if (active) { window.clearTimeout(readyTimeout); setReady(true); setError(false); } });
        value.addListener('playback_update', event => {
          if (active && !event.data.isBuffering) current.current.onPlaying(!event.data.isPaused);
        });
      });
    }).catch(() => { if (active) setError(true); });
    return () => {
      active = false;
      window.clearTimeout(readyTimeout);
      instance?.destroy();
      controller.current = null;
      placeholder.remove();
    };
  }, [record.audioSrc, record.spotifyAlbumId]);

  const toggle = () => {
    if (audio.current) {
      if (audio.current.paused) void audio.current.play().catch(() => { setError(true); current.current.onPlaying(false); });
      else audio.current.pause();
    } else if (controller.current && ready) {
      if (current.current.playing) controller.current.pause();
      else controller.current.resume();
    }
  };
  useImperativeHandle(ref, () => ({ toggle, pause: () => {
    audio.current?.pause();
    // A newly created Spotify controller can exist before its album list is ready.
    if (ready && current.current.playing) controller.current?.pause();
  } }));

  if (record.audioSrc) return <div className="dw-local-player">
    <audio ref={audio} src={record.audioSrc} preload="metadata" onLoadedMetadata={event => setDuration(event.currentTarget.duration)} onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} onPlay={() => onPlaying(true)} onPause={() => onPlaying(false)} onEnded={() => onPlaying(false)} onError={() => { setError(true); onPlaying(false); }} />
    {/* eslint-disable-next-line @next/next/no-img-element -- The portable player accepts consumer-supplied image URLs. */}
    <img src={record.cover} alt="" />
    <div className="dw-track"><strong>{record.title}</strong><span>{error ? 'Audio unavailable' : record.artist}</span><progress value={elapsed} max={duration || 1} aria-label="Playback progress" /></div>
    <button type="button" onClick={toggle} disabled={error} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
  </div>;

  if (!record.spotifyAlbumId) return null;
  return <>
    <div ref={mount} className="dw-spotify" data-ready={ready} />
    {!ready && <div className="dw-player-wait" role="status">{error ? 'Spotify unavailable' : 'Connecting to Spotify'}</div>}
    {error && <a className="dw-player-fallback" href={`https://open.spotify.com/album/${record.spotifyAlbumId}`} target="_blank" rel="noreferrer">Open album <ExternalLink size={13} /></a>}
  </>;
});

export default RecordAudio;
