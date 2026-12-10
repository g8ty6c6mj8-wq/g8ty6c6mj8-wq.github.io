// Tastatur am iPhone: Eingabefeld und „Eintragen“ müssen über der Tastatur sichtbar bleiben.
// Chromium hat keine iPhone-Tastatur; sie wird über einen nachgebauten visualViewport simuliert
// (so meldet Safari die Tastatur: sichtbare Höhe wird kleiner, die Seite selbst nicht).
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const results = []; const check = (name, ok, info) => { results.push(ok); console.log((ok ? 'OK   ' : 'FEHLT') + ' ' + name + (info !== undefined ? ' | ' + info : '')); };
const PHONES = [
  { name: 'iPhone 15 (Safari)', w: 393, h: 659, kb: 336 },
  { name: 'iPhone SE', w: 375, h: 553, kb: 306 },
  { name: 'iPhone 15 Pro Max', w: 430, h: 739, kb: 346 },
];
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  for (const ph of PHONES) {
    const ctx = await browser.newContext({ viewport: { width: ph.w, height: ph.h }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(() => {
      const vv = new EventTarget(); let kb = 0;
      Object.defineProperties(vv, { height: { get: () => window.innerHeight - kb }, width: { get: () => window.innerWidth }, offsetTop: { get: () => 0 }, offsetLeft: { get: () => 0 }, scale: { get: () => 1 } });
      Object.defineProperty(window, 'visualViewport', { get: () => vv, configurable: true });
      window.__kb = px => { kb = px; vv.dispatchEvent(new Event('resize')); };
    });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + process.cwd() + '/site/index.html'); await p.waitForTimeout(1500);
    await p.evaluate(() => { const n = document.getElementById('news'); if (n) n.remove(); });
    // sichtbar = ganz innerhalb des Bereichs über der Tastatur
    const visible = (sel, kb) => p.evaluate(([sel, kb]) => { const e = document.querySelector(sel); if (!e) return 'fehlt'; const r = e.getBoundingClientRect(); const top = window.innerHeight - kb; return r.top >= 0 && r.bottom <= top + 0.5 ? true : 'unten bei ' + Math.round(r.bottom) + ', Tastatur ab ' + top; }, [sel, kb]);
    const typeIn = async (sel) => { await p.focus(sel); await p.evaluate(kb => window.__kb(kb), ph.kb); await p.waitForTimeout(500); };
    const kbOff = async () => { await p.evaluate(() => { document.activeElement.blur(); window.__kb(0); }); await p.waitForTimeout(300); };
    // leere Gasse (wie auf Kadirs Bild): Modell stellen
    await p.locator('.g:not(.half)', { has: p.locator('.plate', { hasText: /^21$/ }) }).click(); await p.waitForTimeout(500);
    await p.getByRole('button', { name: '+ 854' }).click();
    await typeIn('#place-charge');
    let a = await visible('#place-charge', ph.kb), b = await visible('.newplace button[type=submit]', ph.kb), c = await visible('#sheet-h', ph.kb);
    check(ph.name + ': leere Gasse, Charge-Feld fürs neue Modell sichtbar', a === true && b === true, [a, b].join(' / '));
    check(ph.name + ': … Gassennummer oben bleibt sichtbar', c === true, c);
    await p.fill('#place-charge', '10001'); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(300); await kbOff();
    // Gasse mit mehreren Modellen: Charge zum untersten Modell
    for (const m of ['855', '793']) { await p.getByRole('button', { name: '+ ' + m }).click(); await p.fill('#place-charge', '2' + m + '0'); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(300); }
    await kbOff();
    await typeIn('#charge-g21_793');
    a = await visible('#charge-g21_793', ph.kb); b = await visible('form:has(#charge-g21_793) button', ph.kb);
    check(ph.name + ': volle Gasse, Charge-Feld des untersten Modells sichtbar', a === true && b === true, [a, b].join(' / '));
    await kbOff();
    check(ph.name + ': Tastatur zu → Fenster wieder normal unten', await p.evaluate(() => !document.documentElement.classList.contains('kb-open') && Math.abs(document.getElementById('sheet').getBoundingClientRect().bottom - window.innerHeight) < 1));
    await p.click('#close'); await p.waitForTimeout(400);
    // Einstellungen: Schlüssel-Feld
    await p.click('#open-settings'); await p.waitForTimeout(450);
    await typeIn('#sync-token');
    a = await visible('#sync-token', ph.kb);
    check(ph.name + ': Einstellungen, Schlüssel-Feld sichtbar', a === true, a);
    await kbOff(); await p.click('#close-settings'); await p.waitForTimeout(450);
    // Suche: Feld „Neues Modell“
    await p.click('#open-search'); await p.waitForTimeout(300); await p.evaluate(kb => window.__kb(kb), ph.kb);
    a = await visible('#q', ph.kb);
    await p.getByRole('button', { name: '+ Modell' }).click(); await p.waitForTimeout(300);
    b = await visible('#new-model', ph.kb); const d = await visible('#search-done', ph.kb);
    check(ph.name + ': Suche, Suchfeld, „Neues Modell“ und „Fertig“ sichtbar', a === true && b === true && d === true, [a, b, d].join(' / '));
    await ctx.close();
  }
  check('Keine Fehler im Browser', !errs.length, errs.join(' / '));
  console.log(results.every(Boolean) ? 'ALLES OK (' + results.length + ' Prüfungen)' : 'FEHLER: ' + results.filter(x => !x).length + ' von ' + results.length);
  await browser.close();
})();
