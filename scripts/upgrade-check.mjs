import assert from 'node:assert/strict';
import { access, mkdir, readFile } from 'node:fs/promises';
import { chromium, webkit, expect as assertions } from 'playwright/test';

const expect = assertions.configure({ timeout: 30_000 });

const base = process.env.REGION_360_URL ?? 'http://localhost:3000';
const executablePath = process.env.CHROMIUM_PATH ?? await access('/usr/bin/chromium').then(() => '/usr/bin/chromium', () => undefined);
const browserName = process.env.REGION_360_BROWSER === 'webkit' ? 'webkit' : 'chromium';
const browser = browserName === 'webkit'
  ? await webkit.launch()
  : await chromium.launch({ executablePath, args: ['--no-sandbox','--disable-dev-shm-usage'] });
const widths = [320, 360, 375, 390, 393, 414, 430];
const languages = ['en', 'ka', 'az', 'ru'];
const routes = [
  ['/', '01-news'], ['/map', '02-regional-map'], ['/marketplace', '03-marketplace'],
  ['/community', '04-community'], ['/studio', '05-broadcast'], ['/dashboard', '06-newsroom'],
  ['/media-studio', '07-media-studio'], ['/advertising', '08-advertising'], ['/archive', '09-archive'],
  ['/live', '10-live-tv'], ['/search?q=bolnisi', '11-search'], ['/article/khrami-valley', '12-article'],
  ['/missing-demo-page', '13-page-not-found'],
];
const homeTitle = {
  en: 'The region, in focus.', ka: 'რეგიონი ყურადღების ცენტრში.',
  az: 'Region diqqət mərkəzində.', ru: 'Регион в фокусе.',
};
const languageName = {en: 'Language', ka: 'ენა', az: 'Dil', ru: 'Язык'};
const failures = [];
const capture = process.env.REGION_360_CAPTURE !== '0';

async function visit(page, route, language) {
  const response = await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45_000 });
  const expected = route === '/missing-demo-page' ? [404] : [200, 304];
  assert.ok(expected.includes(response?.status()), `${route} returned ${response?.status()}`);
  await expect(page.locator('html')).toHaveAttribute('lang', language);
  await expect(page.locator('h1')).toBeVisible();
  if (route === '/map') await expect(page.locator('.leaflet-tile-loaded').first()).toBeVisible();
  if (route === '/dashboard') await expect(page.locator('.recharts-area-area').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function openContext(width, language) {
  const context = await browser.newContext({ viewport: {width, height: width < 650 ? 844 : 1080}, hasTouch: width < 768, isMobile: width < 768, deviceScaleFactor: 1 });
  await context.addInitScript(value => {
    if (!localStorage.getItem('r360-language')) localStorage.setItem('r360-language', value);
  }, language);
  return context;
}

async function sweep(language) {
  const context = await openContext(390, language);
  const page = await context.newPage();
  page.on('pageerror', error => failures.push(`${language} ${page.url()} — ${error.message}`));
  try {
    for (const [route] of routes) {
      await visit(page, route, language);
      const languageControl = page.getByTestId('language-switcher');
      await expect(languageControl).toHaveValue(language);
      await expect(languageControl).toHaveAccessibleName(languageName[language]);
      if (route === '/') {
        await expect(page.locator('h1')).toHaveText(homeTitle[language]);
        if (language !== 'en') await expect(page.locator('.edition-date')).not.toContainText('Thursday');
      }
      for (const width of widths) {
        await page.setViewportSize({width,height:width < 650 ? 844 : 1080});
        const dimensions = await page.evaluate(() => {
          const over = [...document.querySelectorAll('main *, header *, footer *')].filter(element => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.right > innerWidth + 2 && !element.closest('.table-scroll,.leaflet-container,.recharts-wrapper,.sr-only');
          });
          return {viewport: innerWidth, width: document.documentElement.scrollWidth, labels: over.slice(0,4).map(element => element.className)};
        });
        if (dimensions.viewport !== width || dimensions.width > dimensions.viewport) failures.push(`${width}px ${language} ${route}: ${JSON.stringify(dimensions)}`);
      }
    }
    console.log(`Checked all seven widths · ${language}`);
  } finally { await context.close(); }
}


