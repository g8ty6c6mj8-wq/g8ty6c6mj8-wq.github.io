// Version 3.11: Suchergebnisse nach Charge sortiert, kleinste (älteste) zuerst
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
  const hits = async q => {
    await p.click('#open-search'); await p.waitForTimeout(300); await p.fill('#q', q); await p.waitForTimeout(300);
    const r = await p.locator('#results .hit').evaluateAll(n => n.map(b => b.innerText.replace(/\s+/g, ' ').trim()));
    await p.click('#search-done'); await p.waitForTimeout(300); return r;
  };
  let r = await hits('101');
  const g = r.map(t => t.split(' ')[0]);
  check('Suche „101“: Reihenfolge nach kleinster Charge (Vorjahr zuerst, Ausnahme am Ende)', g.join(',') === '8,3,10,5,9', r.join(' / '));
  check('Treffer über das Modell zeigen alle Chargen, aufsteigend', /10026, 50026/.test(r[1]), r[1]);
  r = await hits('26');
  check('Suche nach Chargenteil „26“: auch nach Charge sortiert', r.map(t => t.split(' ')[0]).join(',') === '6,3,10,5', r.join(' / '));
  check('… zeigt dabei nur die passenden Chargen', !/99925/.test(r.join(' ')));
  check('Keine Fehler im Browser', !errs.length, errs.join(' | '));
  await browser.close();
  console.log(results.every(Boolean) ? 'ALLES OK (' + results.length + ' Prüfungen)' : 'FEHLER');
  process.exit(results.every(Boolean) ? 0 : 1);
})();
