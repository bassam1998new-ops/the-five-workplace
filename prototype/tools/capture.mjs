// Takes the pictures of every prototype screen and state.
//   node prototype/tools/capture.mjs <screens|popups|agents|designed|android|ios|marketing|arabic> [part] [parts] [id filter]
// Needs playwright-core, sharp and a Chromium: TOOLS is the folder that holds node_modules, CHROME the browser (optional).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../serve.mjs';

const need = createRequire(path.resolve(process.env.TOOLS || '.', 'package.json'));
const { chromium } = need('playwright-core');
const sharp = need('sharp');
const P = fileURLToPath(new URL('../', import.meta.url));
const OUT = path.resolve(process.env.OUT || P) + '/';
const list = (name) => JSON.parse(fs.readFileSync(`${P}tools/${name}.json`, 'utf8'));
const [kind, part = '0', parts = '1', filter = '.'] = process.argv.slice(2);
const wanted = new RegExp(filter);
const only = process.env.ONLY && new Set(process.env.ONLY.split(',')); // Android and iPhone: just these states, such as 9.8--run,9.8--sent
const WORKERS = Number(process.env.WORKERS) || 4;
const WIDE = { width: 1440, height: 900 };
const { server, url } = await serve();
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const report = [];

const share = (all) => all.filter((x, i) => i % Number(parts) === Number(part));
const pool = async (jobs, run) => {
  const todo = [...jobs];
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    while (todo.length) await run(todo.shift());
  }));
};
const save = async (file, shot, quality) => {
  fs.mkdirSync(path.dirname(OUT + file), { recursive: true });
  await sharp(shot).webp({ quality, effort: 5 }).toFile(OUT + file);
};
const open = async (context, seed) => {
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message.slice(0, 200)));
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  if (seed) {
    await page.goto(`${url}project/canvas.json`);
    await page.evaluate(() => localStorage.setItem('wp-x', JSON.stringify({ xGuide: { w: 1, t: 'done', b: {} } })));
  }
  return page;
};
const board = async (page, link, wait) => {
  await page.goto('about:blank');
  await page.goto(`${url}project/${link}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(wait);
  await page.evaluate(() => document.fonts.ready);
};

// Dina answers piece by piece: wait until her words stay the same for 2.5 seconds.
const answered = async (page) => {
  let last = '';
  for (let k = 0; k < 7; k++) {
    const now = await page.evaluate(() => document.querySelector('.b-dina')?.innerText ?? '');
    if (now === last) return;
    last = now;
    await page.waitForTimeout(2500);
  }
};

const small = (x) => sharp(x).resize(360, 225, { fit: 'fill' }).greyscale().raw().toBuffer();
const same = async (file, shot) => {
  if (!fs.existsSync(P + file)) return false;
  const [a, b] = await Promise.all([small(P + file), small(shot)]);
  return a.filter((v, i) => Math.abs(v - b[i]) > 14).length / a.length < 0.002;
};

// Every screen of a phone app, opened with WEB.show, cut to the phone itself.
const phone = (app, viewport) => pool(share(list(app).filter((s) => wanted.test(s.id) && (!only || s.states.some(([st]) => only.has(`${s.id}--${st}`))))), async (s) => {
  const states = s.states.filter(([st]) => !only || only.has(`${s.id}--${st}`));
  const context = await browser.newContext({ viewport });
  let page;
  const take = async (st, fresh) => {
    if (fresh) {
      await page?.close();
      page = await open(context);
      await page.goto(`${url}${app}/index.html`);
      await page.waitForFunction(() => window.READY, null, { timeout: 60000 });
      await page.addStyleTag({ content: '#states{display:none!important}' });
      await page.evaluate(() => document.fonts.ready);
    }
    page.errors = [];
    await page.evaluate(([id, state]) => { WEB.show(id, state, { fresh: 1 }); }, [s.id, st]);
    await page.waitForTimeout(700);
    // A busy machine can still be sliding the page in: wait for every movement that has an end.
    // People in the office and in calls never stand still: after 8 seconds take the picture as it is.
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getComputedTiming().endTime === Infinity), null, { timeout: 8000 }).catch(() => {});
    await save(`${app}/screens/${s.id}--${st}.webp`, await page.screenshot({ clip: await page.evaluate(() => { const { x, y, width, height } = document.querySelector('#phone').getBoundingClientRect(); return { x, y, width, height }; }), animations: 'allow', timeout: 90000 }), 68);
    report.push({ id: s.id, state: st, errors: page.errors });
  };
  for (const [st] of states) await take(st, st === states[0][0]).catch(() => take(st, true)).catch((e) => report.push({ id: s.id, state: st, errors: [`failed: ${e.message.split('\n')[0]}`] }));
  await context.close();
});

const LATER = { 'hoodie-pictures': 4600, 'hoodie-video': 7600, 'hoodie-ready': 7600, 'hoodie-scheduled': 7600, 'give-given': 5200 };

const kinds = {
  // The main screens in every company state, in Day and Night. A picture is written only when it changed.
  screens: () => pool(share(list('catalog').filter((s) => wanted.test(s.id)).flatMap((s) => s.states.map((st) => [s, st]))), async ([s, st]) => {
    const night = st.startsWith('night');
    const day = night ? (st === 'night' ? 'normal' : st.slice(6)) : st;
    const context = await browser.newContext({ viewport: WIDE });
    const page = await open(context, day !== 'first-visit');
    const files = [];
    const keep = async (file) => {
      const shot = await page.screenshot({ type: 'jpeg', quality: 76 });
      files.push(file);
      if (await same(file, shot)) return;
      fs.mkdirSync(path.dirname(OUT + file), { recursive: true });
      fs.writeFileSync(OUT + file, shot);
    };
    try {
      if (day === 'first-visit') {
        await board(page, 'Home.dc.html#new-company', 2500);
        if (s.id !== 'home-main') await page.click('button:text-is("Not now"):visible', { timeout: 8000 }).catch(() => page.errors.push('no welcome Not now'));
        await page.waitForTimeout(800);
      }
      if (day === 'after-hours') await board(page, 'Home.dc.html#after-hours', 2500);
      if (night) {
        await page.goto(`${url}project/canvas.json`);
        await page.evaluate(() => localStorage.setItem('wp-x', JSON.stringify({ ...JSON.parse(localStorage.getItem('wp-x') || '{}'), xNight: true })));
      }
      await board(page, day === 'busy-day' ? 'Agents.dc.html#go-busy-office' : s.url, 3500);
      if (night && !(await page.evaluate(() => !!document.querySelector('.t-night')))) page.errors.push('night not applied');
      // The office opens behind a "Join Office" window; its own picture is main-join.
      if (s.board === 'Main' && s.id !== 'main-join') await page.click('text=Join Office', { timeout: 6000 }).catch(() => page.errors.push('no Join Office'));
      await page.waitForTimeout(1200);
      const name = `screens/${s.board.toLowerCase()}/${s.id}--${st}`;
      await keep(`${name}.jpg`);
      const more = await page.evaluate(() => {
        const long = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight - e.clientHeight > 160 && e.clientHeight > 300 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
        const main = long.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
        if (!main) return 0;
        main.setAttribute('data-cap', '1');
        return Math.min(5, Math.ceil((main.scrollHeight - main.clientHeight) / (main.clientHeight - 140)));
      });
      for (let k = 1; k <= more; k++) {
        await page.evaluate((n) => { const e = document.querySelector('[data-cap]'); if (e) e.scrollTop = n * (e.clientHeight - 140); }, k);
        await page.waitForTimeout(700);
        await keep(`${name}--${k + 1}.jpg`);
      }
    } catch (e) { page.errors.push(`failed: ${e.message.split('\n')[0]}`); }
    report.push({ id: s.id, state: st, files, errors: page.errors.slice(0, 3) });
    await context.close();
  }),

  // The designed screens, opened with #x-<number>:<state>.
  designed: () => pool(share(list('designed').filter((s) => wanted.test(s.id))), async (s) => {
    const context = await browser.newContext({ viewport: WIDE });
    const page = await open(context, true);
    // A state that moves on to another board is taken from its own link.
    for (const [st] of s.states) {
      const link = `x-${s.id}:${st}`;
      const take = async (fresh) => {
        page.errors = [];
        const at = fresh ? `${url}project/${s.board}.dc.html` : page.url().split('#')[0];
        if (fresh) await board(page, `${s.board}.dc.html#${link}`, 3500);
        else if (!at.includes(`/${s.board}.dc.html`)) throw new Error('on another board');
        else if (!(await page.evaluate(([b, l]) => window.__xsO[b](l) !== false, [s.board, link]))) throw new Error('did not open');
        await page.waitForTimeout(900);
        // A new board needs time for its background pictures.
        if (page.url().split('#')[0] !== at) await page.waitForTimeout(3000);
        if (/^10\.(29|31)$/.test(s.id)) await answered(page);
        await save(`screens/designed/${s.id}--${st}.webp`, await page.screenshot(), 66);
        report.push({ id: s.id, state: st, errors: page.errors });
      };
      await take(st === s.states[0][0]).catch(() => take(true)).catch((e) => report.push({ id: s.id, state: st, errors: [`failed: ${e.message.split('\n')[0]}`] }));
    }
    await context.close();
  }),

  android: () => phone('android', { width: 412, height: 945 }),
  ios: () => phone('ios', { width: 402, height: 874 }),

  // The Agents board's own screens: Agents.dc.html#go-<name>. A campaign runs by itself: some of its moments come later.
  agents: () => pool(share(list('agents').flatMap((g) => g.states).filter((k) => wanted.test(k))), async (k) => {
    const context = await browser.newContext({ viewport: WIDE });
    const page = await open(context, true);
    try {
      await board(page, `Agents.dc.html#go-${k}`, LATER[k] ?? 4200);
      await save(`screens/agents-more/${k}.webp`, await page.screenshot(), 78);
      report.push({ id: 'agents', state: k, errors: page.errors });
    } catch (e) { report.push({ id: 'agents', state: k, errors: [`failed: ${e.message.split('\n')[0]}`] }); }
    await context.close();
  }),

  // Every window, menu and message that one press opens, taken again with the same press as last time.
  popups: () => pool(share(JSON.parse(fs.readFileSync(`${P}SCREENS.json`, 'utf8')).flatMap((s) => s.popups.map((x) => ({ ...x, id: s.id, url: s.url.replace('project/', '') }))).filter((x) => wanted.test(x.id))), async (x) => {
    const context = await browser.newContext({ viewport: WIDE });
    const page = await open(context, true);
    try {
      await board(page, x.url, 3500);
      const seen = () => page.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=alertdialog],[aria-modal=true],[role=menu],[role=listbox],[role=tooltip],[role=status],[role=alert],h1,h2,h3,h4,[role=heading]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 30 && r.height > 10 && r.bottom > 0 && r.top < innerHeight; }).map((e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60)));
      const before = new Set(await seen());
      const pressed = await page.evaluate(([label, shell]) => {
        const text = (e) => (e.getAttribute('aria-label') || e.innerText || e.title || e.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim().slice(0, 50);
        const all = [...document.querySelectorAll('button,[role=button],a[href],[role=tab],[role=switch],[role=menuitem],input[type=checkbox],select,summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !e.disabled && text(e) === label; });
        const hit = all.find((e) => !e.closest('main') === shell) || all[0];
        if (!hit) return false;
        hit.scrollIntoView({ block: 'center' });
        hit.click();
        return true;
      }, [x.click, x.id === 'shell']);
      await page.waitForTimeout(1100);
      const opened = (await seen()).filter((s) => !before.has(s));
      if (!pressed) page.errors.push(`no "${x.click}" to press`);
      else if (!opened.length) page.errors.push(`"${x.click}" opened nothing new`);
      else {
        const shot = await page.screenshot({ type: 'jpeg', quality: 76 });
        if (!(await same(x.picture, shot))) {
          fs.mkdirSync(path.dirname(OUT + x.picture), { recursive: true });
          fs.writeFileSync(OUT + x.picture, shot);
        }
      }
      report.push({ id: x.id, state: x.picture, title: x.title, opened: opened.slice(0, 3), errors: page.errors });
    } catch (e) { report.push({ id: x.id, state: x.picture, title: x.title, errors: [`failed: ${e.message.split('\n')[0]}`] }); }
    await context.close();
  }),

  // The main pages in Arabic, right to left. The language is the person's own setting; here it is set before the page opens.
  arabic: () => pool(share(list('arabic').filter((x) => wanted.test(x.id))), async (x) => {
    const size = { computer: WIDE, android: { width: 412, height: 945 }, ios: { width: 402, height: 874 } }[x.app];
    const context = await browser.newContext({ viewport: size });
    await context.addInitScript(() => { try { localStorage.setItem('wp-lang', 'ar'); } catch { /* a blank page */ } });
    const page = await open(context, x.app === 'computer');
    try {
      let clip;
      if (x.app === 'computer') {
        await board(page, x.open, LATER[x.id.replace('agents-', '')] ?? 4200);
        if (x.open.startsWith('Main') && x.id !== 'main-join') await page.click('text=/^(Join Office|دخول المكتب)$/', { timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(1200);
      } else {
        await page.goto(`${url}${x.app}/index.html${x.open}`);
        await page.waitForFunction(() => window.READY, null, { timeout: 60000 });
        await page.addStyleTag({ content: '#states{display:none!important}' });
        await page.evaluate(([id, state]) => { WEB.show(id, state, { fresh: 1 }); }, x.id.split('--'));
        await page.waitForTimeout(1500);
        await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getComputedTiming().endTime === Infinity), null, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(600);
        clip = await page.evaluate(() => { const { x: left, y, width, height } = document.querySelector('#phone').getBoundingClientRect(); return { x: left, y, width, height }; });
      }
      if (!(await page.evaluate(() => /[\u0600-\u06FF]{3}/.test(document.body.innerText)))) page.errors.push('no Arabic on the page');
      await save(`screens/arabic/${x.app}-${x.id}.webp`, await page.screenshot({ clip }), 72);
      report.push({ id: x.app, state: x.id, errors: page.errors });
    } catch (e) { report.push({ id: x.app, state: x.id, errors: [`failed: ${e.message.split('\n')[0]}`] }); }
    await context.close();
  }),

  marketing: () => pool(share(fs.readdirSync(`${P}marketing`).filter((f) => f.endsWith('.html') && wanted.test(f)).flatMap((f) => [[f, 'desktop', WIDE], [f, 'phone', { width: 393, height: 852 }]])), async ([file, size, viewport]) => {
    const context = await browser.newContext({ viewport });
    const page = await open(context);
    page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(url)) page.errors.push(`${r.status()} ${r.url().slice(url.length)}`); });
    await page.goto(`${url}marketing/${file}`, { waitUntil: 'load' });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += viewport.height * 0.6) {
      await page.evaluate((to) => scrollTo(0, to), y);
      await page.waitForTimeout(450);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(900);
    await save(`marketing/screens/${file.replace('.html', '')}--${size}.webp`, await page.screenshot({ fullPage: true }), 70);
    report.push({ id: file, state: size, height, errors: page.errors });
    await context.close();
  }),
};

if (!kinds[kind]) throw new Error(`Unknown kind "${kind}". Use one of: ${Object.keys(kinds).join(', ')}`);
await kinds[kind]();
fs.mkdirSync(`${OUT}reports`, { recursive: true });
fs.writeFileSync(`${OUT}reports/${kind}-${part}.json`, JSON.stringify(report));
const bad = report.filter((r) => r.errors.length);
console.log(`${kind} part ${part}: ${report.length} states, ${bad.length} with a problem`);
for (const r of bad.slice(0, 40)) console.log(`  ${r.id} ${r.state}: ${r.errors[0]}`);
await browser.close();
server.close();
