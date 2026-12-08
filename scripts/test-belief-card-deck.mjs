import assert from 'node:assert/strict';

export async function verifyBeliefCardDeck(page, item) {
  const scene = page.locator('#demo .bd-scene');
  const card = page.locator('#demo .bd-card[data-index="3"]');
  await scene.waitFor();
  await page.evaluate(() => {
    window.__deckEvents = [];
    window.__update({ onActiveChange: value => window.__deckEvents.push(['active', value]), onIndexChange: value => window.__deckEvents.push(['index', value]) });
  });
  await card.click();
  await page.waitForFunction(() => {
    const root = document.querySelector('#demo [data-motion-surface]').shadowRoot;
    const card = root.querySelector('.bd-card[data-index="3"]');
    return root.querySelector('.bd-scene').dataset.active === '3' && Math.abs(new DOMMatrix(getComputedStyle(card).transform).m11 + 1) < .001;
  });
  assert.equal(await card.evaluate(node => getComputedStyle(node).filter), 'none', 'an open card keeps its 3D faces instead of flattening them');
  assert.equal(await card.getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator('#demo .bd-card[data-index="2"]').evaluate(node => node.inert), true);
  assert.equal(await page.locator('#demo .bd-dismiss').isVisible(), true);
  const opening = await card.evaluate(node => {
    const r = node.querySelector('.bd-front').getBoundingClientRect();
    return { width: r.width, height: r.height, face: getComputedStyle(node.querySelector('.bd-front')).transform };
  });
  assert(Math.abs(opening.width / opening.height - 538 / 754) < .01, 'opened paper keeps the measured proportions');
  if (item.framework === 'react') {
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({width, height:1000});
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert(await card.evaluate(node => node.querySelector('.bd-question').getBoundingClientRect().bottom < node.querySelector('.bd-copy').getBoundingClientRect().bottom), `question fits the opened paper at ${width}px`);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `opened deck fits ${width}px`);
      await page.screenshot({path:`outputs/belief-card-deck/final-open-${width}.png`,clip:{x:0,y:0,width,height:675}});
    }
    await page.setViewportSize({width:1200,height:1000});
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.bd-scene').dataset.active === '');
  assert.equal(await card.evaluate(node => node.getRootNode().activeElement === node), true, 'closing restores the selected card focus');
  await page.keyboard.press('ArrowRight');
  assert.equal(await scene.getAttribute('data-index'), '3');
  await page.keyboard.press('Enter');
  assert.equal(await scene.getAttribute('data-active'), '3');
  await page.keyboard.press('Escape');
  const beforeDrag = await scene.getAttribute('data-index');
  const rail = await page.locator('#demo .bd-rail').boundingBox();
  await page.mouse.move(rail.x + rail.width / 2, rail.y + rail.height / 2);
  await page.mouse.down();
  await page.mouse.move(rail.x + rail.width / 2 - 310, rail.y + rail.height / 2, { steps: 8 });
  await page.mouse.up();
  assert.notEqual(await scene.getAttribute('data-index'), beforeDrag, 'horizontal drag changes the centered card');
  await page.evaluate(() => window.__update({ index: 3, reducedMotion: true }));
  await page.waitForFunction(() => document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.bd-scene').dataset.index === '3');
  await card.tap();
  assert.equal(await scene.getAttribute('data-active'), '3', 'touch opens a question');
  await page.locator('#demo .bd-dismiss').tap();
  assert.equal(await scene.getAttribute('data-active'), '');
  await page.evaluate(() => window.__update({ reducedMotion: true, locale: 'zh', active: 4, questions: ['Custom <safe> question'] }));
  await page.waitForFunction(() => document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.bd-scene').dataset.active === '4');
  assert.equal(await scene.getAttribute('data-active'), '4');
  assert.equal(await page.locator('#demo .bd-card[data-index="0"] .bd-question').textContent(), 'Custom <safe> question');
  assert.equal(await page.locator('#demo .bd-card[data-index="4"] .bd-category').textContent(), '关于品牌的提问');
  assert.equal(await page.locator('#demo .bd-card[data-index="4"]').evaluate(node => getComputedStyle(node).filter), 'none');
  const frozen = await scene.getAttribute('data-time');
  await page.waitForTimeout(120);
  assert.equal(await scene.getAttribute('data-time'), frozen, 'reduced motion stops procedural drift');
  await page.evaluate(() => window.__update({ active: null, reducedMotion: false, paused: true, time: 7.25 }));
  await page.waitForFunction(() => document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.bd-scene').dataset.time === '7.250');
  assert.equal(await scene.getAttribute('data-time'), '7.250');
  await page.waitForTimeout(100);
  assert.equal(await scene.getAttribute('data-time'), '7.250', 'pause freezes the pixel clock');
  await page.evaluate(() => window.__update({ paused: false }));
  await page.waitForFunction(() => Number(document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.bd-scene').dataset.time) > 7.25);
  assert((await page.evaluate(() => window.__deckEvents)).some(([kind]) => kind === 'active'), 'user input emits callbacks');
}
