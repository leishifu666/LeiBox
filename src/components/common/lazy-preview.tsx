"use client";

import { useEffect, useState, type ComponentType } from "react";

// Resolving Suspense inside PageMain can snapshot the whole catalog and block
// its links. Mount the loaded preview as an ordinary update over its poster.
export function lazyPreview<Props extends object>(load: () => Promise<ComponentType<Props>>) {
  return function LazyPreview(props: Props) {
    const [Scene, setScene] = useState<ComponentType<Props> | null>(null);
    useEffect(() => {
      let current = true;
      load().then(
        component => { if (current) setScene(() => component); },
        () => { /* Keep the poster if the preview chunk is unavailable. */ },
      );
      return () => { current = false; };
    }, []);
    return Scene ? <Scene {...props} /> : null;
  };
}
