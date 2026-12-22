import {test,expect} from '../helpers/browser.mjs';
for(const root of ['', '/sunday-crew','/doge']){
 test(`Crates primary navigation, More, Read/Watch and history ${root||'global'}`,async({page})=>{
  await page.goto(root||'/');
  const mobile=page.viewportSize().width<=760;
  const nav=page.getByRole('navigation',{name:mobile?'App navigation':'Primary navigation'});
  const crates=nav.getByRole('link',{name:mobile?'Crates':'THE CRATES',exact:true});
  await expect(crates).toHaveAttribute('href',root+'/archive');
  await expect(nav.getByRole('link',{name:/^culture$/i})).toHaveCount(0);
  await crates.click();await expect(page).toHaveURL(new RegExp(root+'/archive$'));
  await expect(page.getByRole('heading',{name:'The Crates.',exact:true})).toBeVisible();
  if(mobile){
   await expect(nav).toHaveAttribute('data-active-tab','crates');
   await nav.getByRole('button',{name:'More',exact:true}).click();
   await expect(page.locator('.appMoreLinks').getByRole('link',{name:/crates/i})).toHaveCount(0);
   await page.getByRole('button',{name:'Close more menu'}).click();
  }else{
   await nav.locator('summary').click();await expect(nav.locator('.navMore').getByRole('link',{name:/crates/i})).toHaveCount(0);await nav.locator('summary').click();
  }
  await page.getByRole('link',{name:'Watch',exact:true}).click();await expect(page).toHaveURL(new RegExp(root+'/archive/watch$'));
  if(mobile)await expect(nav).toHaveAttribute('data-active-tab','crates');
  await crates.click();await expect(page).toHaveURL(new RegExp(root+'/archive$'));
  await page.goBack();await expect(page).toHaveURL(new RegExp(root+'/archive/watch$'));
  if(mobile)await expect(nav).toHaveAttribute('data-active-tab','crates');
 });
}

for(const root of ['/sunday-crew','/doge'])test(`edition newsroom keeps Crates accessible ${root}`,async({page})=>{
 await page.goto(root+'/newsroom');
 const mobile=page.viewportSize().width<=760;
 const nav=page.getByRole('navigation',{name:mobile?'App navigation':'Primary navigation',exact:true});
 const crates=nav.getByRole('link',{name:/^(The )?Crates$/i});
 await expect(crates).toHaveAttribute('href',root+'/archive');
 await crates.click();
 await expect(page).toHaveURL(new RegExp(root+'/archive$'));
 await expect(page.getByRole('heading',{name:'The Crates.',exact:true})).toBeVisible();
});

// A league home, secondary page, anchor return and browser history must
// present the identical ordered navigation. The selected link may change.
for(const root of ['/sunday-crew','/doge'])test(`edition navigation is invariant across routes and anchor returns ${root}`,async({page})=>{
 const mobile=page.viewportSize().width<=760;
 const nav=page.getByRole('navigation',{name:mobile?'App navigation':'Primary navigation',exact:true});
 const signature=()=>nav.evaluate(el=>Array.from(el.querySelectorAll(':scope > a,:scope > details > summary,:scope > button')).map(item=>({label:item.getAttribute('aria-label')||item.textContent.trim(),href:item.getAttribute('href')})));
 await page.goto(root);
 await expect(page.locator('html')).toHaveAttribute('data-app-tab','home');
 await page.evaluate(()=>document.fonts.ready);
 // Compare actual horizontal geometry too, allowing the sticky row to move
 // vertically as anchors take effect. Active styling may not shift links.
 const geometry=()=>nav.evaluate(el=>Array.from(el.querySelectorAll(':scope > a,:scope > details > summary')).map(item=>{
  const rect=item.getBoundingClientRect();return [Math.round(rect.x),Math.round(rect.width)];
 }));
 const originalGeometry=mobile?null:await geometry();
 const sameNav=async()=>{
  await expect.poll(signature).toEqual(original);
  if(!mobile)await expect.poll(geometry).toEqual(originalGeometry);
 };
 const original=await signature();
 const labels=original.map(item=>item.label);
 if(mobile)expect(labels.slice(1)).toEqual(['Scores','Teams','Crates','More']);
 else expect(labels.filter(label=>label!=='LIVE DESK')).toEqual(['HOME','THE LEAGUE','FRANCHISES','STANDINGS','THE WIRE','THE CRATES','SCORES','MORE']);
 await nav.getByRole('link',{name:mobile?'Teams':'FRANCHISES',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(root+'/teams$'));
 await sameNav();
 // Navigate from a secondary route to a same-edition anchor (the reported drift).
 await nav.getByRole('link',{name:mobile?'Scores':'SCORES',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(root+'#scores$'));
 await sameNav();
 await expect(page.locator('#scores')).toBeVisible();
 await page.goBack();
 await expect(page).toHaveURL(new RegExp(root+'/teams$'));
 await sameNav();
 await page.goForward();
 await expect(page).toHaveURL(new RegExp(root+'#scores$'));
 await sameNav();
 if(!mobile){
  for(const [label,anchor] of [['THE LEAGUE','league'],['STANDINGS','standings'],['THE WIRE','transactions']]){
   await nav.getByRole('link',{name:label,exact:true}).click();
   await expect(page).toHaveURL(new RegExp(root+'#'+anchor+'$'));
   await sameNav();
   await expect(page.locator('#'+anchor)).toBeVisible();
  }
 }
});
