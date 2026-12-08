'use strict';
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1365, height: 900 }, serviceWorkers: 'block' });
  await context.addInitScript(() => localStorage.setItem('gold-pronos-onboarding-v1', JSON.stringify({ completed: true, club: 'Test FC' })));
  const page = await context.newPage();
  const now = Date.now();
  const nationalHistory = (team, teamId, prefix, results) => results.map(([forGoals, against], index) => {
    const teamHome = index % 2 === 0;
    const opponentId = prefix+'-opponent-'+index;
    const opponentName = prefix.toUpperCase()+' Opponent '+(index+1);
    return {
      id:prefix+'-history-'+(index+1),
      utcDate:new Date(now-(index+2)*86400000).toISOString(),
      status:'FINISHED',
      competition:{name:'Coupe d’Afrique',code:'ESPN-caf.nations'},
      homeTeam:teamHome?{id:teamId,name:team}:{id:opponentId,name:opponentName},
      awayTeam:teamHome?{id:opponentId,name:opponentName}:{id:teamId,name:team},
      score:{fullTime:{home:teamHome?forGoals:against,away:teamHome?against:forGoals}}
    };
  });
  const fixtures = [
    {id:'old-1',utcDate:new Date(now-3*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'101',name:'Test FC'},awayTeam:{id:'102',name:'United Test'},score:{fullTime:{home:2,away:0}}},
    {id:'old-2',utcDate:new Date(now-2*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'102',name:'United Test'},awayTeam:{id:'103',name:'City Test'},score:{fullTime:{home:1,away:1}}},
    {id:'old-3',utcDate:new Date(now-86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'103',name:'City Test'},awayTeam:{id:'101',name:'Test FC'},score:{fullTime:{home:0,away:1}}},
    {id:'old-4',utcDate:new Date(now-4*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'101',name:'Test FC'},awayTeam:{id:'103',name:'City Test'},score:{fullTime:{home:1,away:0}}},
    {id:'old-5',utcDate:new Date(now-5*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'103',name:'City Test'},awayTeam:{id:'102',name:'United Test'},score:{fullTime:{home:0,away:2}}},
    {id:'old-6',utcDate:new Date(now-6*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'101',name:'Test FC'},awayTeam:{id:'103',name:'City Test'},score:{fullTime:{home:2,away:1}}},
    {id:'old-7',utcDate:new Date(now-7*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'102',name:'United Test'},awayTeam:{id:'103',name:'City Test'},score:{fullTime:{home:2,away:0}}},
    {id:'old-8',utcDate:new Date(now-8*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'103',name:'City Test'},awayTeam:{id:'101',name:'Test FC'},score:{fullTime:{home:1,away:1}}},
    {id:'old-9',utcDate:new Date(now-9*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'103',name:'City Test'},awayTeam:{id:'102',name:'United Test'},score:{fullTime:{home:1,away:1}}},
    {id:'old-10',utcDate:new Date(now-10*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'101',name:'Test FC'},awayTeam:{id:'103',name:'City Test'},score:{fullTime:{home:1,away:2}}},
    {id:'old-11',utcDate:new Date(now-11*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'102',name:'United Test'},awayTeam:{id:'101',name:'Test FC'},score:{fullTime:{home:0,away:0}}},
    {id:'old-12',utcDate:new Date(now-12*86400000).toISOString(),status:'FINISHED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'101',name:'Test FC'},awayTeam:{id:'102',name:'United Test'},score:{fullTime:{home:3,away:1}}},
    {id:'live-1',utcDate:new Date(now-45*60000).toISOString(),status:'IN_PLAY',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'301',name:'Live Test FC'},awayTeam:{id:'302',name:'Live United'},score:{fullTime:{home:1,away:0}}},
    {id:'future-1',utcDate:new Date(now+15*60000).toISOString(),status:'SCHEDULED',competition:{name:'Premier League',code:'ESPN-eng.1'},homeTeam:{id:'101',name:'Test FC',logo:'https://example.com/test-fc.png'},awayTeam:{id:'102',name:'United Test',logo:'https://example.com/united-test.png'},score:{fullTime:{home:null,away:null}}},
    {id:'national-1',utcDate:new Date(now+30*60000).toISOString(),status:'SCHEDULED',competition:{name:'Coupe d’Afrique',code:'ESPN-caf.nations'},homeTeam:{id:'201',name:'Bénin',abbreviation:'BEN'},awayTeam:{id:'202',name:'Nigeria',abbreviation:'NGA'},score:{fullTime:{home:null,away:null}}}
    ,{id:'alias-future-1',utcDate:new Date(now+45*60000).toISOString(),status:'SCHEDULED',competition:{name:'Matchs amicaux masculins',code:'ESPN-int.friendly'},homeTeam:{id:'401',name:'APIGoldAlpha'},awayTeam:{id:'402',name:'APIGoldBeta'},score:{fullTime:{home:null,away:null}}}
    ,{id:'noid-future-1',utcDate:new Date(now+55*60000).toISOString(),status:'SCHEDULED',competition:{name:'Matchs amicaux masculins',code:'ESPN-int.friendly'},homeTeam:{name:'NoIdGoldAlpha'},awayTeam:{name:'NoIdGoldBeta'},score:{fullTime:{home:null,away:null}}}
    ,{id:'national-supported-1',utcDate:new Date(now+40*60000).toISOString(),status:'SCHEDULED',competition:{name:'Coupe d’Afrique',code:'ESPN-caf.nations'},homeTeam:{id:'211',name:'Côte d’Ivoire'},awayTeam:{id:'212',name:'Ghana'},score:{fullTime:{home:null,away:null}}}
    ,...nationalHistory('Côte d’Ivoire','211','civ',[[2,0],[2,0],[2,0],[2,0],[1,0]])
    ,...nationalHistory('Ghana','212','gha',[[0,2],[0,2],[0,2],[0,2],[0,1]])
  ];
  await page.route('**/matches.json', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({generatedAt:new Date().toISOString(),matches:fixtures})}));
  // Keep this browser test deterministic: the real production archive may contain valid Nigeria results.
  // Inject only a SportScore record that reuses ESPN ID 202 for a different team, to test provider-ID isolation.
  await page.route('**/history.json*', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({generatedAt:new Date().toISOString(),sources:{teamsWithHistory:1},matches:[{id:'sportscore-colliding-team-id-202',utcDate:new Date(now-2*86400000).toISOString(),status:'FINISHED',source:'SportScore',providers:['SportScore'],competition:{name:'Test International Friendly',code:'sportscore:international-friendly'},homeTeam:{id:'202',name:'Unrelated Test Team'},awayTeam:{id:'999',name:'Other Test Team'},score:{fullTime:{home:2,away:0}}}]})}));
  // Isolate the browser test from the real generated archive and explicitly exercise a cross-provider numeric-ID collision.
  // The SportScore row deliberately reuses ESPN team ID 202 but has a different team name; it must not count as Nigeria history.
  await page.route('**/history.json*', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({generatedAt:new Date().toISOString(),sources:{teamsWithHistory:0},matches:[{id:'sportscore-colliding-team-id-202',utcDate:new Date(now-2*86400000).toISOString(),status:'FINISHED',source:'SportScore',providers:['SportScore'],competition:{name:'Test International Friendly',code:'sportscore:international-friendly'},homeTeam:{id:'202',name:'Unrelated Test Team'},awayTeam:{id:'999',name:'Other Test Team'},score:{fullTime:{home:2,away:0}}}]})}));
  await page.route('**/news.json*', route => route.fulfill({
    status:200,
    contentType:'application/json',
    body:JSON.stringify({
      updatedAt:new Date().toISOString(),
      articleCount:2,
      language:'fr',
      feeds:[{source:'Source de test',ok:true,count:2}],
      articles:[
        {title:'Actualité de test en français',description:'Résumé de test entièrement rédigé en français pour vérifier la lecture sur la page.',source:'Source de test',language:'fr',link:'https://example.com/actualite',date:new Date().toISOString()},
        {title:'Mercato de test',description:'Information de transfert fictive utilisée uniquement pour le contrôle visuel.',source:'Source de test',language:'fr',link:'https://example.com/mercato',date:new Date().toISOString()}
      ]
    })
  }));
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', route => route.fulfill({status:200,contentType:'application/javascript',body:String.raw`
window.supabase={createClient:()=>({
  functions:{invoke:async(name,options={})=>{
    const body=options.body||{};
    if(name==='football-data-hub'&&body.action==='fixtures')return {data:{configured:true,fixtures:[{
      fixture:{id:99001,date:new Date(Date.now()+60*60*1000).toISOString(),status:{short:'NS',long:'Not Started'}},
      league:{id:990,name:'Friendlies',country:'World'},
      teams:{home:{id:901,name:'APIGoldAlpha'},away:{id:902,name:'APIGoldBeta'}},
      goals:{home:null,away:null}
    }]},error:null};
    if(name==='football-data-hub'&&body.action==='team-history')return {data:{configured:true,teams:(body.teams||[]).map((item,index)=>{
      const teamName=item.name,teamId=Number(item.apiFootballId)||(9000+index);
      if(!teamName.startsWith('APIGold')&&!teamName.startsWith('NoIdGold'))return {name:teamName,resolved:false,fixtures:[],error:'No mock history'};
      const fixtures=Array.from({length:5},(_,i)=>{
        const teamHome=i%2===0,opponent={id:teamId+100+i,name:'Opponent '+teamName+' '+i};
        return {
          fixture:{id:700000+teamId*10+i,date:new Date(Date.now()-(i+2)*86400000).toISOString(),status:{short:'FT',long:'Match Finished'}},
          league:{id:991,name:'Friendlies',country:'World'},
          teams:{home:teamHome?{id:teamId,name:teamName+' FC'}:opponent,away:teamHome?opponent:{id:teamId,name:teamName+' FC'}},
          goals:teamHome?{home:2,away:1}:{home:0,away:1}
        };
      });
      return {name:teamName,resolved:true,teamId:String(teamId),fixtures};
    })},error:null};
    return {data:null,error:{message:'Unmocked action'}};
  }},
  auth:{onAuthStateChange(){},getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null},error:null})}
})};
`}));
  await page.route('https://site.api.espn.com/**', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({events:[],articles:[],items:[],leaders:[],children:[],entries:[]})}));
  await page.route('https://sportscore.com/**', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({fixtures:[{id:'ss-live-1',slug:'global-live-fc-vs-world-live-united',home:'Global United FC',away:'World Athletic Club',home_score:2,away_score:1,status:'live',status_text:'30\u2032',time:new Date(now-50*60000).toISOString(),competition:'International Cup'}],updated:new Date().toISOString()})}));
  await page.route('**/summary?event=*', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({
    header:{competitions:[{competitors:[{homeAway:'home',score:'1',team:{displayName:'Test FC'}},{homeAway:'away',score:'0',team:{displayName:'United Test'}}],status:{type:{state:'pre',detail:'Scheduled'}}}]},
    boxscore:{teams:[
      {team:{displayName:'Test FC'},statistics:[{name:'fouls',label:'Fouls',displayValue:'4'},{name:'wonCorners',label:'Corner Kicks',displayValue:'3'}]},
      {team:{displayName:'United Test'},statistics:[{name:'fouls',label:'Fouls',displayValue:'2'},{name:'wonCorners',label:'Corner Kicks',displayValue:'1'}]}
    ],players:[
      {team:{displayName:'Test FC'},statistics:[{athletes:[{athlete:{displayName:'Player Stats Test',position:{abbreviation:'FW'}},stats:['90','1','0']}]}]},
      {team:{displayName:'United Test'},statistics:[{athletes:[{athlete:{displayName:'United Player Stats'},stats:['90','0','0']}]}]}
    ]},
    lineups:[
      {team:{name:'Test FC'},formation:'4-3-3',coach:{name:'Coach Test FC'},startXI:Array.from({length:11},(_,i)=>({player:{id:'home-'+i,name:'Test FC Player '+(i+1),number:i+1,pos:'MID'}})),substitutes:[{player:{id:'home-sub',name:'Test FC Substitute',number:12,pos:'DEF'}}]},
      {team:{name:'United Test'},formation:'4-4-2',coach:{name:'Coach United Test'},startXI:Array.from({length:11},(_,i)=>({player:{id:'away-'+i,name:'United Test Player '+(i+1),number:i+1,pos:'DEF'}})),substitutes:[{player:{id:'away-sub',name:'United Test Substitute',number:12,pos:'MID'}}]}
    ],
    commentary:{items:[]}
  })}));
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle'});
  await page.locator('#home-matches .match').first().waitFor({state:'visible',timeout:15000});
  await page.waitForFunction(() => /archive historique\s*:\s*1 résultat/i.test(document.querySelector('#updated')?.textContent||''), null, {timeout:15000});
  if (!(await page.locator('#home-matches .match').count())) throw new Error('Home page did not render match cards');
  const liveCard = page.locator('#live-matches .match').first();
  if (!(await liveCard.count())) throw new Error('Live page did not show the mocked live fixture. Home: '+(await page.locator('#home-matches').innerText())+' | Live page: '+(await page.locator('#live-matches').innerText()));
  const liveMinuteText = await liveCard.locator('.state').innerText();
  if (!/~45:\d{2}/.test(liveMinuteText)) throw new Error('Live clock must show minute and seconds for the elapsed 45th minute: '+liveMinuteText);
  await page.locator('.tab[data-page="pronos"]').click();
  const noApiPick=page.locator('#picks .pick-card').filter({hasText:'APIGoldAlpha'}).filter({hasText:'APIGoldBeta'});
  await noApiPick.waitFor({state:'visible',timeout:10000});
  const noApiText=await noApiPick.innerText();
  if(!noApiText.includes('Analyse en attente')||noApiText.includes('Double chance')) throw new Error('Without the suspended paid provider, fixtures lacking verified ESPN history must be withheld rather than guessed: '+noApiText);
  const noIdPick=page.locator('#picks .pick-card').filter({hasText:'NoIdGoldAlpha'}).filter({hasText:'NoIdGoldBeta'});
  await noIdPick.waitFor({state:'visible',timeout:10000});
  const noIdText=await noIdPick.innerText();
  if(!noIdText.includes('Analyse en attente')||noIdText.includes('Double chance')) throw new Error('Fixtures without stable team IDs or verified history must be withheld rather than guessed: '+noIdText);
  await page.locator('.tab[data-page="home"]').click();
  const liveText = await page.locator('#live-matches').innerText();
  if (!liveText.includes('Global United FC') || !liveText.includes('World Athletic Club')) throw new Error('Live page must add live fixtures supplied outside the ESPN calendar: '+liveText);
  await page.locator('#personalized-home .personalized-matches > div').first().waitFor({state:'visible',timeout:5000});
  const favoriteFirst = await page.locator('#personalized-home .personalized-matches > div').first().innerText();
  if (!favoriteFirst.includes('Test FC') || !favoriteFirst.includes('United Test')) throw new Error('Personalized home must prioritize the upcoming favorite-team fixture: '+favoriteFirst);
  const clubCard = page.locator('#home-matches .match').filter({hasText:'Test FC'}).filter({hasText:'United Test'}).last();
  // The live refresh can replace the match card between waitFor() and boundingBox().
  // Poll the current DOM and keep the same strict size/square checks instead of
  // reading a detached element once.
  const clubBoxHandle = await page.waitForFunction(() => {
    const cards = [...document.querySelectorAll('#home-matches .match')].filter(el => el.textContent.includes('Test FC') && el.textContent.includes('United Test'));
    const crest = cards[cards.length - 1]?.querySelector('.match-crest');
    if (!crest) return false;
    const rect = crest.getBoundingClientRect();
    return rect.width >= 20 && rect.width <= 40 && Math.abs(rect.width - rect.height) <= 2
      ? {width:rect.width,height:rect.height}
      : false;
  }, {timeout:10000});
  const clubBox = await clubBoxHandle.jsonValue();
  if (!clubBox || Math.abs(clubBox.width-clubBox.height)>2 || clubBox.width<20 || clubBox.width>40) throw new Error('Club crest sizing/alignment failed: '+JSON.stringify(clubBox));
  const nationalCard = page.locator('#home-matches .match').filter({hasText:'Bénin'}).first();
  const nationalFlag = nationalCard.locator('.match-flag').first();
  await nationalFlag.waitFor({state:'attached'});
  const flagBoxHandle = await page.waitForFunction(() => {
    const card=[...document.querySelectorAll('#home-matches .match')].find(el=>el.textContent.includes('Bénin'));
    const flag=card?.querySelector('.match-flag');
    if(!flag)return false;
    const r=flag.getBoundingClientRect();
    return r.width>0&&r.height>0?{width:r.width,height:r.height,ratio:r.width/r.height}:false;
  }, {timeout:10000});
  const flagBox=await flagBoxHandle.jsonValue();
  if (!flagBox || flagBox.ratio<1.35 || flagBox.ratio>1.65) throw new Error('National flag aspect ratio failed: '+JSON.stringify(flagBox));
  await page.waitForFunction(() => {
    const cards = [...document.querySelectorAll('#home-matches .match')].filter(el => el.textContent.includes('Test FC') && el.textContent.includes('United Test'));
    const side = cards[cards.length - 1]?.querySelector('.match-side.home-side');
    if (!side) return false;
    const style = getComputedStyle(side);
    const crest = side.querySelector('.gp-crest')?.getBoundingClientRect().height || 0;
    const name = side.querySelector('.team-name')?.getBoundingClientRect().height || 0;
    return style.display === 'flex' && style.alignItems === 'center' && crest >= 20 && name >= 10;
  }, {timeout:8000});
  const sideAlignment = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#home-matches .match')].filter(el => el.textContent.includes('Test FC') && el.textContent.includes('United Test'));
    const side = cards[cards.length - 1]?.querySelector('.match-side.home-side');
    if (!side) return null;
    const style = getComputedStyle(side);
    return {display:style.display,align:style.alignItems,crest:side.querySelector('.gp-crest')?.getBoundingClientRect().height||0,name:side.querySelector('.team-name')?.getBoundingClientRect().height||0,html:side.innerHTML};
  });
  if (!sideAlignment || sideAlignment.display!=='flex' || sideAlignment.align!=='center' || sideAlignment.crest<20 || sideAlignment.name<10) throw new Error('Team logo/name alignment failed: '+JSON.stringify(sideAlignment));
  await clubCard.click();
  await page.locator('#match-modal:not([hidden])').waitFor({state:'visible',timeout:5000});
  await page.waitForFunction(() => !document.querySelector('[data-md-panel="overview"] .md-loading'), {timeout:10000});
  const detailCrests = await page.locator('#match-detail .detail-crest').count();
  if (detailCrests!==2) throw new Error('Match detail must show exactly two aligned club crests: '+detailCrests);
  const detailScore = await page.locator('#match-detail .md-score').first().innerText();
  if (!detailScore.includes('1 – 0')) throw new Error('Match detail did not refresh score from official summary: '+detailScore);
  const calendarScore = await clubCard.locator('.score').innerText();
  if (!calendarScore.includes('1 - 0')) throw new Error('Calendar card did not synchronize with the verified match detail score: '+calendarScore);
  await page.locator('#match-detail [data-md-tab="lineups"]').click();
  const lineupText = await page.locator('#match-detail [data-md-panel="lineups"]').innerText();
  if (!lineupText.includes('Compositions officielles') || !lineupText.includes('Test FC') || !lineupText.includes('United Test') || !/(?:Joueur|Player) 11/.test(lineupText) || !lineupText.includes('Remplaçants') || !lineupText.includes('Formation : 4-3-3')) throw new Error('Official pre-match starting XIs were not parsed and displayed: '+lineupText);
  const lineupCardState = await clubCard.locator('.state').innerText();
  if (!lineupCardState.includes('XI officiels')) throw new Error('Match card did not signal that official starting XIs are available: '+lineupCardState);
  await page.locator('#match-detail [data-md-tab="stats"]').click();
  const statsText = await page.locator('#match-detail [data-md-panel="stats"]').innerText();
  if (!statsText.includes('Fautes') || !statsText.includes('Corners') || statsText.includes('Fouls') || statsText.includes('Corner Kicks')) throw new Error('Match statistics are not displayed in French: '+statsText);
  await page.locator('#match-detail [data-md-tab="form"]').click();
  const formPanel = await page.locator('#match-detail [data-md-panel="form"]').innerText();
  if (!formPanel.includes('Forme récente')) throw new Error('Recent team form panel is missing: '+formPanel);
  await page.locator('#match-detail [data-md-tab="h2h"]').click();
  const h2hPanel = await page.locator('#match-detail [data-md-panel="h2h"]').innerText();
  if (!h2hPanel.includes('Confrontations disponibles') || !/(?:0 – 0|3 – 1|2 – 0)/.test(h2hPanel)) throw new Error('Verified head-to-head history was not loaded for the matching teams: '+h2hPanel);
  await page.locator('#match-detail [data-md-tab="players"]').click();
  const playerPanel = await page.locator('#match-detail [data-md-panel="players"]').innerText();
  if (!playerPanel.includes('Player Stats Test')) throw new Error('Individual player statistics panel did not render the available official player data: '+playerPanel);
  await page.locator('#close-modal').click();
  await nationalCard.click();
  await page.locator('#match-modal:not([hidden])').waitFor({state:'visible',timeout:5000});
  await page.waitForFunction(() => !document.querySelector('[data-md-panel="overview"] .md-loading'), {timeout:10000});
  const mismatchedScore = await page.locator('#match-detail .md-score').first().innerText();
  if (mismatchedScore.includes('1 – 0')) throw new Error('Mismatched ESPN summary was incorrectly applied to another fixture: '+mismatchedScore);
  await page.locator('#match-detail [data-md-tab="lineups"]').click();
  const mismatchedLineups = await page.locator('#match-detail [data-md-panel="lineups"]').innerText();
  if (mismatchedLineups.includes('Test FC Player') || mismatchedLineups.includes('United Test Player')) throw new Error('Lineups from another fixture were incorrectly attached to the national match: '+mismatchedLineups);
  await page.locator('#close-modal').click();
  await page.evaluate(() => {
    window.__cornerCalls = 0;
    window.GoldSupabase = {functions:{invoke:async(name,args)=>{window.__cornerCalls++;return {data:{matches:(args.body.matches||[]).map(m=>({...m,verified:false,reason:'Statistiques non publiées'}))},error:null}}},auth:{getUser:async()=>({data:{user:null},error:null}),getSession:async()=>({data:{session:null}})}};
  });
  await page.locator('.tab[data-page="pronos"]').click();
  await page.locator('#picks .pick-card').first().waitFor({state:'visible',timeout:5000});
  const predictionCards = page.locator('#picks .pick-card');
  const predictionCard = predictionCards.filter({hasText:'Test FC'}).first();
  const predictionText = await predictionCard.innerText();
  if (!predictionText.includes('À domicile') || !predictionText.includes('À l’extérieur') || !predictionText.includes('Les deux équipes marquent')) throw new Error('Prediction engine did not use venue-specific samples and BTTS evidence: '+predictionText);
  for (const market of ['Résultat 1N2','Double chance','Total de buts · 1,5','Total de buts · 2,5','BTTS','Fiabilité de l’échantillon']) if (!predictionText.includes(market)) throw new Error('Missing evidence-based prediction market: '+market+' · '+predictionText);
  if (!/[0-9]{1,3}%/.test(predictionText)) throw new Error('Prediction model must display its estimated percentages transparently: '+predictionText);
  const insufficientText = await predictionCards.filter({hasText:'Bénin'}).first().innerText();
  if (!insufficientText.includes('Analyse en attente') || insufficientText.includes('Double chance') || !insufficientText.includes('domicile : 0 · extérieur : 0')) throw new Error('Prediction engine must refuse picks and ignore colliding IDs from another provider: '+insufficientText);
  const waitForCornerUnavailable = async()=>page.waitForFunction(() => {const nodes=[...document.querySelectorAll('#picks .pick-card [data-corners] strong')];return nodes.length>0&&nodes.every(node=>node.textContent==='Non disponible')}, {timeout:10000});
  await waitForCornerUnavailable();
  const cornerCallsBefore = await page.evaluate(() => window.__cornerCalls);
  await page.locator('.tab[data-page="home"]').click();
  await page.locator('.tab[data-page="pronos"]').click();
  await waitForCornerUnavailable();
  const cornerCallsAfter = await page.evaluate(() => window.__cornerCalls);
  if (cornerCallsBefore<1 || cornerCallsAfter!==cornerCallsBefore) throw new Error('Unavailable corner statistics should be negatively cached to avoid repeat source calls: '+cornerCallsBefore+' -> '+cornerCallsAfter);
  await page.evaluate(() => { delete window.GoldSupabase; });
  await page.evaluate(() => { const el=document.createElement('div'); el.id='dynamic-translation-check'; el.textContent='Fouls · Corner Kicks · Yellow Cards'; document.body.appendChild(el); });
  await page.waitForFunction(() => document.querySelector('#dynamic-translation-check')?.textContent === 'Fautes · Corners · Cartons jaunes');
  await page.locator('#dynamic-translation-check').evaluate(el=>el.remove());
  await page.locator('.tab[data-page="news"]').click();
  await page.locator('#news-list .news-card').first().waitFor({state:'visible',timeout:15000});
  const newsCards = page.locator('#news-list .news-card');
  const newsCount = await newsCards.count();
  const summaryLabels = await page.locator('#news-list .news-summary-label').evaluateAll(nodes => nodes.map(node => node.textContent.trim()));
  if (!newsCount || summaryLabels.length !== newsCount || summaryLabels.some(label => label !== 'CONTENU DISPONIBLE EN FRANÇAIS')) {
    throw new Error('French news page did not render complete, clearly labelled French summaries: '+newsCount+' card(s), '+summaryLabels.length+' label(s)');
  }
  const newsColors = await newsCards.first().evaluate(el => ({
    background: getComputedStyle(el).backgroundColor,
    title: getComputedStyle(el.querySelector('h3')).color,
    summary: getComputedStyle(el.querySelector('p')).color
  }));
  if (newsColors.background !== 'rgb(17, 25, 35)' || newsColors.title !== 'rgb(255, 255, 255)' || newsColors.summary !== 'rgb(215, 221, 230)') {
    throw new Error('French news cards have unreadable contrast: '+JSON.stringify(newsColors));
  }
  await page.locator('[data-news-filter="all"]').click();
  console.log('French news cards checked:', newsCount, '· contrast:', JSON.stringify(newsColors));
  const pages = await page.locator('.tab[data-page]').evaluateAll(nodes => nodes.map(node => node.dataset.page));
  for (const name of pages) {
    await page.locator('.tab[data-page="'+name+'"]').click();
    await page.locator('#page-'+name+'.active').waitFor({state:'visible',timeout:5000});
  }
  await page.locator('.tab[data-page="national-teams"]').click();
  await page.locator('#nt-fixtures .nt-fixture').first().waitFor({state:'visible',timeout:10000});
  const nationalPredictionText = await page.locator('#nt-predictions').innerText();
  if (!nationalPredictionText.includes('1 pronostic(s) calculé(s)') || !nationalPredictionText.includes('1 analyse(s) en attente') || !nationalPredictionText.includes('sur 2 rencontre(s) à venir')) {
    throw new Error('Independent national-team predictions must count calculated analyses and pending fixtures: '+nationalPredictionText);
  }
  const nationalPendingCard = page.locator('#nt-predictions .nt-pick').filter({hasText:'Bénin'}).filter({hasText:'Nigeria'}).first();
  if (!(await nationalPendingCard.innerText()).includes('Analyse en attente')) throw new Error('National fixture without four verified results per team must remain visibly pending.');
  const nationalCalculatedCard = page.locator('#nt-predictions .nt-pick').filter({hasText:'Côte d’Ivoire'}).filter({hasText:'Ghana'}).first();
  const nationalCalculatedText = await nationalCalculatedCard.innerText();
  if (nationalCalculatedText.includes('Analyse en attente') || !nationalCalculatedText.includes('Avantage statistique')) throw new Error('National prediction with sufficient verified results was not calculated: '+nationalCalculatedText);
  const nationalCompetitionText = await page.locator('#nt-competition-list').innerText();
  if (nationalCompetitionText.includes('Ligue des championnes')) throw new Error('UEFA Women’s Champions League must not be classified as a national-team competition.');
  const nationalCompetitionCodes = await page.locator('#teams-competition option').evaluateAll(nodes => nodes.map(node => node.value));
  const womensChampionsOption = page.locator('#teams-competition option[value="uefa.wchampions"]');
  if (!(await womensChampionsOption.count()) || (await womensChampionsOption.innerText()).includes('Sélections nationales')) throw new Error('UEFA Women’s Champions League should remain in the club catalogue, not the national-team catalogue.');
  for (const code of ['fifa.worldq.caf','fifa.worldq.uefa','fifa.friendly','fifa.wwc','fifa.world.u20','fifa.world.u17','uefa.u21']) {
    if (!nationalCompetitionCodes.includes(code)) throw new Error('National teams selector is missing competition: '+code);
  }
  await page.evaluate(() => {
    window.GoldSupabase = {functions:{invoke:async(name,args) => name==='teams-catalog' ? {data:{teams:[{id:'ben-1',displayName:'Bénin',abbreviation:'BEN',country:{name:'Bénin',code:'BEN'},nationalFlag:'https://example.com/benin.png'}]},error:null} : {data:null,error:null}}};
  });
  await page.locator('.tab[data-page="teams"]').click();
  await page.locator('#teams-competition').selectOption('fifa.worldq.caf');
  await page.locator('#teams-list .team-tile').filter({hasText:'Bénin'}).waitFor({state:'visible',timeout:5000});
  const nationalTeamsText = await page.locator('#teams-list').innerText();
  if (!nationalTeamsText.includes('Bénin')) throw new Error('National team catalog did not render the mocked official selection: '+nationalTeamsText);
  await page.locator('#account-open').click();
  await page.locator('#page-account.active').waitFor({state:'visible',timeout:5000});
  await page.setViewportSize({width:390,height:844});
  await page.locator('.tab[data-page="home"]').click();
  const mobile = await page.evaluate(() => ({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,heroDirection:getComputedStyle(document.querySelector('.hero')).flexDirection,page:document.querySelector('#page-home').getBoundingClientRect().toJSON()}));
  if (mobile.scrollWidth > mobile.width+1) throw new Error('Mobile horizontal overflow: '+JSON.stringify(mobile));
  if (mobile.heroDirection !== 'column') throw new Error('Mobile hero is not stacked vertically');
  if (mobile.page.width > mobile.width+1) throw new Error('Mobile page exceeds viewport width');
  await page.setViewportSize({width:1365,height:900});
  const desktop = await page.evaluate(() => ({tabs:document.querySelector('.tabs').getBoundingClientRect().toJSON(),page:document.querySelector('#page-home').getBoundingClientRect().toJSON(),mainDisplay:getComputedStyle(document.querySelector('main')).display}));
  if (desktop.mainDisplay !== 'grid' || desktop.page.left < desktop.tabs.right-2) throw new Error('Desktop dashboard layout failed: '+JSON.stringify(desktop));
  if (errors.length) throw new Error('Browser JavaScript errors: '+errors.join(' | '));
  console.log(JSON.stringify({ok:true,pagesChecked:pages.length+1,mobile,desktop},null,2));
  await browser.close();
})().catch(error => {console.error(error);process.exit(1)});
