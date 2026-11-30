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

// Each legacy bookmark is a separate cold entry, rather than rapidly unloading a
// document while its RSC and media requests are still in flight on WebKit.
for(const [old,anchor] of [
  ['/?app-preview=1&campaign=retained#scores','scores'],
  ['/?tab=scores','scores'],
  ['/#week4','scores'],
  ['/#current-scores','scores'],
  ['/#league','league'],
  ['/#transactions','transactions'],
  ['/?app-preview=1#scores-week3','scores-week3'],
]){
  test(`legacy bookmark ${old} still opens its LOOG section`,async({page})=>{
    await page.goto(old,{waitUntil:'domcontentloaded'});
    await expect.poll(()=>{const url=new URL(page.url());return url.pathname+url.hash;}).toBe('/loog#'+anchor);
    if(old.includes('campaign=')){
      expect(new URL(page.url()).searchParams.get('campaign')).toBe('retained');
      expect(new URL(page.url()).searchParams.get('app-preview')).toBe('1');
    }
    await expect(page.locator('#'+anchor)).toBeVisible();
    if(anchor==='scores-week3'){
      await expect(page.locator('#scores-week3 h2')).toHaveText('Week 3 Final');
      const mobile=page.viewportSize().width<=760;
      if(mobile){
        await expect(page.locator('html')).toHaveAttribute('data-app-tab','home');
        await expect(page.locator('#scores')).toBeHidden();
      }
    }
  });
}

test('editorial anchors and index URLs remain on the public site',async({page,request})=>{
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

test('Fantasy presents real samples, signup and existing league access',async({page,request})=>{
  await page.goto('/fantasy');
  await expect(page.getByRole('heading',{name:'Your league deserves beat reporters.'})).toBeVisible();
  await expect(page.getByText(/THE BRIEF FANTASY.*COMING SOON/)).toBeVisible();
  await expect(page.getByRole('heading',{name:'Find your league'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'A week in your league'})).toBeVisible();
  for(const heading of ['The game came down to 1.19.','A $2 claim, on the record.','Three points were enough.']){
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  }
  await expect(page.getByText('Quentin Johnston',{exact:true})).toBeVisible();
  await expect(page.getByText('4.5-point swing in a 1.19-point game',{exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'Read the matchup',exact:true})).toHaveAttribute('href','/matchups/skatt/shake-baker?week=10');
  await expect(page.getByRole('link',{name:'See the Wire'})).toHaveAttribute('href','/loog#transactions');
  await expect(page.getByRole('link',{name:'See league standings'})).toHaveAttribute('href','/loog#standings');
  for(const name of ['Marnie Kells','Maude Gannon'])await expect(page.getByText(name,{exact:true})).toBeVisible();
  const videos=page.locator('main video[controls][playsinline]');
  await expect(videos).toHaveCount(2);
  await expect(videos.first()).toHaveAttribute('poster','/images/fantasy/marnie-week10-preview-opening.jpg');
  const pieces=await page.getByRole('region',{name:'A week in your league'}).getByRole('article').all();
  const rows=await Promise.all(pieces.map(piece=>piece.boundingBox()));
  expect(rows).toHaveLength(3);
  expect(rows[1].y).toBeGreaterThan(rows[0].y+rows[0].height-1);
  expect(rows[2].y).toBeGreaterThan(rows[1].y+rows[1].height-1);
  for(const video of await videos.all()){
    const src=await video.getAttribute('src'), poster=await video.getAttribute('poster');
    const head=await request.head(src);
    expect(head.ok()).toBe(true);
    expect(head.headers()['content-type']).toMatch(/^video\/mp4/);
    const image=await request.head(poster);
    expect(image.ok()).toBe(true);
    expect(image.headers()['content-type']).toMatch(/^image\/jpeg/);
    const duration=await video.evaluate(el=>new Promise(resolve=>{
      const finish=()=>resolve(Number.isFinite(el.duration)?el.duration:0);
      el.addEventListener('loadedmetadata',finish,{once:true});
      el.addEventListener('error',finish,{once:true});
      el.preload='metadata';el.load();
      setTimeout(finish,8000);
    }));
    expect(duration).toBeGreaterThan(15);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const play=page.getByRole('button',{name:'Play preview with Marnie Kells'});
  await expect(play).toBeVisible();
  await videos.first().evaluate(el=>{el.muted=true;});
  await play.click();
  await expect(play).toHaveCount(0);
  await expect(page.getByRole('link',{name:/Read the written matchup:/})).toBeHidden();
  await expect.poll(()=>videos.first().evaluate(el=>el.currentTime),{timeout:12000}).toBeGreaterThan(.1);
  await videos.first().evaluate(el=>el.pause());
  await expect(page.getByRole('button',{name:'Play recap with Maude Gannon'})).toBeVisible();
  const posts=[];
  await page.route('**/api/fantasy-interest',async route=>{
    const body=route.request().postDataJSON();
    posts.push(body);
    await route.fulfill({json:body.action==='signup'?{token:'a'.repeat(43)}:{saved:false}});
  });
  await page.getByRole('textbox',{name:'Email address'}).fill('commissioner@example.com');
  await page.getByRole('button',{name:'Get early access',exact:true}).click();
  await expect(page.getByText('Do you run a league?',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Yes',exact:true}).click();
  await expect(page.getByRole('status')).toHaveText('No information was saved.');
  expect(posts).toEqual([{action:'signup',email:'commissioner@example.com',website:''},{action:'answer',token:'a'.repeat(43),commissioner:true}]);
});
