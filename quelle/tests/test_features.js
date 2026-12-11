// Version 3.06/3.07: Umlagern, Rückgängig, Vorschläge, Charge-Format, Hinweis ohne Abgleich, Tippfläche „+“, Querformat
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const results = []; const check = (name, ok, info) => { results.push(ok); console.log((ok ? 'OK   ' : 'FEHLT') + ' ' + name + (info !== undefined ? ' | ' + info : '')); };
const URL = 'file://' + process.cwd() + '/site/index.html';
const YY = String(new Date().getFullYear() % 100).padStart(2, '0');
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const open = async (opts = {}) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 393, height: 659 }, hasTouch: true, isMobile: true }, opts.ctx || {}));
    if (opts.init) await ctx.addInitScript(opts.init);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(1500);
    await p.evaluate(() => { const n = document.getElementById('news'); if (n) n.remove(); });
    return { ctx, p };
  };
  const { ctx, p } = await open();
  const gasse = n => p.locator('.g:not(.half)', { has: p.locator('.plate', { hasText: new RegExp('^' + n + '$') }) });
  const entry = (n, m) => p.evaluate(([n, m]) => JSON.parse(localStorage.getItem('gassenplan-offline-v1')).belegung['g' + n + '_' + m] || null, [n, m]);
  const place = async (m, c) => { await p.getByRole('button', { name: '+ ' + m }).click(); await p.fill('#place-charge', c); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(250); };

  // --- F3: Format ---
  await gasse(12).click(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: '+ 101' }).click(); await p.fill('#place-charge', '2743l'); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(200);
  check('F3: „2743l“ (Buchstabe l) wird nicht gespeichert, Rückfrage erscheint', !(await entry(12, '101')) && /5 Ziffern/.test(await p.locator('.newplace .fmtwarn').innerText()));
  await p.locator('.newplace .fmtwarn').getByRole('button', { name: 'Korrigieren' }).click();
  check('F3: „Korrigieren“ schließt die Rückfrage, Feld aktiv', await p.locator('.newplace .fmtwarn').isHidden() && await p.evaluate(() => document.activeElement.id === 'place-charge'));
  await p.fill('#place-charge', ('431' + YY)); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(250);
  check('F3: 5 Ziffern werden ohne Rückfrage gespeichert', JSON.stringify((await entry(12, '101') || {}).chargen) === JSON.stringify(['431' + YY]));
  const card = p.locator('.model', { hasText: '101' });
  await card.locator('input').fill('123'); await card.locator('input').press('Enter'); await p.waitForTimeout(200);
  await card.locator('.fmtwarn').getByRole('button', { name: 'Trotzdem eintragen' }).click(); await p.waitForTimeout(250);
  check('F3: Ausnahme „123“ mit „Trotzdem eintragen“ gespeichert', JSON.stringify((await entry(12, '101')).chargen) === JSON.stringify(['431' + YY, '123']));

  // --- V2: Vorschläge ---
  await card.locator('input').fill(('432' + YY)); await card.locator('input').press('Enter'); await p.waitForTimeout(250);
  await card.locator('input').fill(('435' + YY)); await card.locator('input').press('Enter'); await p.waitForTimeout(250);
  await place('102', ('499' + YY));
  const PY = String((new Date().getFullYear() - 1) % 100).padStart(2, '0');
  const c102 = p.locator('.model', { hasText: '102' });
  await c102.locator('input').fill('950' + PY); await c102.locator('input').press('Enter'); await p.waitForTimeout(250);
  const s102 = await c102.locator('.sugg').innerText();
  check('V2: Charge aus dem Vorjahr (950' + PY + ') zählt nicht, weiter mit 500' + YY, new RegExp('500' + YY).test(s102) && new RegExp('502' + YY).test(s102) && !/951/.test(s102), s102.replace(/\n/g, ' '));
  await p.click('#close'); await p.waitForTimeout(400); await gasse(13).click(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: '+ 101' }).click(); await p.waitForTimeout(200);
  const has = n => new RegExp(n + YY).test(sug);
  let sug = await p.locator('.newplace .sugg').innerText().catch(() => '');
  check('V2: Nach der letzten Charge 435' + YY + ' kommen 436, 437, 438 + Jahr', has('436') && has('437') && has('438') && !has('439'), sug.replace(/\n/g, ' '));
  check('V2: … nur nach Modell 101 (nicht 102), Ausnahme 123 zählt nicht', !has('500') && !/124/.test(sug));
  const top = () => p.evaluate(() => Math.round(document.querySelector('.sheet').getBoundingClientRect().top));
  const sh = () => p.evaluate(() => Math.round(document.querySelector('.newplace .sugg').getBoundingClientRect().height));
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(100);
  const t0 = await top(), h0 = await sh();
  await p.focus('#place-charge'); await p.waitForTimeout(100); const t1 = await top();
  await p.type('#place-charge', '43'); await p.waitForTimeout(150); const t2 = await top();
  sug = await p.locator('.newplace .sugg').innerText();
  await p.type('#place-charge', '7' + YY); await p.waitForTimeout(150); const t3 = await top(), h3 = await sh();
  check('V2: Fenster springt nicht (Fokus, Tippen, kein Treffer)', t0 === t1 && t1 === t2 && t2 === t3 && h0 === h3 && h0 > 0, [t0, t1, t2, t3, h0, h3].join(' '));
  check('V2: Nach „43“ passen weiter alle drei', has('436') && has('438'));
  await p.fill('#place-charge', '');
  await p.locator('.newplace .sugg').getByRole('button', { name: 'Charge 436' + YY + ' eintragen' }).click(); await p.waitForTimeout(250);
  check('V2: Antippen eines Vorschlags trägt direkt ein', JSON.stringify((await entry(13, '101') || {}).chargen) === JSON.stringify(['436' + YY]));
  sug = await p.locator('.model', { hasText: '101' }).locator('.sugg').innerText().catch(() => '');
  check('V2: Danach schlägt die Karte 437, 438, 439 + Jahr vor', has('437') && has('439') && !has('436'), sug.replace(/\n/g, ' '));

  // --- V1: Umlagern + F1 Rückgängig ---
  await p.click('#close'); await p.waitForTimeout(400); await gasse(12).click(); await p.waitForTimeout(400);
  await card.getByRole('button', { name: 'Verschieben' }).click(); await p.waitForTimeout(200);
  check('V1: Auswahl der Zielgasse erscheint, eigene Gasse gesperrt', await p.locator('.movebox').isVisible() && await p.locator('.movebox .mv[aria-label="Nach Gasse 12"]').isDisabled() && /4 Chargen ziehen mit/.test(await p.locator('.movebox').innerText()));
  await p.locator('.movebox .mv[aria-label="Nach Gasse 21"]').click(); await p.waitForTimeout(300);
  let a = await entry(12, '101'), b = await entry(21, '101');
  check('V1: Modell 101 mit allen 4 Chargen in Gasse 21, Gasse 12 frei davon', !a && b && b.chargen.length === 4, JSON.stringify(b && b.chargen));
  check('V1: Plan zeigt 101 jetzt in Gasse 21', /101/.test(await gasse(21).innerText()) && !/101/.test(await gasse(12).innerText()));
  check('F1: Meldung „verschoben“ mit „Rückgängig“', /verschoben nach Gasse 21/.test(await p.locator('#toast').innerText()) && await p.locator('#toast .undo').isVisible());
  await p.locator('#toast .undo').click(); await p.waitForTimeout(300);
  a = await entry(12, '101'); b = await entry(21, '101');
  check('F1: Rückgängig holt das Modell zurück nach Gasse 12', a && a.chargen.length === 4 && !b);
  // Zusammenführen: 101 nach Gasse 13, wo schon 101 steht (keine doppelt)
  await card.getByRole('button', { name: 'Verschieben' }).click(); await p.locator('.movebox .mv[aria-label="Nach Gasse 13"]').click(); await p.waitForTimeout(300);
  b = await entry(13, '101');
  check('V1: Steht dort dasselbe Modell, werden die Chargen zusammengeführt (keine doppelt)', b && JSON.stringify(b.chargen) === JSON.stringify(['436' + YY, '431' + YY, '123', '432' + YY, '435' + YY]), JSON.stringify(b && b.chargen));
  await p.locator('#toast .undo').click(); await p.waitForTimeout(300);
  check('V1: Rückgängig stellt beide Gassen wie vorher her', JSON.stringify((await entry(13, '101')).chargen) === JSON.stringify(['436' + YY]) && (await entry(12, '101')).chargen.length === 4);
  // Mittig
  await card.getByRole('button', { name: 'Verschieben' }).click(); await p.getByRole('button', { name: 'Mittig zwischen zwei Gassen …' }).click();
  await p.locator('.movebox .mv[aria-label="Nach mittig 4/5"]').click(); await p.waitForTimeout(300);
  check('V1: Verschieben auf einen Zwischenplatz (mittig 4/5)', !!(await entry(4.5, '101')) && !(await entry(12, '101')));
  await p.locator('#toast .undo').click(); await p.waitForTimeout(300);
  // F1: Modell löschen und Charge löschen rückgängig
  await card.getByRole('button', { name: 'Entfernen', exact: true }).click(); await wait(500); await p.getByRole('button', { name: 'Wirklich entfernen?' }).click(); await p.waitForTimeout(300);
  check('F1: Modell gelöscht, „Rückgängig“ sichtbar', !(await entry(12, '101')) && await p.locator('#toast .undo').isVisible());
  await p.locator('#toast .undo').click(); await p.waitForTimeout(300);
  check('F1: Rückgängig nach Löschen: Modell mit allen Chargen zurück', (await entry(12, '101') || { chargen: [] }).chargen.length === 4);
  await card.getByRole('button', { name: 'Charge 432' + YY, exact: true }).click(); await wait(500); await card.getByRole('button', { name: 'Charge 432' + YY + ' löschen' }).click(); await p.waitForTimeout(300);
  check('F1: Charge gelöscht', !(await entry(12, '101')).chargen.includes(('432' + YY)));
  await p.locator('#toast .undo').click(); await p.waitForTimeout(300);
  check('F1: Rückgängig: Charge wieder an derselben Stelle', JSON.stringify((await entry(12, '101')).chargen) === JSON.stringify(['431' + YY, '123', '432' + YY, '435' + YY]), JSON.stringify((await entry(12, '101')).chargen));
  await p.waitForTimeout(5200);
  check('F1: Meldung verschwindet nach 5 Sekunden', await p.locator('#toast').isHidden());
  await p.click('#close'); await p.waitForTimeout(400);

  // --- D1 (ab 3.13): „+“ reagiert nur auf sich selbst, Tipps daneben landen in der Gasse ---
  const hit = await p.evaluate(() => {
    const b = [...document.querySelectorAll('.g.half.free')][5]; const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const gAt = (dx, dy) => { const e = document.elementFromPoint(cx + dx, cy + dy); return e && e.closest('.g'); };
    const isRack = g => g && !g.classList.contains('half');
    return { punkt: Math.round(r.width), mitte: gAt(0, 0) === b, seitlich: isRack(gAt(b.closest('.side.left') ? 12 : -12, 0)), oben: isRack(gAt(0, -9)), unten: isRack(gAt(0, 9)) };
  });
  check('D1: „+“ selbst ist antippbar', hit.mitte, JSON.stringify(hit));
  check('D1: Tipps 12 Pixel daneben und 9 Pixel darüber/darunter landen in der Gasse', hit.seitlich && hit.oben && hit.unten);
  await ctx.close();

  // --- D3: Querformat ---
  const L = await open({ ctx: { viewport: { width: 844, height: 340 } } });
  check('D3: Querformat am Handy zeigt „Bitte Handy hochkant halten“', await L.p.locator('.turn').isVisible());
  await L.ctx.close();
  const P = await open({ ctx: { viewport: { width: 1280, height: 400 }, isMobile: false, hasTouch: false } });
  check('D3: Am PC (Maus) kein Hinweis', await P.p.locator('.turn').isHidden());
  await P.ctx.close();

  // --- N5: Hinweis ohne Abgleich ---
  const N = await open({ init: () => {
    // beim zweiten Laden (Speicher der App gibt es dann): Schlüssel da, letzter Abgleich vor 2 Stunden
    const d = JSON.parse(localStorage.getItem('gassenplan-offline-v1') || 'null');
    if (!d || sessionStorage.getItem('x')) return; sessionStorage.setItem('x', '1');
    localStorage.setItem('gassenplan-token', 'github_pat_TEST123');
    d.lastSync = Date.now() - 2 * 3600e3; localStorage.setItem('gassenplan-offline-v1', JSON.stringify(d));
  } });
  await N.p.waitForFunction(() => !!localStorage.getItem('gassenplan-offline-v1'), null, { timeout: 15000 });   // erst neu laden, wenn der Speicher der App angelegt ist
  await N.ctx.route('https://api.github.com/**', r => r.abort('internetdisconnected'));
  await N.p.reload(); await N.p.waitForTimeout(2500); await N.p.evaluate(() => { const n = document.getElementById('news'); if (n) n.remove(); });
  const st = await N.p.locator('#stale').innerText().catch(() => '');
  check('N5: Seit 2 Stunden kein Abgleich → Hinweis oben', await N.p.locator('#stale').isVisible() && /Seit 2 Stunden kein Abgleich/.test(st), st.replace(/\n/g, ' '));
  check('N5: Plan passt sich an (nichts abgeschnitten)', await N.p.evaluate(() => document.body.scrollHeight <= innerHeight + 1));
  await N.ctx.close();
  const N2 = await open();
  check('N5: Ohne Verbindung (kein Schlüssel) kein Hinweis', await N2.p.locator('#stale').isHidden());
  await N2.ctx.close();

  check('Keine Fehler im Browser', !errs.length, errs.join(' / '));
  console.log(results.every(Boolean) ? 'ALLES OK (' + results.length + ' Prüfungen)' : 'FEHLER: ' + results.filter(x => !x).length + ' von ' + results.length);
  await browser.close();
})();
