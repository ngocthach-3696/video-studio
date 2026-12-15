async (page) => { const ids = JSON.parse(await (await page.context().request.get("http://127.0.0.1:8773/omni-ids.json?"+Date.now())).text()); const res = []; for (const id of ids) { let r; try { r = await (async (page, id) => {
  // one clip: upload veo2-<id>.jpg as start frame, pick model (model.txt), send prompt, wait, download 720p
  const PROJ = 'https://flow.google.com/project/2e2151ce-6970-41bc-a128-3094b2028210';
  const S = 'http://127.0.0.1:8773/';
  // id passed in
  const want = (await (await page.context().request.get(S + 'model.txt')).text()).trim();
  const P = JSON.parse(await (await page.context().request.get(S + 'prompts.json')).text())[id];
  const name = 'veo2-' + id + '.jpg';
  if (page.url() !== PROJ) { await page.goto(PROJ); await page.waitForTimeout(6000); }
  await page.waitForSelector('button.settings-trigger-button', {timeout: 30000}).catch(()=>{}); await page.waitForTimeout(1500);
  await page.bringToFront().catch(()=>{}); await page.screenshot().catch(()=>{});
  const ov = page.locator('.cdk-overlay-container');
  // model
  await page.evaluate(() => document.querySelector('button.settings-trigger-button').click()); await page.waitForTimeout(1500);
  await page.evaluate(() => { const o=document.querySelector('.cdk-overlay-container'); const m=[...o.querySelectorAll('button,[role=combobox]')].find(b=>/Omni|Veo/.test(b.innerText)); m.click(); }); await page.waitForTimeout(1500);
  await page.evaluate((w) => { const it=[...document.querySelectorAll('[role=menuitem],[role=option],[role=menuitemradio]')].find(e=>e.innerText.trim().startsWith(w)); it.click(); }, want); await page.waitForTimeout(1200);
  const cost = (await ov.innerText()).match(/tốn \d+ tín dụng/)?.[0];
  await page.evaluate(() => document.body.click()); await page.waitForTimeout(800);
  const set = await page.locator('button.settings-trigger-button').innerText();
  // remove an old start frame if one is attached
  const startEmpty0 = await page.evaluate(() => !![...document.querySelectorAll('button.empty-chip')].find(b=>b.innerText.trim()==='Bắt đầu'));
  if (!startEmpty0) {
    await page.evaluate(() => { const c=[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='cancel'); if (c) c.click(); });
    await page.waitForTimeout(1200);
  }
  // upload (if needed) + pick start frame
  await page.evaluate(() => { const b=[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Bắt đầu'); if (b) ['pointerdown','mousedown','pointerup','mouseup','click'].forEach(e=>b.dispatchEvent(new MouseEvent(e,{bubbles:true}))); });
  await page.waitForTimeout(2500);
  if (!(await ov.innerText()).includes(name)) {
    const b64 = (await (await page.context().request.get(S + name)).body()).toString('base64');
    await page.evaluate(([b64, name]) => { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); const file = new File([u], name, {type:'image/jpeg'}); window.__veoOrig = window.__veoOrig || HTMLInputElement.prototype.click; const orig = window.__veoOrig; HTMLInputElement.prototype.click = function() { if (this.type === 'file') { const dt = new DataTransfer(); dt.items.add(file); this.files = dt.files; this.dispatchEvent(new Event('change', {bubbles:true})); HTMLInputElement.prototype.click = orig; return; } return orig.call(this); }; }, [b64, name]);
    await page.screenshot().catch(()=>{});
    await ov.getByText('Tải nội dung nghe nhìn lên').first().click({force:true}); await page.waitForTimeout(12000);
  }
  await ov.getByText(name, {exact:true}).first().click({force:true}); await page.waitForTimeout(1500);
  const add = ov.getByRole('button', {name: 'Thêm vào câu lệnh'});
  if (await add.isVisible().catch(()=>false)) { await add.click({force:true}); await page.waitForTimeout(1500); }
  const startEmpty = await page.evaluate(() => !![...document.querySelectorAll('button.empty-chip')].find(b=>b.innerText.trim()==='Bắt đầu'));
  if (startEmpty) return {id, stop: 'start frame not set'};
  // prompt
  const tb = page.getByRole('textbox', {name: /Bạn muốn tạo/});
  let typed = 0;
  for (let k = 0; k < 3 && typed < P.length * 0.9; k++) {
    await tb.click({force:true}); await page.waitForTimeout(600);
    await page.keyboard.press('Control+A'); await page.keyboard.press('Delete');
    await page.keyboard.insertText(P); await page.waitForTimeout(1000);
    typed = (await tb.innerText()).trim().length;
  }
  if (typed < P.length * 0.9) return {id, stop: 'prompt not typed', typed};
  const nVid = await page.evaluate(() => [...document.querySelectorAll('img')].filter(i=>i.alt==='Hình thu nhỏ của video đã tạo').length);
  const f0 = await page.evaluate(() => [...document.querySelectorAll('div,span,p')].filter(x=>x.children.length===0 && /không thành công|hoàn tiền|vi phạm/i.test(x.innerText)).length);
  await page.keyboard.press('Enter'); const sent = new Date().toLocaleTimeString();
  await page.waitForTimeout(8000);
  if ((await tb.innerText()).trim().length > 100) return {id, stop: 'not sent', set, cost};
  for (let i = 0; i < 24; i++) {
    await page.waitForTimeout(10000);
    const st = await page.evaluate(() => { const leaf=[...document.querySelectorAll('div,span,p')].filter(x=>x.children.length===0).map(x=>x.innerText.trim()); return {pct: leaf.filter(s=>/^\d{1,3}%$/.test(s)), nfail: leaf.filter(s=>/không thành công|hoàn tiền|vi phạm/i.test(s)).length, fail: leaf.filter(s=>/không thành công|hoàn tiền|vi phạm/i.test(s)).slice(-1), vids: [...document.querySelectorAll('img')].filter(i=>i.alt==='Hình thu nhỏ của video đã tạo').length}; });
    if (st.nfail > f0) return {id, sent, ...st};
    if (!st.pct.length && st.vids > nVid) break;
  }
  await page.waitForTimeout(3000);
  let b = null;
  for (let t = 0; t < 3 && !b; t++) {
    await page.goto(PROJ); await page.waitForSelector("img[alt='Hình thu nhỏ của video đã tạo']", {timeout: 30000}).catch(()=>{}); await page.waitForTimeout(4000);
    const r = await page.evaluate(() => { const e=[...document.querySelectorAll("img")].find(i=>i.alt==="Hình thu nhỏ của video đã tạo"); if (!e) return null; const q=e.getBoundingClientRect(); return {x:q.x+q.width/2,y:q.y+q.height/2}; });
    if (!r) continue;
    await page.mouse.click(r.x, r.y);
    const btn = page.getByRole("button", {name: "Tải nội dung nghe nhìn xuống"});
    await btn.waitFor({timeout: 20000}).catch(()=>{}); await page.waitForTimeout(1500);
    b = await btn.boundingBox().catch(()=>null);
  }
  if (!b) return {id, sent, err: 'no dl'};
  await page.mouse.click(b.x+b.width/2, b.y+b.height/2); await page.waitForTimeout(2500);
  const items = await page.$$eval('[role=menuitem]', a => a.map(x => { const r = x.getBoundingClientRect(); return {t: x.innerText.trim(), x: r.x+r.width/2, y: r.y+r.height/2, w: r.width}; }));
  const it = items.find(i => /720p/.test(i.t) && i.w > 0);
  if (!it) return {id, sent, items: items.map(i=>i.t)};
  await page.mouse.click(it.x, it.y); await page.waitForTimeout(15000);
  await page.goto(PROJ); await page.waitForTimeout(4000);
  return {id, set, cost, sent, done: new Date().toLocaleTimeString()};
})(page, id); } catch (e) { r = {id, err: String(e).slice(0,150)}; } res.push(r); if (!r.done) break; } return res; }
