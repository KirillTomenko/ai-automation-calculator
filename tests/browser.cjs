// Run from the candidate checkout after installing the test-only tooling.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function run() {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({channel: 'chrome'});
  try {
    const context = await browser.newContext({offline: true});
    const page = await context.newPage();
    const requests = [], errors = [];
    page.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });
    page.on('pageerror', e => errors.push(e.message));
    const field = i => page.locator('#f' + i);
    const result = page.locator('#results');
    const metrics = page.locator('.metric b');
    const submit = () => page.locator('[type=submit]').click();
    const reset = () => page.locator('[type=reset]').click();
    const compact = s => s.replace(/\s/g, '');
    async function calculate(values) {
      for (const [i, v] of values.entries()) await field(i).fill(String(v));
      await submit();
    }
    const demo = [500,10,2,600,40000,2000];
    const regression = [60,'0,8','0,1',10,40000,7];
    await page.goto(pathToFileURL(path.join(root,'versions','calculator_0.3.html')).href);
    await calculate(regression);
    assert.match(await metrics.nth(4).innerText(), /мес/);
    const equalTiny = [60,'.8','.1',10,'0.000000000000000001','6.999999999999999999'];
    await page.goto(pathToFileURL(path.join(root,'versions','calculator_0.4.html')).href);
    await calculate(equalTiny);
    assert.equal(await metrics.nth(4).innerText(),'1 мес.');
    await page.goto(pathToFileURL(path.join(root,'index.html')).href);
    for (const selector of ['#f0','#f1','#f2','#f3','#f4','#f5','[type=submit]','[type=reset]']) {
      await page.keyboard.press('Tab');
      assert(await page.locator(selector).evaluate(e => e === document.activeElement));
    }
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    const total = async () => compact(await metrics.last().innerText());
    assert.equal(await total(), '416000₽');
    await field(2).fill('12');
    assert.equal(await result.isVisible(), false);
    await submit();
    assert.equal(await total(), '-184000₽');
    assert.match(await metrics.nth(5).innerText(), /200 ч/);
    await calculate([600,12,2,600,40000,2000]);
    assert.deepEqual((await metrics.allInnerTexts()).map(compact),
      ['100ч/мес.','83,3%','60000₽/мес.','58000₽/мес.','0,69мес.',
       '1200ч','720000₽','24000₽','40000₽','656000₽']);
    for (const [monthly,sign,payback] of [
      ['7','','Не окупается при заданных условиях'],
      ['6.999999999999999999','positive','40000000000000000000000мес.'],
      ['7.000000000000000001','negative','Не окупается при заданных условиях']
    ]) {
      await calculate([...regression.slice(0,5), monthly]);
      assert.equal((await metrics.nth(3).getAttribute('class')).trim(), ('money '+sign).trim());
      assert.equal(compact(await metrics.nth(4).innerText()),compact(payback));
      if (!sign) assert.equal(await total(),'-40000₽');
    }
    await page.setViewportSize({width:320,height:900});
    const smallGain = '0 < эффект < 0,01 ₽/мес.';
    const smallLoss = '−0,01 ₽/мес. < эффект < 0';
    for (const [monthly,expected,sign] of [
      ['7','0 ₽/мес.',''], ['6.995',smallGain,'positive'], ['7.005',smallLoss,'negative'],
      ['6.991',smallGain,'positive'], ['7.009',smallLoss,'negative'],
      ['6.99','0,01 ₽/мес.','positive'], ['7.01','-0,01 ₽/мес.','negative'],
      ['6.999999999999999999',smallGain,'positive'], ['7.000000000000000001',smallLoss,'negative']
    ]) {
      await calculate([...regression.slice(0,5),monthly]);
      const net = metrics.nth(3);
      assert.equal(await net.innerText(),expected);
      assert.equal((await net.getAttribute('class')).trim(),('money '+sign).trim());
      assert.equal(await metrics.nth(4).innerText() === 'Не окупается при заданных условиях',sign !== 'positive');
    }
    await calculate(equalTiny);
    assert.equal(await metrics.nth(4).innerText(),'1 мес.');
    assert.equal(await page.getByText('Окупаемость рассчитана по значениям до округления',{exact:true}).isVisible(),true);
    assert.equal(await metrics.nth(8).innerText(),'0 < затраты < 0,01 ₽');
    await calculate([60,1,0,'0.0001','0.003','0.0002']);
    assert.equal(await metrics.nth(2).innerText(),smallGain);
    assert.equal(await metrics.nth(6).innerText(),'0 < эффект < 0,01 ₽');
    assert.equal(await metrics.nth(7).innerText(),'0 < расходы < 0,01 ₽');
    assert.equal(await metrics.last().innerText(),'−0,01 ₽ < эффект < 0');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('.money')].every(el => {
        const range=document.createRange();
        range.selectNodeContents(el);
        const bounds=range.getBoundingClientRect(), panel=el.closest('.panel').getBoundingClientRect();
        return bounds.left >= panel.left && bounds.right <= panel.right;
      })), 'Sub-kopeck interval overflow at 320px');
    await calculate([60,'.8','.1',10,'1.2','6.9']);
    assert.equal(await total(),'0₽');
    await calculate([1,'.1',0,0,0,0]);
    assert.equal(await total(),'0₽');
    await calculate([1,1,0,1,0,0]);
    assert.match(await metrics.nth(4).innerText(),/сразу/);
    for (const [i,v] of [[0,'0'],[0,'1.5'],[0,'1.000000000000000001'],[0,'1000001'],
      [1,''],[2,'abc'],[3,'-1'],[4,'100000001'],[5,'10000001']]) {
      await reset();
      await field(i).fill(v);
      await submit();
      assert.equal(await field(i).getAttribute('aria-invalid'),'true');
      assert(await field(i).evaluate(e => e === document.activeElement));
      assert.equal(await result.isVisible(),false);
    }
    await reset();
    assert.deepEqual(await page.locator('input').evaluateAll(es => es.map(e => +e.value)),demo);
    assert.equal(await page.locator('[aria-invalid]').count(),0);
    assert.equal(await result.isVisible(),false);
    for (const width of [320,375,400,768,1024,1440]) {
      await page.setViewportSize({width,height:900});
      await calculate([1000000,1440,0,100000,100000000,10000000]);
      assert.equal(await total(),'28799780000000₽');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll('.money')].every(e => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return range.getClientRects().length === 1 &&
            range.getBoundingClientRect().right <= e.closest('.panel').getBoundingClientRect().right;
        })), 'Overflow at '+width);
      await reset();
      await submit();
      if (process.argv.includes('--screenshots') && [375,1440].includes(width)) {
        await page.locator('[type=submit]').blur();
        await page.screenshot({path:path.join(root,'assets',width+'.png'),fullPage:true});
      }
    }
    assert.deepEqual(requests,[]);
    assert.deepEqual(errors,[]);
    console.log('PASS — calculations, precision, form, layout and offline checks');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });