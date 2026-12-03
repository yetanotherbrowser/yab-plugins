// A watch page scrolled down to the comments: the player sits in the
// bottom-right corner with a close button. Close hides it until the player is
// back in view; scrolling back up puts the player in its place.
const state = () => {
  const box = document.querySelector('ytd-watch-flexy #player-container-inner > #player-container')?.getBoundingClientRect();
  const close = document.getElementById('yab-mini-close');
  return {
    mini: document.documentElement.classList.contains('yab-mini-on'),
    fixed: !!box && box.width > 300 && box.width < 500 && box.right > innerWidth - 60 && box.bottom > innerHeight - 60,
    close: !!close && getComputedStyle(close).display !== 'none',
  };
};

export default {
  async act(page, { until, sleep }) {
    await until(page, () => document.querySelector('#movie_player') && document.querySelector('#primary-inner'), null, 30_000);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await sleep(1500);
  },
  async expect(page, { sleep }) {
    const down = await page.evaluate(state);
    await page.click('#yab-mini-close').catch(() => {});
    await sleep(500);
    const closed = await page.evaluate(state);
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(800);
    const up = await page.evaluate(state);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await sleep(1000);
    const again = await page.evaluate(state);
    const problems = [];
    if (!down.mini || !down.fixed || !down.close) problems.push(`scrolled down: ${JSON.stringify(down)}`);
    if (closed.mini || closed.close) problems.push(`after close: ${JSON.stringify(closed)}`);
    if (up.mini) problems.push('still mini at the top');
    if (!again.mini) problems.push('no mini player after scrolling down again');
    return problems.length ? { ok: false, detail: problems.join('; ') }
      : { ok: true, detail: 'mini player in the corner with close, closed on click, back in place at the top, mini again further down' };
  },
};
