// Charge eintragen: Feld bleibt beim Abgleich stehen, Modell nur mit Charge
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const { spawn } = require('child_process');
const crypto = require('crypto');
const TOKEN = 'github_pat_TEST1234567890abcdef';
const remote = { content: null, sha: null };
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'ETag', 'Content-Type': 'application/json' };
async function handler(route) {
  const req = route.request(); const url = req.url(); const h = req.headers();
  if (h['authorization'] !== 'Bearer ' + TOKEN) return route.fulfill({ status: 401, headers: cors, body: '{}' });
  if (url.endsWith('/gassenplan-daten')) return route.fulfill({ status: 200, headers: cors, body: '{}' });
  if (req.method() === 'GET') {
    if (!remote.content) return route.fulfill({ status: 404, headers: cors, body: '{}' });
    const etag = '"' + remote.sha + '"';
    if (h['if-none-match'] === etag) return route.fulfill({ status: 304, headers: cors, body: '' });
    return route.fulfill({ status: 200, headers: { ...cors, ETag: etag }, body: JSON.stringify({ sha: remote.sha, content: Buffer.from(remote.content).toString('base64') }) });
  }
  const b = JSON.parse(req.postData());
  if ((b.sha || null) !== remote.sha) return route.fulfill({ status: 409, headers: cors, body: '{}' });
  remote.content = Buffer.from(b.content, 'base64').toString('utf8');
  remote.sha = crypto.createHash('sha1').update(remote.content).digest('hex');
  return route.fulfill({ status: 200, headers: cors, body: JSON.stringify({ content: { sha: remote.sha } }) });
}
const results = []; const check = (name, ok, info) => { results.push(ok); console.log((ok ? 'OK   ' : 'FEHLT') + ' ' + name + (info !== undefined ? ' | ' + info : '')); };
const gasse = (p, n) => p.locator('.g:not(.half)', { has: p.locator('.plate', { hasText: new RegExp('^' + n + '$') }) });
const entry = (p, n, m) => p.evaluate(([n, m]) => { const d = JSON.parse(localStorage.getItem('gassenplan-offline-v1')); return d.belegung['g' + n + '_' + m] || null; }, [n, m]);
async function settings(p, on) { await p.click(on ? '#open-settings' : '#close-settings'); await p.waitForTimeout(420); }
async function connect(p) { await settings(p, true); await p.fill('#sync-token', TOKEN); await p.click('#sync-form button'); await p.waitForTimeout(700); await settings(p, false); }
const syncNow = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));   // wie Zurückkehren in die App bzw. der Abgleich alle 30 s
async function place(p, n, m, c) {   // anderes Handy stellt ein Modell mit Charge
  await gasse(p, n).click(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: '+ ' + m }).click(); await p.fill('#place-charge', c); await p.locator('.newplace').getByRole('button', { name: 'Eintragen', exact: true }).click();
  await p.click('#close'); await p.waitForTimeout(2200);
}
(async () => {
  const srv = spawn('npx', ['http-server', 'site', '-p', '8772', '-s', '-c-1'], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 2500));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const phone = async name => {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 759 }, hasTouch: true, isMobile: true });
    await ctx.route('https://api.github.com/**', handler);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.goto('http://localhost:8772/'); await p.waitForTimeout(1800);
    await p.evaluate(() => { const n = document.getElementById('news'); if (n) n.remove(); });
    return p;
  };
  const A = await phone('A'), B = await phone('B');
  await connect(A); await connect(B);

  // --- Modell nur mit Charge ---
  await gasse(A, 12).click(); await A.waitForTimeout(500);
  await A.getByRole('button', { name: '+ 101' }).click();
  check('Antippen von „+ 101“ öffnet Charge-Feld mit Tastatur', await A.evaluate(() => document.activeElement && document.activeElement.id === 'place-charge'));
  check('… und stellt das Modell noch nicht', !(await entry(A, 12, '101')));
  await A.locator('.newplace').getByRole('button', { name: 'Eintragen', exact: true }).click(); await A.waitForTimeout(200);
  check('Ohne Charge: nicht gespeichert, Hinweis „Bitte Charge eintragen“', !(await entry(A, 12, '101')) && await A.locator('.newplace .need').isVisible() && (await A.locator('.newplace .need').innerText()) === 'Bitte Charge eintragen');
  await A.fill('#place-charge', '   '); await A.press('#place-charge', 'Enter'); await A.waitForTimeout(200);
  check('Nur Leerzeichen: nicht gespeichert', !(await entry(A, 12, '101')) && await A.locator('.newplace .need').isVisible());
  await A.fill('#place-charge', '​  '); await A.press('#place-charge', 'Enter'); await A.waitForTimeout(200);
  check('Unsichtbare Zeichen / geschütztes Leerzeichen: nicht gespeichert', !(await entry(A, 12, '101')));
  await A.fill('#place-charge', '  47110 '); await A.waitForTimeout(100);
  check('Beim Tippen verschwindet der Hinweis', !(await A.locator('.newplace .need').isVisible()));
  await A.locator('.newplace').getByRole('button', { name: 'Eintragen', exact: true }).click(); await A.waitForTimeout(300);
  let e = await entry(A, 12, '101');
  check('Mit Charge: gespeichert, Leerzeichen abgeschnitten', !!e && JSON.stringify(e.chargen) === '["47110"]', e && JSON.stringify(e.chargen));
  check('Plan zeigt Modell und Charge in Gasse 12', /101[\s\S]*47110/.test(await gasse(A, 12).innerText()));
  // Belegt braucht keine Charge
  await A.getByRole('button', { name: 'Belegt', exact: true }).click(); await A.waitForTimeout(300);
  check('„Belegt“ geht weiterhin ohne Charge', !!(await entry(A, 12, 'belegt')));
  await A.getByRole('button', { name: 'Entfernen', exact: true }).last().click(); await new Promise(r => setTimeout(r, 500)); await A.getByRole('button', { name: 'Wirklich entfernen?' }).click(); await A.waitForTimeout(300);

  // Schnelles Doppeltippen auf „Eintragen“
  const card = A.locator('.model', { hasText: '101' });
  await card.locator('input').fill('08150');
  const btn = await card.getByRole('button', { name: 'Eintragen', exact: true }).boundingBox();
  await A.touchscreen.tap(btn.x + btn.width / 2, btn.y + btn.height / 2); await A.touchscreen.tap(btn.x + btn.width / 2, btn.y + btn.height / 2); await A.waitForTimeout(400);
  e = await entry(A, 12, '101');
  check('Doppeltippen: Charge genau einmal eingetragen', JSON.stringify(e.chargen) === '["47110","08150"]', JSON.stringify(e.chargen));
  check('Feld danach leer und weiter aktiv', await A.evaluate(() => document.activeElement && document.activeElement.id === 'charge-g12_101' && document.activeElement.value === ''));
  await card.locator('input').fill(' '); await card.getByRole('button', { name: 'Eintragen', exact: true }).click(); await A.waitForTimeout(200);
  check('Weitere Charge nur Leerzeichen: Hinweis, nichts gespeichert', (await entry(A, 12, '101')).chargen.length === 2 && await card.locator('.need').isVisible());

  // Schnelles Doppeltippen auf „Entfernen“ löscht nicht sofort
  const rm = await A.locator('.model', { hasText: '101' }).getByRole('button', { name: 'Entfernen', exact: true }).boundingBox();
  await A.touchscreen.tap(rm.x + rm.width / 2, rm.y + rm.height / 2); await A.waitForTimeout(60); await A.touchscreen.tap(rm.x + rm.width / 2, rm.y + rm.height / 2); await A.waitForTimeout(300);
  check('Doppeltippen auf „Entfernen“ löscht nicht sofort', !!(await entry(A, 12, '101')));
  // Löschen geht jederzeit, auch die letzte Charge
  await card.getByRole('button', { name: 'Charge 08150' }).click(); await new Promise(r => setTimeout(r, 500)); await card.getByRole('button', { name: 'Charge 08150 löschen' }).click(); await A.waitForTimeout(300);
  check('Zweitletzte Charge lässt sich löschen', JSON.stringify((await entry(A, 12, '101')).chargen) === '["47110"]');
  await card.getByRole('button', { name: 'Charge 47110' }).click(); await new Promise(r => setTimeout(r, 500)); await card.getByRole('button', { name: 'Charge 47110 löschen' }).click(); await A.waitForTimeout(300);
  check('Letzte Charge lässt sich auch löschen, Modell zeigt „Charge fehlt“', JSON.stringify((await entry(A, 12, '101')).chargen) === '[]' && /Charge fehlt/.test(await card.innerText()));
  await card.locator('input').fill('47110'); await card.getByRole('button', { name: 'Eintragen', exact: true }).click(); await A.waitForTimeout(300);
  check('Charge wieder eintragen', JSON.stringify((await entry(A, 12, '101')).chargen) === '["47110"]');
  await A.waitForTimeout(2200);   // eigener Abgleich durch

  // --- Fehler von früher: Abgleich während des Tippens ---
  await card.locator('input').fill(''); await card.locator('input').click(); await card.locator('input').type('12341');
  await A.evaluate(() => { window.__old = document.activeElement; window.__blur = 0; window.__old.addEventListener('blur', () => window.__blur++); });
  await place(B, 3, '301', '11111');   // Kollege trägt woanders ein
  await syncNow(A); await A.waitForTimeout(1500);
  const st = () => A.evaluate(() => ({ da: window.__old.isConnected, aktiv: document.activeElement === window.__old, blur: window.__blur, text: window.__old.value }));
  let r = await st();
  check('Kollege trägt in anderer Gasse ein: Feld bleibt, Tastatur bleibt offen, Text bleibt', r.da && r.aktiv && r.blur === 0 && r.text === '12341', JSON.stringify(r));
  check('… und der Plan zeigt den Eintrag des Kollegen', /301/.test(await gasse(A, 3).innerText()));
  // Kollege trägt in DERSELBEN Gasse eine Charge ein
  await gasse(B, 12).click(); await B.waitForTimeout(400);
  await B.locator('.model', { hasText: '101' }).locator('input').fill('22222'); await B.locator('.model', { hasText: '101' }).getByRole('button', { name: 'Eintragen', exact: true }).click(); await B.click('#close'); await B.waitForTimeout(2200);
  await syncNow(A); await A.waitForTimeout(1500);
  r = await st();
  check('Kollege trägt in derselben Gasse ein: Feld bleibt, neue Charge erscheint', r.da && r.aktiv && r.blur === 0 && r.text === '12341' && /22222/.test(await card.innerText()), JSON.stringify(r));
  await A.press('#charge-g12_101', 'Enter'); await A.waitForTimeout(300);
  check('Danach eintragen klappt mit einem Tipp', JSON.stringify((await entry(A, 12, '101')).chargen) === '["47110","22222","12341"]', JSON.stringify((await entry(A, 12, '101')).chargen));
  // Finger liegt auf „+ 102“, während der Abgleich kommt
  await A.waitForTimeout(2200);
  await place(B, 4, '302', '33333');
  const chip = await A.getByRole('button', { name: '+ 102' }).boundingBox();
  await A.mouse.move(chip.x + chip.width / 2, chip.y + chip.height / 2); await A.mouse.down();
  await syncNow(A); await A.waitForTimeout(1200); await A.mouse.up(); await A.waitForTimeout(300);
  check('Antippen während des Abgleichs geht nicht verloren', await A.locator('#place-charge').count() === 1 && await A.locator('.newplace').innerText().then(t => /102/.test(t)));
  // Kollege stellt dasselbe Modell, während A die Charge tippt
  await A.fill('#place-charge', '85501');
  await place(B, 12, '102', '85502');
  await syncNow(A); await A.waitForTimeout(1500);
  check('Kollege stellt dasselbe Modell: Feld bei A bleibt', await A.evaluate(() => document.activeElement && document.activeElement.id === 'place-charge' && document.activeElement.value === '85501'));
  await A.press('#place-charge', 'Enter'); await A.waitForTimeout(300);
  check('… und A ergänzt seine Charge statt zu überschreiben', JSON.stringify((await entry(A, 12, '102')).chargen) === '["85502","85501"]', JSON.stringify((await entry(A, 12, '102')).chargen));
  // Antippen des Plans mit halb getippter Charge schließt nur die Tastatur
  await card.locator('input').fill('halb');
  // eine Gasse oberhalb des Fensters antippen
  const top = await A.evaluate(() => { const sh = document.getElementById('sheet').getBoundingClientRect().top; const g = [...document.querySelectorAll('.rack > .g')].map(b => b.getBoundingClientRect()).filter(r => r.bottom < sh - 4 && r.top > 0).sort((a, b) => b.top - a.top)[0]; const x = g.left + g.width / 2, y = g.top + g.height / 2; const hit = document.elementFromPoint(x, y); return { x, y, hit: hit && (hit.closest('.g') ? hit.closest('.g').getAttribute('aria-label').slice(0, 20) : hit.className) }; });
  await A.mouse.click(top.x, top.y); await A.waitForTimeout(400);
  check('Halb getippte Charge: Antippen des Plans schließt das Fenster nicht', await A.evaluate(() => document.getElementById('sheet').classList.contains('show')) && (await card.locator('input').inputValue()) === 'halb');
  await A.mouse.click(top.x, top.y); await A.waitForTimeout(500);
  check('… zweites Antippen wechselt wie gewohnt die Gasse', !/^12$/.test(await A.locator('#sheet-num').innerText()), await A.locator('#sheet-num').innerText());
  await A.click('#close'); await A.waitForTimeout(400);

  // --- Feld „Neues Modell“ in der Suche ---
  await A.click('#open-search'); await A.waitForTimeout(300);
  await A.getByRole('button', { name: '+ Modell' }).click(); await A.type('#new-model', '99');
  await A.evaluate(() => { window.__nm = document.activeElement; });
  await place(B, 5, '201', '44444');
  await syncNow(A); await A.waitForTimeout(1500);
  check('Suche: Feld „Neues Modell“ bleibt beim Abgleich stehen', await A.evaluate(() => window.__nm.isConnected && document.activeElement === window.__nm && window.__nm.value === '99'));
  await A.press('#new-model', 'Escape'); await A.click('#search-done');

  // --- Alter Eintrag ohne Charge bleibt und ist markiert ---
  await A.evaluate(() => { const d = JSON.parse(localStorage.getItem('gassenplan-offline-v1')); d.belegung.g25_401 = { gasse: 25, modell: '401', chargen: [], ts: Date.now() }; localStorage.setItem('gassenplan-offline-v1', JSON.stringify(d)); });
  await A.reload(); await A.waitForTimeout(1800); await A.evaluate(() => { const n = document.getElementById('news'); if (n) n.remove(); });
  await gasse(A, 25).click(); await A.waitForTimeout(500);
  check('Alter Eintrag ohne Charge bleibt erhalten und zeigt „Charge fehlt“', !!(await entry(A, 25, '401')) && /Charge fehlt/.test(await A.locator('.model', { hasText: '401' }).innerText()));
  check('Keine Fehler im Browser', !errs.length, errs.join(' / '));
  console.log(results.every(Boolean) ? 'ALLES OK (' + results.length + ' Prüfungen)' : 'FEHLER: ' + results.filter(x => !x).length + ' von ' + results.length);
  await browser.close(); srv.kill();
})();
