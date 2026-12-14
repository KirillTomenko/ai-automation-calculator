// Run with Node.js, Playwright and Google Chrome. Add --screenshots for PNGs.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const widths = [320, 375, 400, 768, 1024, 1440];
const demo = [500, 10, 2, 600, 40000, 2000, 0];
const scenarioThree = [600, 12, 2, 600, 60000, 25000, 30000];
const noPayback = 'Не окупается при заданных условиях';
const smallGain = '0 < эффект < 0,01 ₽/мес.';
const smallLoss = '−0,01 ₽/мес. < эффект < 0';
const compact = text => text.replace(/\s/g, '');

// Independently worked examples in display order. Monthly H, %, L, S, G, C,
// D, E and payback, then annual H, L, S, G, C, I and Y.
const scenarios = [
  [demo,
    ['66,7ч/мес.', '80%', '40000₽/мес.', '0₽/мес.', '40000₽/мес.', '2000₽/мес.',
      '-2000₽/мес.', '38000₽/мес.', '1,05мес.', '800ч', '480000₽', '0₽',
      '480000₽', '24000₽', '40000₽', '416000₽']],
  [[...demo.slice(0, 6), 10000],
    ['66,7ч/мес.', '80%', '40000₽/мес.', '10000₽/мес.', '50000₽/мес.', '2000₽/мес.',
      '8000₽/мес.', '48000₽/мес.', '0,83мес.', '800ч', '480000₽', '120000₽',
      '600000₽', '24000₽', '40000₽', '536000₽']],
  [scenarioThree,
    ['100ч/мес.', '83,3%', '60000₽/мес.', '30000₽/мес.', '90000₽/мес.', '25000₽/мес.',
      '5000₽/мес.', '65000₽/мес.', '0,92мес.', '1200ч', '720000₽', '360000₽',
      '1080000₽', '300000₽', '60000₽', '720000₽']],
  [[600, 12, 12, 600, 60000, 25000, 30000],
    ['0ч/мес.', '0%', '0₽/мес.', '30000₽/мес.', '30000₽/мес.', '25000₽/мес.',
      '5000₽/мес.', '5000₽/мес.', '12мес.', '0ч', '0₽', '360000₽',
      '360000₽', '300000₽', '60000₽', '0₽']],
  [[600, 12, 12, 600, 60000, 25000, 25000],
    ['0ч/мес.', '0%', '0₽/мес.', '25000₽/мес.', '25000₽/мес.', '25000₽/мес.',
      '0₽/мес.', '0₽/мес.', noPayback, '0ч', '0₽', '300000₽',
      '300000₽', '300000₽', '60000₽', '-60000₽']],
  [[600, 12, 12, 600, 60000, 25000, 20000],
    ['0ч/мес.', '0%', '0₽/мес.', '20000₽/мес.', '20000₽/мес.', '25000₽/мес.',
      '-5000₽/мес.', '-5000₽/мес.', noPayback, '0ч', '0₽', '240000₽',
      '240000₽', '300000₽', '60000₽', '-120000₽']],
  [[500, 10, 12, 600, 40000, 2000, 20000],
    ['-16,7ч/мес.', '-20%', '-10000₽/мес.', '20000₽/мес.', '10000₽/мес.', '2000₽/мес.',
      '18000₽/мес.', '8000₽/мес.', '5мес.', '200ч', '-120000₽', '240000₽',
      '120000₽', '24000₽', '40000₽', '56000₽']],
];