async function mobileLanguageWorkflow() {
  const context = await openContext(390, 'en');
  const page = await context.newPage();
  const localized = {
    en: ['Marketplace', 'Local marketplace', 'Local business.', 'Broadcast studio', 'Scene rundown', 'DEMO BROADCAST'],
    ka: ['ბიზნესი', 'ადგილობრივი ბიზნესკატალოგი', 'ადგილობრივი ბიზნესი.', 'ტელესტუდია', 'სცენების განრიგი', 'საცდელი ეთერი'],
    az: ['Biznes kataloqu', 'Yerli biznes kataloqu', 'Yerli biznes.', 'Yayım studiyası', 'Səhnə planı', 'DEMO YAYIM'],
    ru: ['Бизнес-каталог', 'Каталог местного бизнеса', 'Местный бизнес.', 'Телестудия', 'План сцен', 'ДЕМОЭФИР'],
  };
  const menuButton = page.locator('.site-header .mobile-menu');
  const primaryNav = page.locator('#site-navigation');
  const languageSwitcher = page.getByTestId('language-switcher');
  async function fit() {
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({
      viewport: innerWidth, page: document.documentElement.scrollWidth,
      header: document.querySelector('.header-inner').getBoundingClientRect().right,
      menu: document.querySelector('.mobile-menu').getBoundingClientRect().right,
    }));
    assert.ok(dimensions.page <= dimensions.viewport && dimensions.header <= dimensions.viewport && dimensions.menu <= dimensions.viewport, JSON.stringify(dimensions));
  }
  try {
    await visit(page, '/', 'en');
    for (const language of languages) {
      await languageSwitcher.selectOption(language);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      const [marketLink, marketTitle, banner, studioTitle, rundown, broadcast] = localized[language];
      for (const width of widths) {
        await page.setViewportSize({ width, height:844 });
        await fit();
        const menuBox = await menuButton.boundingBox();
        const servicesBox = await page.locator('.header-services').boundingBox();
        assert.ok(menuBox && servicesBox && menuBox.y + menuBox.height <= servicesBox.y, 'Language and live controls belong on the second row');
        await menuButton.click();
        await expect(menuButton).toHaveAttribute('aria-expanded','true');
        await expect(primaryNav.getByRole('link',{name:marketLink,exact:true})).toBeVisible();
        await fit();
        await page.keyboard.press('Escape');
        await expect(menuButton).toHaveAttribute('aria-expanded','false');
      }
      await menuButton.click();
      await primaryNav.getByRole('link',{name:marketLink,exact:true}).click();
      await expect(page.locator('h1')).toHaveText(marketTitle);
      await expect(page.locator('.market-banner-copy h2')).toContainText(banner);
      await expect(menuButton).toHaveAttribute('aria-expanded','false');
      await fit();
      await visit(page, '/studio', language);
      await expect(page.locator('h1')).toHaveText(studioTitle);
      await expect(page.locator('.studio-control-head h2')).toHaveText(rundown);
      await expect(page.locator('.broadcast-stage')).toHaveAttribute('lang',language);
      await expect(page.locator('.on-air')).toContainText(broadcast);
      await fit();
      const graphics = page.locator('.studio-settings select').first();
      const other = language === 'ka' ? 'en' : 'ka';
      await graphics.selectOption(other);
      await expect(page.locator('.on-air')).toContainText(localized[other][5]);
      await expect(page.locator('.studio-title h1')).toHaveText(studioTitle);
      await graphics.selectOption('site');
      await expect(page.locator('.on-air')).toContainText(broadcast);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang',language);
      await expect(page.locator('.on-air')).toContainText(broadcast);
      await visit(page, '/', language);
    }
    await page.evaluate(() => window.scrollTo({top:350,behavior:'instant'}));
    await expect.poll(async () => Math.abs((await page.locator('.site-header').boundingBox())?.y ?? 100)).toBeLessThan(2);
    console.log('Passed sticky navigation and second-row controls.');
    console.log('Passed mobile menu containment, translated marketplace and studio, graphics language override and language persistence.');
  } finally { await context.close(); }
}

async function capturePages(width, language, name) {
  const context = await openContext(width, language);
  const page = await context.newPage();
  const directory = `presentation/redesign/${name}`;
  try {
    await mkdir(directory, {recursive:true});
    for (const [route, filename] of routes) {
      await visit(page, route, language);
      await page.locator('.story-picture img, .lead-photo img, .market-banner-photo img, .article-photo, .business-image img').evaluateAll(images => Promise.all(images.map(image => image.decode().catch(() => undefined))));
      await page.screenshot({path:`${directory}/${filename}.png`,animations:'disabled'});
    }
    await visit(page, '/media-studio', language);
    await page.locator('.media-tabs button').last().click();
    await page.locator('.media-fields button[aria-pressed]').first().click();
    await expect(page.locator('.edit-player.portrait')).toBeVisible();
    await page.evaluate(mobile => {
      if (mobile) document.querySelector('.media-edit').scrollIntoView({block:'start',behavior:'instant'});
      else window.scrollTo({top:0,behavior:'instant'});
    }, width < 650);
    await page.screenshot({path:`${directory}/14-vertical-preview.png`,animations:'disabled'});
    console.log(`Captured ${name} pages.`);
  } finally { await context.close(); }
}

