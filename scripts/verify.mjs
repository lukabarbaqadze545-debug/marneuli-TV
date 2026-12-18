import assert from 'node:assert/strict';
import { mkdir, access } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.REGION_360_URL ?? 'http://localhost:3000';
const executablePath = process.env.CHROMIUM_PATH ?? await access('/usr/bin/chromium').then(()=>'/usr/bin/chromium',()=>undefined);
const browser = await chromium.launch({ executablePath, args:['--no-sandbox','--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport:{ width:1920,height:1080 },deviceScaleFactor:1 });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

async function go(path, heading) {
  await page.goto(base+path,{waitUntil:'networkidle'});
  await page.getByRole('heading',{name:heading,exact:true}).waitFor();
}
const button = name => page.getByRole('button',{name,exact:true});
const select = (label,value) => (label === 'Language' ? page.getByTestId('language-switcher') : page.getByLabel(label,{exact:true})).selectOption(value);
async function visible(locator) { await locator.waitFor({state:'visible'}); }
async function clickText(text) { await page.getByText(text,{exact:true}).click(); }

try {
  await go('/', 'The region, in focus.');
  await select('Language','ka'); await visible(page.getByRole('heading',{name:'რეგიონი ყურადღების ცენტრში.'}));
  await select('Language','az'); await visible(page.getByRole('heading',{name:'Region diqqət mərkəzində.'}));
  await select('Language','ru'); await visible(page.getByRole('heading',{name:'Регион в фокусе.'}));
  await select('Language','en');
  await button('Culture').click();
  assert.equal(await page.locator('.story-card').count(),2);
  await button('Search').click();
  await page.locator('#site-query').fill('Imiri'); await page.getByRole('dialog').getByRole('button',{name:'Search',exact:true}).click();
  await visible(page.getByRole('heading',{name:'Tracking a bridge upgrade in Imiri'}));
  await page.waitForFunction(()=>document.querySelectorAll('.story-card').length===1);
  assert.equal(await page.locator('.story-card').count(),1);
  await page.locator('.story-card').click();
  await visible(page.getByRole('link',{name:'View on regional map'}));

  await go('/map','Regional news map');
  await page.locator('.leaflet-tile-loaded').first().waitFor();
  assert.equal(await page.locator('.custom-pin').count(),7);
  await page.locator('.custom-pin[title="A weekend guide to Tsalka"]').click();
  await visible(page.getByText('Illustrative event schedule'));
  await select('Municipality','Marneuli'); await select('Village or locality','Imiri');
  await visible(page.getByText('Sample project timeline'));
  await button('Project routes').click();
  assert.equal(await button('Project routes').getAttribute('aria-pressed'),'false');
  await button('Zoom in').click(); await button('Reset map view').click();

  await go('/marketplace','Local marketplace');
  await button('Agriculture').click();
  assert.equal(await page.locator('.business-card').count(),1);
  await page.locator('.business-card').first().click();
  await visible(page.getByRole('dialog').getByText('Seasonal vegetable boxes'));
  await button('Close').click();
  await button('Advertising inquiry').click();
  await page.getByRole('dialog').getByLabel('Package',{exact:true}).selectOption('Broadcast + Digital');
  await button('Save demo inquiry').click();
  await visible(page.getByRole('status').getByText('Demo inquiry saved'));

  await go('/community','Community & events');
  await button('Jobs').click(); await visible(page.getByText('Video production assistant'));
  assert.equal(await page.locator('.agenda-item').count(),1);
  await button('Next month').click(); await visible(page.getByText('No listings for this selection.'));
  await button('Reset calendar').click(); await button('All activity').click();
  await button('June 2026 day 20, has activity').click(); assert.equal(await page.locator('.agenda-item').count(),1);
  await page.locator('.agenda-item').click(); await visible(page.getByRole('dialog').getByText('Central market area',{exact:false})); await button('Close').click();
  await button('Submit an event').click();
  await page.getByLabel('Event topic',{exact:true}).selectOption('Youth film screening');
  await button('Submit for review').click();
  await visible(page.getByRole('status').getByText('Sent to the demo moderation queue'));

  await go('/studio','Broadcast studio');
  await select('Graphics language','ka'); await visible(page.getByText('ქვემო ქართლი ყურადღების ცენტრში.',{exact:false}).or(page.getByText('ქვემო ქართლი ყურადღების ცენტრში',{exact:true})).first());
  await page.getByRole('button',{name:'Coverage map',exact:false}).click(); await visible(page.locator('.studio-geo .leaflet-tile-loaded').first());
  await page.getByRole('button',{name:'Project timeline',exact:false}).click(); await select('Demo project','gardabani-irrigation');
  await page.getByRole('button',{name:'Economic indicators',exact:false}).click(); await visible(page.locator('.studio-chart .recharts-surface').first());
  await button('Lower third').click(); assert.equal(await page.locator('.lower-third').count(),0);
  await button('Present fullscreen').click();
  await visible(button('Exit fullscreen'));
  const stage = await page.locator('.broadcast-content').boundingBox();
  assert.ok(Math.abs(stage.width/stage.height-16/9)<.02);
  await button('Exit fullscreen').click();

  await go('/dashboard','Editorial dashboard');
  await button('Advertising').click();
  const inquiry = page.getByRole('row',{name:/Demo advertiser.*Broadcast \+ Digital.*Bolnisi.*Inquiry/}).first();
  await inquiry.getByRole('button',{name:'Manage Demo advertiser'}).click();
  await page.getByLabel('Campaign status').selectOption('Active'); await button('Save campaign').click();
  await visible(page.getByRole('status').getByText('Demo campaign saved.'));
  await page.getByRole('button',{name:/^Moderation/}).click();
  await page.getByRole('row',{name:/Youth film screening/}).getByRole('button',{name:'Approve'}).click();
  await go('/community','Community & events'); await visible(page.getByText('Youth film screening'));

  await go('/dashboard','Editorial dashboard');
  await button('New article').click(); await button('English').click();
  await page.getByLabel('Article title').fill('Demo newsroom workflow');
  await page.getByLabel('Article body').fill('A sample article created during the browser test.');
  await select('Editorial status','In review'); await button('Save article').click();
  await button('Articles').click();
  await button('Edit Demo newsroom workflow').click(); await select('Editorial status','Approved'); await button('Save article').click();
  await button('Edit Demo newsroom workflow').click(); await select('Editorial status','Scheduled');
  await page.getByLabel('Publish at').fill('2099-06-30T14:00'); await button('Save article').click();
  await button('Publishing').click(); await visible(page.getByText('2099-06-30 14:00'));
  await button('Edit Demo newsroom workflow').click(); await select('Editorial status','Published'); await button('Save article').click();
  await go('/search','Search regional news'); await page.getByLabel('Search stories').fill('Demo newsroom workflow');
  await visible(page.getByRole('heading',{name:'Demo newsroom workflow'}));
  await page.locator('.story-card').click(); await visible(page.getByRole('heading',{name:'Demo newsroom workflow',exact:true}));

  await go('/archive','Video archive');
  await page.locator('video').evaluate(async v=>{v.muted=true;await v.play();});
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.2);
  await clickText('A closer look at Dmanisi’s heritage');
  await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
  await go('/live','Watch Region News');
  assert.equal(await page.locator('video').getAttribute('loop'),'');
  assert.deepEqual(errors,[]);
  console.log('Passed desktop checks for multilingual news, search, map, commerce, calendar, broadcast, editorial moderation, scheduling and video.');

  if (process.env.REGION_360_CAPTURE !== '0') {
    await mkdir('presentation',{recursive:true});
    const clean = await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});
    const capture = await clean.newPage();
    const screens = [
      ['/','01-regional-news-homepage'], ['/map','02-interactive-regional-map'], ['/marketplace','03-local-business-marketplace'],
      ['/community','04-community-and-events'], ['/studio','05-television-broadcast-mode'], ['/dashboard','06-editorial-and-advertising-dashboard'],
    ];
    for(const [route,file] of screens) {
      await capture.goto(base+route,{waitUntil:'networkidle'});
      await capture.evaluate(()=>document.fonts.ready);
      if(route==='/map') await capture.locator('.leaflet-tile-loaded').first().waitFor();
      if(route==='/dashboard') await capture.locator('.audience-chart .recharts-area-area').first().waitFor();
      if(route==='/studio') {
        await capture.getByRole('button',{name:'Present fullscreen',exact:true}).click();
        await capture.getByRole('button',{name:'Exit fullscreen',exact:true}).waitFor();
        await capture.mouse.move(960,540);
      }
      const missing = await capture.locator('img:not(.leaflet-tile)').evaluateAll(imgs=>imgs.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src));
      assert.deepEqual(missing,[]);
      await capture.screenshot({path:`presentation/${file}.png`,animations:'disabled'});
    }
    await clean.close();
    console.log('Captured six screenshots at 1920×1080.');
  }

  const mobile = await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,hasTouch:true});
  for(const route of ['/','/map','/marketplace','/community','/studio','/dashboard']) {
    await mobile.goto(base+route,{waitUntil:'networkidle'});
    const widths = await mobile.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
    assert.ok(widths[0]<=widths[1]+1,`Horizontal overflow at ${route}: ${widths}`);
  }
  await mobile.goto(base);
  await mobile.getByRole('button',{name:'Toggle navigation'}).click();
  await mobile.getByRole('link',{name:'Regional Map',exact:true}).click();
  await mobile.getByRole('heading',{name:'Regional news map'}).waitFor();
  console.log('Passed 390px viewport checks and mobile navigation.');
} finally { await browser.close(); }