async function checkWidth(page, width, screenshots) {
  const field = i => page.locator('#f' + i);
  const result = page.locator('#results');
  const metrics = result.locator('.metric b');
  const submitButton = page.locator('[type=submit]');
  const reset = () => page.locator('[type=reset]').click();
  const warning = page.getByText('Трудозатраты увеличиваются после автоматизации.', {exact: true});
  const notes = result.locator(':scope > .note');
  const regression = [60, '0,8', '0,1', 10, 40000];
  const total = async () => compact(await metrics.last().innerText());

  async function checkLayout() {
    assert(await page.evaluate(() => (
      document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('#results .metric span, #results .metric b')].every(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const rects = [...range.getClientRects()];
        const panel = element.closest('.panel').getBoundingClientRect();
        return (!element.classList.contains('money') || rects.length === 1) &&
          rects.every(rect => rect.left >= panel.left && rect.right <= panel.right);
      })
    )), 'Result text overflows or a currency amount splits at ' + width + ' px');
  }

  async function calculate(values) {
    for (const [i, value] of values.entries()) await field(i).fill(String(value));
    await submitButton.click();
    assert(await result.isVisible());
    await checkLayout();
  }

  async function checkMetrics(expected) {
    assert.deepEqual((await metrics.allInnerTexts()).map(compact), expected.map(compact));
  }

  async function checkMonthlyEffect(expected, sign, payback, index = 7) {
    const metric = metrics.nth(index);
    assert.equal(await metric.innerText(), expected);
    assert.equal((await metric.getAttribute('class')).trim(), ('money ' + sign).trim());
    if (payback) assert.equal(compact(await metrics.nth(8).innerText()), compact(payback));
  }

  await page.setViewportSize({width, height: 900});
  const file = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
  await page.goto(file);
  assert.equal(await result.isVisible(), false);
  await checkLayout();
  assert.equal(await field(6).inputValue(), '0');
  assert.equal(await field(6).getAttribute('inputmode'), 'decimal');
  assert.match(await field(6).getAttribute('aria-describedby'), /\bh6\b/);
  assert.equal(await page.locator('legend').last().innerText(), 'Финансовые параметры');
  for (const selector of ['#f0', '#f1', '#f2', '#f3', '#f4', '#f5', '#f6', '[type=submit]', '[type=reset]']) {
    await page.keyboard.press('Tab');
    assert(await page.locator(selector).evaluate(element => element === document.activeElement));
  }
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await checkMetrics(scenarios[0][1]);
  await field(2).fill('12');
  assert.equal(await result.isVisible(), false);
  await submitButton.click();
  assert.equal(await total(), '-184000₽');
  assert.equal(await metrics.nth(9).innerText(), '200 ч');
  assert(await warning.isVisible());
  await calculate([600, 12, 2, 600, 40000, 2000, 0]);
  await checkMetrics(['100ч/мес.', '83,3%', '60000₽/мес.', '0₽/мес.', '60000₽/мес.',
    '2000₽/мес.', '-2000₽/мес.', '58000₽/мес.', '0,69мес.', '1200ч', '720000₽',
    '0₽', '720000₽', '24000₽', '40000₽', '656000₽']);

  for (const [i, [values, expected]] of scenarios.entries()) {
    await calculate(values);
    await checkMetrics(expected);
    assert.equal(await warning.isVisible(), i === 6);
    if (i === 2) {
      assert.deepEqual(await result.locator('.caption b').allInnerTexts(), ['120 ч', '20 ч']);
      assert.equal(await result.locator('.bar').count(), 2);
      assert.match(await notes.innerText(), /до округления.*стоимость времени.*денежными потоками/);
      if (screenshots && [375, 1440].includes(width)) {
        await submitButton.blur();
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({path: path.join(__dirname, '..', 'assets', width + '.png'), fullPage: true});
      }
    }
  }

  // S = 0. The value of time is exactly ₽7 and monthly cost varies around it.
  for (const [cost, expected, sign, payback] of [
    ['7', '0 ₽/мес.', '', noPayback],
    ['6.995', smallGain, 'positive', '8000000 мес.'],
    ['7.005', smallLoss, 'negative', noPayback],
    ['6.991', smallGain, 'positive', '4444444,44 мес.'],
    ['7.009', smallLoss, 'negative', noPayback],
    ['6.99', '0,01 ₽/мес.', 'positive', '4000000 мес.'],
    ['7.01', '-0,01 ₽/мес.', 'negative', noPayback],
    ['6.999999999999999999', smallGain, 'positive', '40000000000000000000000 мес.'],
    ['7.000000000000000001', smallLoss, 'negative', noPayback],
  ]) {
    await calculate([...regression, cost, 0]);
    await checkMonthlyEffect(expected, sign, payback);
    if (!sign) assert.equal(await total(), '-40000₽');
  }
  const tiny = '0.000000000000000001';
  await calculate([60, '.8', '.1', 10, tiny, '6.999999999999999999', 0]);
  assert.equal(await metrics.nth(8).innerText(), '1 мес.');
  assert.equal(await metrics.nth(14).innerText(), '0 < затраты < 0,01 ₽');
  await calculate([60, 1, 0, '0.0001', '0.003', '0.0002', 0]);
  assert.equal(await metrics.nth(4).innerText(), smallGain);
  assert.equal(await metrics.nth(12).innerText(), '0 < эффект < 0,01 ₽');
  assert.equal(await metrics.nth(13).innerText(), '0 < расходы < 0,01 ₽');
  assert.equal(await metrics.last().innerText(), '−0,01 ₽ < эффект < 0');
  await calculate([60, '.8', '.1', 10, '1.2', '6.9', 0]);
  assert.equal(await total(), '0₽');
  await calculate([1, '.1', 0, 0, 0, 0, 0]);
  assert.equal(await total(), '0₽');
  await calculate([1, 1, 0, 1, 0, 0, 0]);
  assert.equal(await metrics.nth(8).innerText(), 'Окупаемость сразу');
  await calculate([1000000, 1440, 0, 100000, 100000000, 10000000, 0]);
  assert.equal(await total(), '28799780000000₽');

  // Show that individual values are never rounded before being combined.
  // ₽0.005 (L) + ₽0.005 (S) − ₽0.009 (C) = ₽0.001 (E).
  for (const savings of ['0.005', '0,005']) {
    await calculate([60, '.8', '.3', '.01', '.001', '.009', savings]);
    await checkMetrics(['0,5ч/мес.', '62,5%', '0 < оценка < 0,01 ₽/мес.', '0 < экономия < 0,01 ₽/мес.',
      '0,01₽/мес.', '0 < расходы < 0,01 ₽/мес.', smallLoss, smallGain, '1мес.',
      '6ч', '0,06₽', '0,06₽', '0,12₽', '0,11₽', '0 < затраты < 0,01 ₽', '0,01₽']);
    await checkMonthlyEffect(smallLoss, 'negative', null, 6);
    await checkMonthlyEffect(smallGain, 'positive', '1 мес.');
  }
  // L = 1/600, S = 1/100 and C = 11/1000; E = 1/1500 exactly.
  await calculate([1, '.2', '.1', 1, '.002', '.011', '.01']);
  await checkMonthlyEffect(smallGain, 'positive', '3 мес.');
  assert.equal(await metrics.last().innerText(), '0 < эффект < 0,01 ₽');
  await calculate([3, '.7', '.2', '1.2', 1, '.2', '.17']);
  await checkMonthlyEffect('0 ₽/мес.', '', noPayback);
  assert.equal(await total(), '-1₽');

  // L = ₽7. Fractions in S affect E at the 18th decimal place.
  await calculate([...regression.slice(0, 4), tiny, 7, tiny]);
  await checkMonthlyEffect(smallGain, 'positive', '1 мес.');
  await calculate([...regression, 8, '0.999999999999999999']);
  await checkMonthlyEffect(smallLoss, 'negative', noPayback);
  await calculate([600, 12, 12, 600, 0, 0, tiny]);
  await checkMonthlyEffect(smallGain, 'positive', 'Окупаемость сразу');
  for (const [digits, payback] of [
    [308, '1' + '0'.repeat(308) + ' мес.'],
    [309, 'Срок превышает диапазон отображения'],
  ]) {
    await calculate([600, 12, 12, 600, 1, 0, '0.' + '0'.repeat(digits - 1) + '1']);
    await checkMonthlyEffect(smallGain, 'positive', payback);
  }

  await calculate([1000000, 1440, 1440, 100000, 100000000, 10000000, 100000000]);
  assert.equal(await total(), '980000000₽');
  await calculate([1000000, 1440, 0, 100000, 100000000, 10000000, 100000000]);
  assert.equal(compact(await metrics.nth(4).innerText()), '2400100000000₽/мес.');
  assert.equal(await total(), '28800980000000₽');
  await calculate([1000000, '.1', 1440, 100000, 100000000, 10000000, 0]);
  assert.equal(await total(), '-28798220000000₽');

  await field(6).fill('30');
  assert.equal(await result.isVisible(), false);
  assert.equal(await metrics.count(), 0);
  await reset();
  for (const [i, value] of [
    [0, '0'], [0, '1.5'], [0, '1.000000000000000001'], [0, '1000001'], [1, ''],
    [2, 'abc'], [3, '-1'], [4, '100000001'], [5, '10000001'],
    [6, ''], [6, '-1'], [6, '100000001'], [6, '100000000.000000000000000001'],
    [6, '1,2,3'], [6, '1e3'],
  ]) {
    await field(i).fill(value);
    await submitButton.click();
    assert.equal(await field(i).getAttribute('aria-invalid'), 'true');
    assert(await field(i).evaluate(element => element === document.activeElement));
    assert(await page.locator('#e' + i).isVisible());
    assert.equal(await result.isVisible(), false);
    await checkLayout();
    await reset();
  }
  await field(6).fill('-12');
  await submitButton.click();
  await field(6).fill('1200');
  assert.equal(await field(6).getAttribute('aria-invalid'), null);
  await submitButton.click();
  assert(await result.isVisible());
  await reset();
  assert.deepEqual(await page.locator('input').evaluateAll(inputs => inputs.map(input => input.value)), demo.map(String));
  assert.equal(await page.locator('[aria-invalid]').count(), 0);
  assert.equal(await result.isVisible(), false);
  await submitButton.click();
  await checkMetrics(scenarios[0][1]);
  await checkLayout();
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
  console.log('PASS ' + width + ' px — 7 scenarios, precision, validation, keyboard, reset and layout');
}

async function run() {
  const browser = await chromium.launch({channel: 'chrome'});
  try {
    const context = await browser.newContext({offline: true});
    const requests = [];
    const errors = [];
    context.on('request', request => {
      if (/^https?:/i.test(request.url())) requests.push(request.url());
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const width of widths) {
      try {
        await checkWidth(page, width, process.argv.includes('--screenshots'));
      } catch (error) {
        throw new Error('Failure at ' + width + ' px', {cause: error});
      }
    }
    assert.deepEqual(requests, []);
    assert.deepEqual(errors, []);
    assert.deepEqual(await context.cookies(), []);
    console.log('PASS Chrome ' + browser.version() + ' — local file, Offline, 0 HTTP(S) requests, 0 JS or console errors');
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
