// Version 3.11/3.12: Suche nach Charge sortiert, jede Charge eine Zeile, rechts die übrigen Chargen der Gasse
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const results = []; const check = (name, ok, info) => { results.push(ok); console.log((ok ? 'OK   ' : 'FEHLT') + ' ' + name + (info !== undefined ? ' | ' + info : '')); };
const URL = 'file://' + process.cwd() + '/site/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 393, height: 659 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.evaluate(() => { const n = document.getElementById('news'); if (n) n.remove(); });
  const gasse = n => p.locator('.g:not(.half)', { has: p.locator('.plate', { hasText: new RegExp('^' + n + '$') }) });
  const put = async (n, m, chargen) => {
    await gasse(n).click(); await p.waitForTimeout(400);
    await p.getByRole('button', { name: '+ ' + m }).click(); await p.fill('#place-charge', chargen[0]); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(250);
    const t = p.locator('.fmtwarn:not([hidden]) .btn.primary'); if (await t.count()) { await t.click(); await p.waitForTimeout(250); }
    for (const c of chargen.slice(1)) { const card = p.locator('.model', { hasText: m }); await card.locator('input').fill(c); await card.locator('input').press('Enter'); await p.waitForTimeout(250); }
    await p.click('#close'); await p.waitForTimeout(400);
  };
  await put(5, '101', ['30026']);
  await put(3, '101', ['50026', '10026']);
  await put(8, '101', ['99925']);
  await put(9, '101', ['7']);
  await put(10, '101', ['20026']);
  await put(6, '102', ['00126']);
  let hint = '';
  const hits = async q => {
    await p.click('#open-search'); await p.waitForTimeout(300); await p.fill('#q', q); await p.waitForTimeout(300);
    hint = await p.locator('#results .sorthint').innerText().catch(() => '');
    const r = await p.locator('#results .hit').evaluateAll(n => n.map(b => b.innerText.replace(/\s+/g, ' ').trim()));
    await p.click('#search-done'); await p.waitForTimeout(300); return r;
  };
  let r = await hits('101');
  const g = r.map(t => t.split(' ')[0]);
  check('Suche „101“: jede Charge eine Zeile, nach Charge sortiert (Vorjahr zuerst, Ausnahme am Ende)', g.join(',') === '8,3,10,5,3,9', r.join(' / '));
  check('Zeile zeigt eine Charge, rechts „auch“ die übrigen der Gasse', /Charge 10026 auch 50026$/.test(r[1]) && /Charge 50026 auch 10026$/.test(r[4]), r[1] + ' / ' + r[4]);
  check('Gasse mit nur einer Charge: kein „auch“', !/auch/.test(r[0]) && !/auch/.test(r[2]));
  const lay = await p.evaluate(() => { document.getElementById('search-panel').hidden = false; const h = [...document.querySelectorAll('#results .hit')][1]; const s = h.querySelector('.rest'), b = h.getBoundingClientRect(), r = s.getBoundingClientRect();
    const out = { rechts: Math.round(b.right - r.right), drin: r.right <= b.right && r.left >= b.left, klein: getComputedStyle(s).fontSize }; document.getElementById('search-panel').hidden = true; return out; });
  check('„auch …“ steht rechts in der Zeile, nichts abgeschnitten', lay.drin && lay.rechts < 20 && lay.klein === '13px', JSON.stringify(lay));
  check('Hinweis über den Ergebnissen: sortiert nach Charge, kleinste oben', /Sortiert nach Charge: kleinste oben, größte unten/.test(hint), hint);
  r = await hits('500');
  check('Suche nach Charge „500“: nur diese Zeile, rechts die übrige Charge der Gasse', r.length === 1 && /^3 Modell 101 · Charge 50026 auch 10026$/.test(r[0]), r.join(' / '));
  // 3.15: Suche nur am Anfang („342“ findet 34226, nicht 33426 – Fall vom Handy)
  await put(11, '201', ['33426', '33826']); await put(12, '201', ['34226']);
  r = await hits('342');
  check('Suche „342“: nur Charge 34226, nicht 33426 (342 steht dort nur in der Mitte)', r.length === 1 && /^12 Modell 201 · Charge 34226$/.test(r[0]), r.join(' / '));
  r = await hits('334');
  check('Suche „334“: Charge 33426, rechts „auch 33826“', r.length === 1 && /Charge 33426 auch 33826$/.test(r[0]), r.join(' / '));
  r = await hits('26');
  check('Suche „26“ (nur die Jahreszahl) findet keine Charge, die auf 26 endet', !r.some(t => /Charge \d+26/.test(t)), r.join(' / '));
  // 3.14: 19 und 20 enden unten auf einer Linie (auch auf dem kleinen iPhone SE mit verkleinertem Plan)
  for (const [w, h] of [[393, 659], [375, 553], [430, 932]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500);
    const b = await p.evaluate(() => { const g = n => [...document.querySelectorAll('.rack > .g')].find(x => x.querySelector('.plate').textContent.trim() === String(n)).getBoundingClientRect();
      const door = document.querySelector('.cap-door').getBoundingClientRect(); return { g19: Math.round(g(19).bottom), g20: Math.round(g(20).bottom), tuer: Math.round(door.bottom), h: innerHeight }; });
    check('19 und 20 unten auf einer Linie (' + w + '×' + h + ')', Math.abs(b.g19 - b.g20) <= 1 && b.g19 > b.h - 20 && b.g19 <= b.h && Math.abs(b.tuer - b.g19) < 12, JSON.stringify(b));
  }
  await p.setViewportSize({ width: 393, height: 659 }); await p.waitForTimeout(500);
  // 3.13: Rückmeldung beim Antippen, schmale Zwischenplätze
  await gasse(11).click(); await p.waitForTimeout(80);
  check('Angetippte Gasse leuchtet kurz auf', await gasse(11).evaluate(g => g.classList.contains('tap')));
  await p.waitForTimeout(1600);
  check('… und das Leuchten geht wieder weg', await gasse(11).evaluate(g => !g.classList.contains('tap')));
  await p.click('#close'); await p.waitForTimeout(400);
  const plus = p.locator('.g.half.free').nth(3); await plus.click(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: '+ 102' }).click(); await p.fill('#place-charge', '70026'); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(300);
  await p.click('#close'); await p.waitForTimeout(400);
  const w = await p.evaluate(() => { const h = document.querySelector('.g.half:not(.free)'), r = h.getBoundingClientRect(), a = h.closest('.side').querySelector('.rack > .g').getBoundingClientRect();
    const inhalt = [...h.children].reduce((n, c) => n + c.getBoundingClientRect().width, 0);
    return { breite: Math.round(r.width), inhalt: Math.round(inhalt), gasse: Math.round(a.width), amRand: Math.abs(r.right - a.right) < 6 || Math.abs(r.left - a.left) < 6, ganz: h.scrollWidth <= h.clientWidth + 1 }; });
  check('Belegter Zwischenplatz nur so breit wie sein Inhalt, am äußeren Rand, nichts abgeschnitten', w.breite <= w.inhalt + 12 && w.breite < w.gasse - 34 && w.amRand && w.ganz, JSON.stringify(w));
  // 3.16: Puffer 1 und 2 über Gasse 31
  const order = await p.evaluate(() => [...document.querySelectorAll('#left > .g .plate')].slice(0, 4).map(x => x.textContent.trim()));
  check('Links oben: P2, P1, dann 31', order.join(',') === 'P2,P1,31,30', order.join(','));
  const pname = await p.evaluate(() => [...document.querySelectorAll('#left > .g.puffer .pname')].map(x => x.textContent));
  check('Puffer sind beschriftet „Puffer 2“, „Puffer 1“', pname.join(',') === 'Puffer 2,Puffer 1', pname.join(','));
  const dick = await p.evaluate(() => [...new Set([...document.querySelectorAll('.rack > .g')].map(g => Math.round(g.getBoundingClientRect().height)))]);
  check('Puffer gleich dick wie alle Gassen', dick.length === 1, dick.join(','));
  const pf = p.locator('#left > .g.puffer').nth(1);   // Puffer 1
  await pf.click(); await p.waitForTimeout(400);
  const head = await p.evaluate(() => [document.getElementById('sheet-h').textContent, document.getElementById('sheet-eyebrow').textContent, document.getElementById('prev-n').textContent, document.getElementById('next-n').textContent]);
  check('Fenster: „Puffer 1“, direkt über Gasse 31, zurück 31, weiter P2', head[0] === 'Puffer 1' && /direkt über Gasse 31/.test(head[1]) && head[2] === '31' && head[3] === 'P2', head.join(' | '));
  await p.getByRole('button', { name: '+ 101' }).click(); await p.fill('#place-charge', '80026'); await p.press('#place-charge', 'Enter'); await p.waitForTimeout(300);
  const e32 = await p.evaluate(() => JSON.parse(localStorage.getItem('gassenplan-offline-v1')).belegung['g32_101'] || null);
  check('In Puffer 1 eingetragen (gespeichert als Platz 32)', !!e32 && JSON.stringify(e32.chargen) === '["80026"]', JSON.stringify(e32));
  check('Plan zeigt 101 in Puffer 1, Beschriftung weicht dem Eintrag', /101/.test(await pf.innerText()) && await pf.locator('.pname').isHidden());
  await p.locator('.model', { hasText: '101' }).getByRole('button', { name: 'Verschieben' }).click(); await p.waitForTimeout(200);
  await p.locator('.movebox .mv[aria-label="Nach Puffer 2"]').click(); await p.waitForTimeout(300);
  check('Umlagern nach Puffer 2', /verschoben nach Puffer 2/.test(await p.locator('#toast').innerText()));
  await p.click('#close'); await p.waitForTimeout(400);
  r = await hits('800');
  check('Suche findet die Charge im Puffer: „P2 · Puffer 2 · Modell 101“', r.length === 1 && /^P2 Puffer 2 · Modell 101 · Charge 80026$/.test(r[0]), r.join(' / '));
  // Einstellungen im runden Menü
  await p.click('#room-fab'); await p.waitForTimeout(300);
  await p.click('#menu-settings'); await p.waitForTimeout(500);
  check('Einstellungen über das runde Menü erreichbar', await p.locator('#settings').isVisible());
  check('Keine Fehler im Browser', !errs.length, errs.join(' | '));
  await browser.close();
  console.log(results.every(Boolean) ? 'ALLES OK (' + results.length + ' Prüfungen)' : 'FEHLER');
  process.exit(results.every(Boolean) ? 0 : 1);
})();
