'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import type { DeadwaxRecord } from './types';

type PlaybackEvent = { data: { isPaused: boolean; isBuffering: boolean; position: number; duration: number } };
type SpotifyController = {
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
  spotifyAPI = new Promise<SpotifyAPI>((resolve, reject) => {
    const host = window as SpotifyWindow;
    const previous = host.onSpotifyIframeApiReady;
    const script = document.createElement('script');
    let settled = false;
    const restore = () => {
      window.clearTimeout(timeout);
      if (host.onSpotifyIframeApiReady === receive) host.onSpotifyIframeApiReady = previous;
    };
    const fail = () => {
      if (settled) return;
      settled = true;
      restore();
      script.remove();
      reject(new Error('Spotify is unavailable'));
    };
    const receive = (api: SpotifyAPI) => {
      if (settled) return;
      settled = true;
      restore();
      resolve(api);
      previous?.(api);
    };
    const timeout = window.setTimeout(fail, 15000);
    host.onSpotifyIframeApiReady = receive;
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch(error => { spotifyAPI = undefined; throw error; });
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
  const wantsPlayback = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [requested, setRequested] = useState(false);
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
    // A selected record is only a visual preview. Spotify starts on explicit play.
    if (!attempt || record.audioSrc || !record.spotifyAlbumId || !mount.current) return;
    let active = true;
    let instance: SpotifyController | undefined;
    let initialized = false;
    const container = mount.current;
    const placeholder = document.createElement('div');
    container.appendChild(placeholder);
    const fail = () => {
      if (!active) return;
      active = false;
      window.clearTimeout(readyTimeout);
      instance?.destroy();
      instance = undefined;
      controller.current = null;
      container.replaceChildren();
      wantsPlayback.current = false;
      setRequested(false);
      setReady(false);
      setError(true);
      current.current.onPlaying(false);
    };
    const readyTimeout = window.setTimeout(fail, 18000);
    loadSpotifyAPI().then(api => {
      if (!active) return;
      api.createController(placeholder, { uri: `spotify:album:${record.spotifyAlbumId}`, width: '100%', height: 80 }, value => {
        if (!active) { value.destroy(); return; }
        controller.current = instance = value;
        value.addListener('ready', () => {
          if (!active) return;
          initialized = true;
          window.clearTimeout(readyTimeout);
          setReady(true);
          setError(false);
          // Preserve the very first play, but honor pause/cancel while loading.
          if (wantsPlayback.current) value.resume();
        });
        value.addListener('playback_update', event => {
          if (!active || !initialized || event.data.isBuffering) return;
          const isPlaying = !event.data.isPaused;
          wantsPlayback.current = isPlaying;
          setRequested(isPlaying);
          current.current.onPlaying(isPlaying);
        });
      });
    }).catch(fail);
    return () => {
      active = false;
      window.clearTimeout(readyTimeout);
      instance?.destroy();
      instance = undefined;
      controller.current = null;
      container.replaceChildren();
    };
  }, [attempt, record.audioSrc, record.spotifyAlbumId]);

  const pause = () => {
    wantsPlayback.current = false;
    setRequested(false);
    audio.current?.pause();
    if (ready) controller.current?.pause();
  };
  const toggle = () => {
    if (audio.current) {
      setError(false);
      if (audio.current.paused) void audio.current.play().catch(() => { setError(true); current.current.onPlaying(false); });
      else audio.current.pause();
      return;
    }
    if (wantsPlayback.current || current.current.playing) { pause(); return; }
    wantsPlayback.current = true;
    setRequested(true);
    if (controller.current && ready) controller.current.resume();
    else if (!attempt || error) {
      setError(false);
      setReady(false);
      setAttempt(value => value + 1);
    }
  };
  useImperativeHandle(ref, () => ({ toggle, pause }));

  if (record.audioSrc) return <div className="dw-local-player">
    <audio ref={audio} src={record.audioSrc} preload="metadata" onLoadedMetadata={event => setDuration(event.currentTarget.duration)} onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} onPlay={() => onPlaying(true)} onPause={() => onPlaying(false)} onEnded={() => onPlaying(false)} onError={() => { setError(true); onPlaying(false); }} />
    {/* eslint-disable-next-line @next/next/no-img-element -- The portable player accepts consumer-supplied image URLs. */}
    <img src={record.cover} alt="" />
    <div className="dw-track"><strong>{record.title}</strong><span>{error ? 'Audio unavailable' : record.artist}</span><progress value={elapsed} max={duration || 1} aria-label="Playback progress" /></div>
    <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
  </div>;

  if (!record.spotifyAlbumId) return null;
  return <>
    <div ref={mount} className="dw-spotify" data-ready={ready} />
    {!ready && <div className="dw-local-player dw-spotify-placeholder">
      {/* eslint-disable-next-line @next/next/no-img-element -- Reuses the selected sleeve image. */}
      <img src={record.cover} alt="" />
      <div className="dw-track"><strong>{record.title}</strong><span role="status">{error ? 'Spotify unavailable' : attempt ? requested ? 'Connecting to Spotify' : 'Playback canceled' : record.artist}</span>
        {error && <a href={`https://open.spotify.com/album/${record.spotifyAlbumId}`} target="_blank" rel="noreferrer">Open album <ExternalLink size={10} /></a>}
      </div>
      <button type="button" onClick={toggle} aria-label={error ? 'Retry Spotify' : requested ? 'Cancel playback' : 'Play'}>{requested ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
    </div>}
  </>;
});

export default RecordAudio;
