// Prepended only to the versioned website driver. A standalone preview or
// catalog card does not participate in the detail page's visibility handshake.
const whenFolderVisible = (() => {
  if (window.name !== 'leibox-staged-preview' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return start => start();
  }

  const visible = new Promise(resolve => {
    const receive = event => {
      if (event.source === parent && event.data?.type === 'leibox-preview-visible') reveal();
    };
    function reveal() {
      clearTimeout(fallback);
      window.removeEventListener('message', receive);
      resolve();
    }
    // A cached parent without the visibility signal must not leave a blank demo.
    const fallback = setTimeout(reveal, 1500);
    window.addEventListener('message', receive);
  });

  // Opacity transitions alone still rasterize every effect on the first frame.
  // Match the original entrance order and give the compositor time between
  // groups. All folders share one queue, including on high-refresh displays.
  const groups = ['.gf-back, .gf-back-rim', '.gf-shadow', '.gf-sheet', '.gf-front', '.gf-key'];
  // The driver appends its file sheets at the end of this script.
  const layers = [];
  queueMicrotask(() => {
    for (const selector of groups) {
      const nodes = document.querySelectorAll(selector);
      for (const node of nodes) node.style.visibility = 'hidden';
      layers.push(nodes);
    }
  });
  visible.then(() => {
    let frame = 0;
    function paint() {
      if (frame++ % 3 === 0) {
        for (const node of layers.shift()) node.style.removeProperty('visibility');
      }
      if (layers.length) requestAnimationFrame(paint);
    }
    paint();
  });
  return start => visible.then(start);
})();
