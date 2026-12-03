import type { CSSProperties } from 'react';

export type DeadwaxView = 'shelf' | 'pile';

export type DeadwaxRecord = {
  id: string;
  title: string;
  artist: string;
  cover: string;
  color: string;
  textColor?: string;
  meta?: string;
  price?: string;
  spotifyAlbumId?: string;
  audioSrc?: string;
};

export type DeadwaxProps = {
  records: readonly DeadwaxRecord[];
  brand?: string;
  status?: string;
  defaultSelectedId?: string;
  defaultView?: DeadwaxView;
  showPlayer?: boolean;
  reducedMotion?: boolean;
  className?: string;
  /** Set a height on the component or its class to embed it in another page. */
  style?: CSSProperties;
  onSelect?: (record: DeadwaxRecord) => void;
  onViewChange?: (view: DeadwaxView) => void;
  onPlaybackChange?: (playing: boolean, record: DeadwaxRecord) => void;
};
