import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { createSurface, type MotionOptions } from '../motion-core/motion-runtime';
import Deadwax from './Deadwax';
import { deadwaxRecords } from './demoRecords';
import type { DeadwaxProps } from './types';

export type DeadwaxVinylShelfOptions = MotionOptions & Omit<DeadwaxProps, 'className' | 'style' | 'records'> & { records?: DeadwaxProps['records'] };

/** LeiBox's normal shadow surface hosts the same React scene in all six adapters. */
export function mountDeadwaxVinylShelf(target: HTMLElement, initial: DeadwaxVinylShelfOptions = {}, css: string) {
  let options = { ...initial };
  let destroyed = false;
  const scope = createSurface(target, { markup: '', css, width: 1440, height: 900, responsive: true }, options);
  const app = createRoot(scope.body);
  const render = () => app.render(createElement(Deadwax, {
    ...options,
    records: options.records ?? deadwaxRecords,
    style: { height: options.height ?? 900 },
  }));
  render();
  return {
    element: scope.element,
    root: scope.root,
    update(next: DeadwaxVinylShelfOptions) {
      if (destroyed) return;
      options = { ...options, ...next };
      scope.controller.update(next);
      render();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      scope.element.remove();
      // Framework adapters can call this during an outer React cleanup commit.
      queueMicrotask(() => { app.unmount(); scope.controller.destroy(); });
    },
  };
}