async function mediaWorkflow() {
  const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true});
  const page = await context.newPage();
  try {
    await visit(page, '/media-studio', 'en');
    await page.getByRole('button',{name:'Play',exact:true}).tap();
    await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Pause',exact:true}).tap();
    await page.getByRole('button',{name:'Cue 2',exact:true}).tap();
    await page.getByRole('button',{name:'Translation',exact:true}).tap();
    await page.getByLabel('Subtitle language',{exact:true}).selectOption('az');
    await page.getByLabel('Source transcript',{exact:true}).fill('Sample source transcript');
    await page.getByLabel('Translation',{exact:true}).fill('Nümunə altyazı');
    await expect(page.locator('.subtitle-overlay')).toHaveText('Nümunə altyazı');
    for (const [name, extension, timing] of [['Export SRT','srt','00:00:03,400'], ['Export VTT','vtt','00:00:03.400']]) {
      const download = page.waitForEvent('download');
      await page.getByRole('button',{name,exact:true}).tap();
      const file = await download;
      assert.equal(file.suggestedFilename(), `khrami-valley.az.${extension}`);
      const payload = await readFile(await file.path(),'utf8');
      assert.ok(payload.includes(timing) && payload.includes('Nümunə altyazı'));
    }
    await page.getByRole('button',{name:'Short-form',exact:true}).tap();
    await page.getByRole('button',{name:/Vertical preview/}).tap();
    await page.getByRole('spinbutton',{name:/In point/}).fill('1');
    await page.getByRole('spinbutton',{name:/Out point/}).fill('8');
    const size = await page.locator('.edit-player').boundingBox();
    assert.ok(Math.abs(size.width / size.height - 9/16) < .02);
    await page.getByRole('button',{name:'Submit for review',exact:true}).tap();
    await page.getByRole('button',{name:'Approve',exact:true}).tap();
    await page.getByRole('button',{name:'Publish',exact:true}).tap();
    await page.getByRole('link',{name:'View published video',exact:true}).tap();
    await expect(page).toHaveURL(/\/archive\?video=khrami-valley$/);
    await expect(page.locator('video track[srclang=az]')).toHaveCount(1);
    await visit(page, '/media-studio', 'en');
    await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('ka');
    await expect(page.locator('h1')).toHaveText('მედიასტუდია');
    await page.getByRole('textbox',{name:'ვიდეოარქივის ძებნა'}).fill('დმანისი');
    await expect(page.locator('.media-asset')).toHaveCount(1);
    await page.locator('.media-asset').tap();
    await expect(page.locator('.edit-player video')).toHaveAttribute('src','/media/dmanisi-heritage.mp4');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang','ka');
    await visit(page, '/', 'ka');
    await page.getByRole('navigation',{name:'მობილური მენიუ'}).getByRole('link',{name:'რუკა',exact:true}).tap();
    await expect(page.locator('h1')).toHaveText('რეგიონული ამბების რუკა');
    await page.getByRole('button',{name:'გადიდება',exact:true}).tap();
    await page.getByRole('combobox',{name:'მუნიციპალიტეტი',exact:true}).selectOption('Marneuli');
    await expect(page.locator('.custom-pin')).toHaveCount(1);
    console.log('Passed Media Studio exports, editing and publishing, localized navigation, and touch controls.');
  } finally { await context.close(); }
}

try {
  if (process.env.REGION_360_SWEEP === 'audit-capture') {
    const context = await openContext(390, 'ka');
    try {
      const page = await context.newPage();
      const directory = 'presentation/production-audit/after';
      await mkdir(directory, { recursive:true });
      for (const [route, name] of [['/','news'], ['/community','community'], ['/map','map']]) {
        await visit(page, route, 'ka');
        if (route === '/map') await page.waitForLoadState('networkidle');
        await page.screenshot({path:`${directory}/${name}.png`,animations:'disabled'});
      }
    } finally { await context.close(); }
  } else if (process.env.REGION_360_SWEEP === 'capture') {
    await Promise.all([capturePages(1920,'en','desktop'),capturePages(390,'ka','mobile')]);
  } else {
    if (process.env.REGION_360_SWEEP !== 'only') {
      await mobileLanguageWorkflow();
      await mediaWorkflow();
    }
    if (process.env.REGION_360_SWEEP !== '0') {
      await Promise.all(languages.map(sweep));
      if (capture) await Promise.all([capturePages(1920,'en','desktop'),capturePages(390,'ka','mobile')]);
      assert.deepEqual(failures, []);
      console.log(`${browserName}: passed ${widths.length * languages.length * routes.length} responsive route checks.`);
    }
  }
} finally { await browser.close(); }
