import {test,expect} from '../helpers/browser.mjs';

test('editorial home stays readable without a fantasy provider or league traffic',async({page},testInfo)=>{
  const leagueRequests=[];
  page.on('request',r=>{
    if(/brief-sunday-engine|\/api\/live-scores/.test(r.url()))leagueRequests.push(r.url());
  });
  await page.route('**/api/live-scores*',r=>r.abort());
  const response=await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page.locator('main[aria-label="The Brief front page"] .immersiveLead')).toBeVisible();
  await expect(page.locator('[aria-label="Recent stories"] > article')).toHaveCount(3);
  for(const selector of ['#league','#scores','#standings','#transactions','#live-desk','.editionScoreSection','[data-matchup-layout]']){
    await expect(page.locator(selector)).toHaveCount(0);
  }
  expect(leagueRequests).toEqual([]);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://www.ordinarybrief.com/');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content','https://www.ordinarybrief.com/');
  await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content',/Fantasy football/i);
  const mobile=page.viewportSize().width<=760;
  const nav=page.getByRole('navigation',{name:mobile?'App navigation':'Primary navigation',exact:true});
  await expect(nav.getByRole('link',{name:/^fantasy$/i})).toHaveAttribute('href','/fantasy');
  if(mobile) await expect(nav.getByRole('link',{name:'Scores',exact:true})).toHaveCount(0);
  await testInfo.attach('editorial-front',{body:await page.screenshot(),contentType:'image/png'});
  await nav.getByRole('link',{name:/^fantasy$/i}).click();
  await expect(page).toHaveURL(/\/fantasy$/);
  for(const path of ['/loog','/sunday-crew','/doge']) await expect(page.locator('main a[href="'+path+'"]')).toBeVisible();
  await page.locator('main a[href="/loog"]').click();
  await expect(page).toHaveURL(/\/loog$/);
  await expect(page.locator('#league')).toBeVisible();
  await expect(page.locator('#scores')).toBeAttached();
});

test('old links keep LOOG anchors and the installed reader keeps its identity',async({page,request})=>{
  await page.goto('/?app-preview=1&campaign=retained#scores');
  await expect(page).toHaveURL(/\/loog\?app-preview=1&campaign=retained#scores$/);
  await expect(page.locator('#scores')).toBeVisible();
  for(const [old,anchor] of [['/?tab=scores','scores'],['/#week4','scores'],['/#current-scores','scores'],['/#league','league'],['/#transactions','transactions'],['/?app-preview=1#scores-week3','scores-week3']]){
    await page.goto(old);
    await expect.poll(()=>{const url=new URL(page.url());return url.pathname+url.hash;}).toBe('/loog#'+anchor);
    await expect(page.locator('#'+anchor)).toBeVisible();
  }
  await page.goto('/?app-preview=1&tab=culture#culture');
  await expect.poll(()=>{const url=new URL(page.url());return url.pathname+url.hash;}).toBe('/#culture');
  await expect(page.locator('#culture')).toBeVisible();
  const manifest=await (await request.get('/manifest.webmanifest')).json();
  expect([manifest.id,manifest.start_url,manifest.scope]).toEqual(['/','/','/']);
  const sitemap=await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://www.ordinarybrief.com/staff</loc>');
  expect(sitemap).toContain('<loc>https://www.ordinarybrief.com/articles/marnie-sea-lion</loc>');
  for(const league of ['/loog','/fantasy','/matchups','/sunday-crew','/doge'])expect(sitemap).not.toContain('ordinarybrief.com'+league);
});
