import {test,expect} from '../helpers/browser.mjs';

test('editorial home stays readable without a fantasy provider or league traffic',async({page},testInfo)=>{
  const leagueRequests=[];
  page.on('request',r=>{
    if(/brief-sunday-engine|\/api\/live-scores/.test(r.url()))leagueRequests.push(r.url());
  });
  await page.route('**/api/live-scores*',r=>r.abort());
  const response=await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page.locator('.utilityMain')).toContainText('WRITTEN, MORE OR LESS, BY ROBOTS');
  await expect(page.locator('.mast h1')).toHaveText('The Brief.');
  const period=page.locator('.mast h1 .mastheadPeriod');
  await expect(period).toHaveText('.');
  await expect(period).toHaveCSS('color',await page.locator('.utilityMain').evaluate(el=>getComputedStyle(el).color));
  await expect(page.locator('.mast .dek')).toHaveText('Sport, with a particular attention to the ostensibly incidental.');
  await expect(page.locator('footer b')).toHaveText('The Brief of Ordinary Gentleman');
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
  await expect(page.getByRole('heading',{name:'Your league has lore. Give it a newsroom.'})).toBeVisible();
  const coverage=page.getByRole('region',{name:'Your league has lore. Give it a newsroom.'});
  await expect(coverage.getByText('Previews and recaps for the people who still remember who vetoed the trade.',{exact:true})).toBeVisible();
  await expect(coverage.getByText(/League of Ordinary Gentlemen|\bLOOG\b/i)).toHaveCount(0);
  const intro=coverage.locator('[data-coverage-intro]');
  await expect(intro).toHaveCSS('border-bottom-width','1px');
  const [introBox,firstStory]=await Promise.all([intro.boundingBox(),coverage.getByRole('article').first().boundingBox()]);
  expect(firstStory.y-(introBox.y+introBox.height)).toBeLessThanOrEqual(8);
  for(const title of ['Please appreciate the ordinary seven','Two-thirds of a point. Two wins.','Route 22 Has Now Reached the Trade-Proposal Stage of a Hostage Negotiation']){
    await expect(coverage.getByText(title,{exact:true})).toBeVisible();
  }
  for(const excerpt of [/excellent taste in running backs/,/The season's scoring difference is 0.67/,/The phones are the organization/]){
    const quote=coverage.locator('blockquote').filter({hasText:excerpt});
    await expect(quote).toBeVisible();
    expect(await quote.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  }
  await expect(coverage.getByText(/waiver wire|waiver receipt/i)).toHaveCount(0);
  const more=coverage.getByText('Read the full Autopsy excerpt',{exact:true});
  const conclusion=coverage.getByText(/It is simply not ranking the same thing/);
  await expect(conclusion).toBeHidden();
  await more.click();
  await expect(conclusion).toBeVisible();
  await more.click();
  await expect(coverage.getByRole('link',{name:'Read the matchup recap',exact:true})).toHaveAttribute('href','/matchups/skatt/shake-baker?week=10');
  await expect(coverage.getByRole('link',{name:'Read the Route 22 story',exact:true})).toHaveAttribute('href','/articles/route-22-phones');
  const newsroom=page.getByRole('region',{name:'Meet the beat reporters'});
  for(const [name,slug] of [['Marnie Kells','marnie-kells'],['Maude Gannon','maude-gannon'],['Dashiell Pike','dashiell-pike'],['Hollis Crane','hollis-crane'],['Conrad Sorrell','conrad-sorrell'],['Sabine March','sabine-march']]){
    const byline=newsroom.getByRole('link',{name:new RegExp(name)});
    await expect(byline).toBeVisible();
    await expect(byline).toHaveAttribute('href','/staff#'+slug);
    const portrait=await request.head(await byline.locator('img').getAttribute('src'));
    expect(portrait.ok()).toBe(true);
    expect(portrait.headers()['content-type']).toMatch(/^image\/webp/);
  }
  const videos=page.locator('main video[playsinline]');
  const score=page.getByRole('link',{name:/Read the written matchup:/});
  await expect(videos).toHaveCount(2);
  await expect(page.locator('main video[controls]')).toHaveCount(0);
  await expect(score).toBeVisible();
  const [firstPoster,secondPoster,scoreBox]=await Promise.all([videos.first().boundingBox(),videos.last().boundingBox(),score.boundingBox()]);
  expect(scoreBox.y).toBeGreaterThanOrEqual(Math.max(firstPoster.y+firstPoster.height,secondPoster.y+secondPoster.height));
  await expect(videos.first()).toHaveAttribute('poster','/images/fantasy/marnie-week10-preview-opening.jpg');
  const pieces=await page.getByRole('region',{name:'Your league has lore. Give it a newsroom.'}).getByRole('article').all();
  const rows=await Promise.all(pieces.map(piece=>piece.boundingBox()));
  expect(rows).toHaveLength(3);
  expect(rows[1].y).toBeGreaterThan(rows[0].y+rows[0].height-1);
  expect(rows[2].y).toBeGreaterThan(rows[1].y+rows[1].height-1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const play=page.getByRole('button',{name:'Play preview with Marnie Kells'});
  await expect(play).toBeVisible();
  await videos.first().evaluate(el=>{el.muted=true;});
  await play.click();
  await expect(play).toHaveCount(0);
  await expect(score).toBeVisible();
  await expect(page.locator('main video[controls]')).toHaveCount(1);
  try{
    await expect.poll(()=>videos.first().evaluate(el=>el.currentTime),{timeout:12000}).toBeGreaterThan(.1);
  }catch(error){
    const state=await videos.first().evaluate(v=>({time:v.currentTime,paused:v.paused,ready:v.readyState,network:v.networkState,code:v.error?.code,visibility:document.visibilityState,buffered:Array.from({length:v.buffered.length},(_,i)=>[v.buffered.start(i),v.buffered.end(i)])}));
    throw new Error('Visible sample failed to advance: '+JSON.stringify(state),{cause:error});
  }
  await videos.first().evaluate(el=>el.pause());
  await expect(page.getByRole('button',{name:'Play recap with Maude Gannon'})).toBeVisible();
  // Verify visible playback before starting or tearing down separate decoders
  // for the identical URLs. Readers do not open hidden metadata probe players.
  for(const video of await videos.all()){
    const src=await video.getAttribute('src'), poster=await video.getAttribute('poster');
    const head=await request.head(src);
    expect(head.ok()).toBe(true);
    expect(head.headers()['content-type']).toMatch(/^video\/mp4/);
    const image=await request.head(poster);
    expect(image.ok()).toBe(true);
    expect(image.headers()['content-type']).toMatch(/^image\/jpeg/);
    // Probe a separate element so load() does not reset the actual player being tested.
    const duration=await video.evaluate(el=>new Promise(resolve=>{
      const probe=document.createElement('video');
      let timer;
      const finish=()=>{
        clearTimeout(timer);
        const duration=Number.isFinite(probe.duration)?probe.duration:0;
        probe.removeAttribute('src');
        resolve(duration);
      };
      probe.addEventListener('loadedmetadata',finish,{once:true});
      probe.addEventListener('error',finish,{once:true});
      timer=setTimeout(finish,8000);
      probe.preload='metadata';
      probe.src=el.currentSrc||el.src;
    }));
    expect(duration).toBeGreaterThan(15);
  }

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

test('Fantasy correspondent names stay undecorated with a visible card focus state',async({page})=>{
  await page.goto('/fantasy',{waitUntil:'domcontentloaded'});
  const newsroom=page.getByRole('region',{name:'Meet the beat reporters'});
  const names=newsroom.locator('li a strong');
  await expect(names).toHaveCount(6);
  for(const name of await names.all()) await expect(name).toHaveCSS('text-decoration-line','none');
  const sabine=newsroom.getByRole('link',{name:/Sabine March/});
  if(await page.evaluate(()=>matchMedia('(hover: hover)').matches)){
    await sabine.hover();
    await expect(sabine.locator('strong')).toHaveCSS('text-decoration-line','none');
  }
  // Set keyboard input modality without depending on the browser's link tabbing preference.
  await page.keyboard.press('Tab');
  await sabine.focus();
  await expect(sabine).toBeFocused();
  await expect(sabine).toHaveCSS('outline-style','solid');
  await expect(sabine.locator('strong')).toHaveCSS('text-decoration-line','none');
});
