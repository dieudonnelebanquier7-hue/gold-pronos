(()=>{'use strict';
const $=id=>document.getElementById(id),API='https://site.api.espn.com/apis/site/v2/sports/soccer/';
const API_FOOTBALL_TEMPORARILY_DISABLED=true;
const leagues=[['eng.1','Angleterre · Premier League'],['eng.2','Angleterre · Championship'],['eng.3','Angleterre · League One'],['eng.4','Angleterre · League Two'],['esp.1','Espagne · LaLiga'],['esp.2','Espagne · Segunda'],['ger.1','Allemagne · Bundesliga'],['ger.2','Allemagne · 2. Bundesliga'],['ger.3','Allemagne · 3. Liga'],['ita.1','Italie · Serie A'],['fra.1','France · Ligue 1'],['ita.2','Italie · Serie B'],['fra.2','France · Ligue 2'],['por.2','Portugal · Liga Portugal 2'],['ned.2','Pays-Bas · Eerste Divisie'],['ned.1','Pays-Bas · Eredivisie'],['por.1','Portugal · Liga'],['tur.1','Turquie · Süper Lig'],['nor.1','Norvège · Eliteserien'],['swe.1','Suède · Allsvenskan'],['sui.1','Suisse · Super League'],['ksa.1','Arabie saoudite · Pro League'],['cze.1','Tchéquie · First League'],['usa.1','États-Unis · MLS'],['rou.1','Roumanie · Liga I'],['rus.1','Russie · Premier League'],['chn.1','Chine · Super League'],['jpn.1','Japon · J1 League'],['bra.1','Brésil · Série A'],['arg.1','Argentine · Liga Profesional'],['mex.1','Mexique · Liga MX'],['bra.2','Brésil · Série B'],['arg.2','Argentine · Primera Nacional'],['bel.2','Belgique · Challenger Pro League'],['sco.2','Écosse · Championship'],['tur.2','Turquie · 1. Lig'],['ksa.2','Arabie saoudite · First Division'],['col.1','Colombie · Primera A'],['chi.1','Chili · Primera División'],['ecu.1','Équateur · Serie A'],['uru.1','Uruguay · Primera División'],['par.1','Paraguay · Primera División'],['bol.1','Bolivie · División Profesional'],['per.1','Pérou · Liga 1'],['aus.1','Australie · A-League'],['kor.1','Corée du Sud · K League 1'],['ind.1','Inde · Indian Super League'],['egy.1','Égypte · Premier League'],['mar.1','Maroc · Botola Pro'],['rsa.1','Afrique du Sud · Premiership'],['gre.1','Grèce · Super League'],['bel.1','Belgique · Pro League'],['sco.1','Écosse · Premiership'],['aut.1','Autriche · Bundesliga'],['den.1','Danemark · Superliga'],['pol.1','Pologne · Ekstraklasa'],['ukr.1','Ukraine · Premier League'],['cro.1','Croatie · HNL'],['srb.1','Serbie · SuperLiga'],['uefa.champions','UEFA · Ligue des champions'],['uefa.europa','UEFA · Ligue Europa'],['uefa.europa.conf','UEFA · Ligue Conférence'],['afc.champions','AFC · Ligue des champions'],['fifa.world','FIFA · Coupe du monde masculine'],['fifa.worldq.uefa','FIFA · Qualifications Coupe du monde UEFA'],['fifa.worldq.conmebol','FIFA · Qualifications Coupe du monde CONMEBOL'],['fifa.worldq.concacaf','FIFA · Qualifications Coupe du monde CONCACAF'],['fifa.worldq.afc','FIFA · Qualifications Coupe du monde AFC'],['fifa.worldq.caf','FIFA · Qualifications Coupe du monde CAF'],['fifa.worldq.ofc','FIFA · Qualifications Coupe du monde OFC'],['fifa.friendly','FIFA · Matchs amicaux masculins'],['uefa.euro','UEFA · Championnat d’Europe'],['uefa.nations','UEFA · Ligue des nations'],['conmebol.copa','CONMEBOL · Copa América'],['concacaf.gold','CONCACAF · Gold Cup'],['afc.asian','AFC · Coupe d’Asie'],['caf.nations','CAF · Coupe d’Afrique des nations'],['uefa.wchampions','UEFA · Ligue des championnes'],
 ['usa.nwsl','États-Unis · NWSL féminine'],['usa.w.usl.1','États-Unis · USL Super League féminine'],
 ['eng.w.1','Angleterre · Women’s Super League'],['esp.w.1','Espagne · Liga F féminine'],
 ['ger.w.1','Allemagne · Frauen-Bundesliga'],['fra.w.1','France · Première Ligue féminine'],
 ['ita.w.1','Italie · Serie A féminine'],['ned.w.1','Pays-Bas · Eredivisie féminine'],
 ['mex.w.1','Mexique · Liga MX féminine'],['fifa.wwc','FIFA · Coupe du monde féminine'],
 ['fifa.friendly.w','FIFA · Matchs amicaux féminins'],['conmebol.america.femenina','CONMEBOL · Copa América féminine'],
 ['fifa.world.u20','FIFA · Coupe du monde U20 masculine'],['fifa.world.u17','FIFA · Coupe du monde U17 masculine'],
 ['fifa.wworld.u17','FIFA · Coupe du monde U17 féminine'],['fifa.friendly','FIFA · Matchs amicaux masculins'],
 ['uefa.u21','UEFA · Compétitions U21'],['uefa.youthleague','UEFA · Youth League']];
leagues.splice(0,leagues.length,...new Map(leagues.map(item=>[item[0],item])).values());
if(leagues.some(item=>!Array.isArray(item)||item.length!==2||!item[0]||!item[1]))throw new Error('Catalogue des compétitions invalide : chaque entrée doit contenir un code et un libellé.');
const standingsLeagues=leagues;
let matches=[],worldLeagues=[],worldLeaguesSource='ESPN',apiFootballUnavailableReason='',activeLeague='eng.1',busy=false,worldDirectoryReady=Promise.resolve(),homeDisplayLimit=350;
const dateKey=d=>{const x=new Date(d);return x.getFullYear()+String(x.getMonth()+1).padStart(2,'0')+String(x.getDate()).padStart(2,'0')};
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function appLocale(){return ({fr:'fr-FR',en:'en-GB',es:'es-ES',pt:'pt-PT',de:'de-DE',it:'it-IT',ar:'ar'})[window.GoldI18n?.getLanguage?.()||readAppSettings().language||'fr']||'fr-FR'}
function appDate(value,options={}){const d=new Date(value);if(Number.isNaN(d.getTime()))return 'Date inconnue';const prefs=readAppSettings();try{return new Intl.DateTimeFormat(appLocale(),{timeZone:prefs.timezone||'Africa/Porto-Novo',...options}).format(d)}catch(e){return new Intl.DateTimeFormat(appLocale(),options).format(d)}}
async function get(url,ms=9000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
async function withTimeout(promise,ms,message){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message||'Délai de réponse dépassé')),ms)})])}finally{clearTimeout(timer)}}
const API_FOOTBALL_CACHE_KEY='gold-pronos-api-football-fixtures-v3';
const SPORT_SCORE_URL='https://sportscore.com/api/v1/fixtures/';
const SPORT_SCORE_CACHE_KEY='gold-pronos-sportscore-live-v1';
function sportScoreStatus(value){
 const v=String(value||'').toLowerCase();
 if(/live|in.?play|in.?progress|playing|1st half|first half|2nd half|second half|half.?time|extra time|penalt|^1h$|^2h$|^ht$|^et$|^p$/.test(v))return 'LIVE';
 if(/finish|full.?time|ended|after.?extra|^ft$|^aet$|^pen$/.test(v))return 'FINISHED';
 return 'SCHEDULED';
}
async function loadSportScoreLive(force=false){
 const now=Date.now();
 if(!force){try{const cache=JSON.parse(localStorage.getItem(SPORT_SCORE_CACHE_KEY)||'null');if(cache&&now-cache.at<20000&&Array.isArray(cache.matches))return cache}catch(_){}}
 const date=new Date().toISOString().slice(0,10);
 const url=SPORT_SCORE_URL+'?sport=football&date='+date+'&status=live&limit=200&src=gold-pronos';
 const data=await get(url,10000);
 const rows=Array.isArray(data?.matches)?data.matches:Array.isArray(data?.fixtures)?data.fixtures:Array.isArray(data?.events)?data.events:Array.isArray(data?.data)?data.data:[];
 const result={at:now,updated:data?.updated||new Date(now).toISOString(),matches:rows};
 try{localStorage.setItem(SPORT_SCORE_CACHE_KEY,JSON.stringify(result))}catch(_){}
 return result;
}
function mergeSportScoreLive(snapshot){
 if(!snapshot||!Array.isArray(snapshot.matches))return {confirmed:0,conflicts:0,changed:0,added:0};
 let confirmed=0,conflicts=0,changed=0,added=0;
 const updatedAt=Date.parse(snapshot.updated||'')||snapshot.at||Date.now();
 for(const row of snapshot.matches){
  const home=String(typeof row.home==='string'?row.home:row.home?.name||row.home_team?.name||row.teams?.home?.name||'').trim();
  const away=String(typeof row.away==='string'?row.away:row.away?.name||row.away_team?.name||row.teams?.away?.name||'').trim();
  const when=Date.parse(row.time||row.date||row.utcDate||row.kickoff||row.fixture?.date||'');
  const rawStatus=row.status?.short||row.status?.type||row.status||row.status_text||row.status_detail||'';
  const status=sportScoreStatus(rawStatus);
  const hs=row.home_score??row.score?.home??row.scores?.home??row.goals?.home??row.teams?.home?.score??null;
  const as=row.away_score??row.score?.away??row.scores?.away??row.goals?.away??row.teams?.away?.score??null;
  const competitionRaw=row.competition||row.competition_name||row.league?.name||row.tournament?.name||'Football international';
  const competitionName=typeof competitionRaw==='string'?competitionRaw:(competitionRaw.name||competitionRaw.displayName||'Football international');
  const slug=String(row.slug||row.match_slug||row.fixture?.slug||'');
  const providerId=String(row.id||row.fixture?.id||slug||'');
  if(!home||!away||!Number.isFinite(when)||status!=='LIVE')continue;
  let match=matches.find(m=>(slug&&m.sportScoreSlug===slug)||(providerId&&m.sportScoreId===providerId));
  if(!match){
   const candidates=matches.filter(m=>providerNorm(m.home)===providerNorm(home)&&providerNorm(m.away)===providerNorm(away));
   match=candidates.find(m=>Math.abs(new Date(m.date).getTime()-when)<5*3600000)||(candidates.length===1?candidates[0]:null);
  }
  if(!match){
   const code=API_LEAGUE_CODES[competitionName.toLowerCase()]||'sportscore:live';
   match={id:'ss-'+(providerId||providerNorm(home)+'-'+providerNorm(away)+'-'+when),sportScoreId:providerId,sportScoreSlug:slug,provider:'SportScore',providers:['SportScore'],code,league:competitionName,competition:competitionName,home,away,homeLogo:row.home_logo||row.home?.logo||row.home_team?.logo||'',awayLogo:row.away_logo||row.away?.logo||row.away_team?.logo||'',homeId:row.home_id||row.home_team?.id||null,awayId:row.away_id||row.away_team?.id||null,homeScore:hs===null?null:Number(hs),awayScore:as===null?null:Number(as),date:new Date(when).toISOString(),status:'LIVE',live:true,finished:false,periodDetail:String(row.status_text||row.status_detail||'En direct'),periodNumber:/second.?half|2nd.?half|deuxième.?mi.?temps|seconde.?mi.?temps/i.test(String(row.status_text||row.status_detail||''))?2:/first.?half|1st.?half|première.?mi.?temps/i.test(String(row.status_text||row.status_detail||''))?1:Number(row.period||0),clockBaseSeconds:(()=>{const raw=String(row.status_text||row.status_detail||'');if(!/\d/.test(raw))return null;const value=clockSeconds(raw);return /second.?half|2nd.?half|deuxième.?mi.?temps|seconde.?mi.?temps/i.test(raw)&&value<2700?value+2700:value})(),clockLabel:(()=>{const x=String(row.status_text||row.status_detail||'').match(/(\d{1,3})\s*['′]?\s*\\+\s*(\d{1,2})/);return x?x[1]+'+'+x[2]:''})(),clockUpdatedAt:Date.now(),clockRunning:!/(half.?time|mi-temps|break)/i.test(String(row.status_text||row.status_detail||'')),venue:row.venue?.name||row.venue||'',raw:row};
   matches.push(match);added++;changed++;confirmed++;continue;
  }
  const before=JSON.stringify([match.homeScore,match.awayScore,match.status,match.live,match.finished,match.scoreConflict]);
  match.sportScoreId=providerId||match.sportScoreId||'';match.sportScoreSlug=slug||match.sportScoreSlug||'';
  match.sportScoreUpdatedAt=updatedAt;
  if(!match.providers)match.providers=['ESPN'];
  if(!match.providers.includes('SportScore'))match.providers.push('SportScore');
  if(match.scoreConflict&&hs!==null&&as!==null&&Number(hs)===Number(match.homeScore)&&Number(as)===Number(match.awayScore))delete match.scoreConflict;
  if(hs!==null&&as!==null&&match.homeScore!==null&&match.awayScore!==null&&(Number(hs)!==Number(match.homeScore)||Number(as)!==Number(match.awayScore))){
   const sameConflict=match.scoreConflict&&match.scoreConflict.espn?.[0]===match.homeScore&&match.scoreConflict.espn?.[1]===match.awayScore&&match.scoreConflict.sportScore?.[0]===Number(hs)&&match.scoreConflict.sportScore?.[1]===Number(as);
   if(!sameConflict)match.scoreConflict={espn:[match.homeScore,match.awayScore],sportScore:[Number(hs),Number(as)],updatedAt};
   match.live=true;match.status='LIVE';match.finished=false;match.periodDetail=row.status_text||match.periodDetail||'En direct';
   conflicts++;if(before!==JSON.stringify([match.homeScore,match.awayScore,match.status,match.live,match.finished,match.scoreConflict]))changed++;continue;
  }
  if(hs!==null&&as!==null){match.homeScore=Number(hs);match.awayScore=Number(as)}
  match.live=true;match.status='LIVE';match.finished=false;
  match.periodDetail=row.status_text||match.periodDetail||'En direct';
  match.clockBaseSeconds=clockSeconds(row.status_text||match.periodDetail)||null;match.clockUpdatedAt=Date.now();match.clockRunning=!/(half.?time|mi-temps|break)/i.test(String(match.periodDetail));
  if(row.home_logo&&!match.homeLogo)match.homeLogo=row.home_logo;if(row.away_logo&&!match.awayLogo)match.awayLogo=row.away_logo;
  confirmed++;if(before!==JSON.stringify([match.homeScore,match.awayScore,match.status,match.live,match.finished,match.scoreConflict]))changed++;
 }
 return {confirmed,conflicts,changed,added};
}
const API_LEAGUE_CODES={'premier league':'eng.1','championship':'eng.2','la liga':'esp.1','laliga':'esp.1','la liga 2':'esp.2','bundesliga':'ger.1','serie a':'ita.1','ligue 1':'fra.1','eredivisie':'ned.1','primeira liga':'por.1','super lig':'tur.1','eliteserien':'nor.1','allsvenskan':'swe.1','super league':'sui.1','saudi pro league':'ksa.1','pro league':'ksa.1','czech liga':'cze.1','fortuna liga':'cze.1','major league soccer':'usa.1','liga i':'rou.1','russian premier league':'rus.1','premier league':'eng.1','chinese super league':'chn.1','j1 league':'jpn.1','brasileirao serie a':'bra.1','serie a':'ita.1','liga profesional argentina':'arg.1','liga profesional':'arg.1','liga mx':'mex.1','uefa champions league':'uefa.champions','uefa europa league':'uefa.europa','uefa conference league':'uefa.europa.conf','afc champions league':'afc.champions','afc champions league elite':'afc.champions','africa cup of nations':'caf.nations','fifa world cup':'fifa.world','world cup':'fifa.world','european championship':'uefa.euro','uefa nations league':'uefa.nations'};
function providerNorm(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
async function apiFootballRequest(body,ms=22000){
 if(API_FOOTBALL_TEMPORARILY_DISABLED){apiFootballUnavailableReason='API-Football temporairement désactivé';return null}
 const db=window.GoldSupabase;if(!db?.functions){apiFootballUnavailableReason='Service de données sécurisé indisponible';return null}
 const result=await withTimeout(db.functions.invoke('football-data-hub',{body}),ms,'Le fournisseur API-Football ne répond pas.');
 if(result.error){apiFootballUnavailableReason=String(result.error.message||result.error);throw result.error}
 const data=result.data||null;
 if(data?.error)apiFootballUnavailableReason=String(data.error);
 else if(data?.configured)apiFootballUnavailableReason='';
 return data;
}
function buildStaticWorldCompetitionCatalog(){
 const year=new Date().getUTCFullYear();
 return leagues.map(([code,label])=>{
  const parts=String(label).split(' · ');
  return {league:{id:code,name:parts.slice(1).join(' · ')||label,type:'Football'},country:{name:parts[0]||'International'},seasons:[{year,current:true,coverage:{fixtures:{events:true,lineups:false,statistics_fixtures:false},standings:false}}]};
 });
}
async function loadApiFootballLeagues(force=false){
 // Découverte publique des compétitions ESPN : le catalogue réel complète les compétitions prioritaires.
 const discovered=[];
 try{
  const data=await get('https://site.api.espn.com/apis/site/v2/sports/soccer',12000);
  const walk=(value,depth=0)=>{
   if(!value||depth>5)return;
   if(Array.isArray(value)){value.forEach(x=>walk(x,depth+1));return}
   if(typeof value!=='object')return;
   const slug=String(value.slug||value.abbreviation||value.shortName||'').trim();
   const name=String(value.name||value.displayName||value.shortName||'').trim();
   const country=String(value.country?.name||value.countryName||value.location||'').trim();
   if(slug&&name&&/^[a-z0-9]+(?:\.[a-z0-9]+){1,3}$/i.test(slug)&&!['soccer'].includes(slug.toLowerCase())){
    const label=(country?country+' · ':'')+name;
    discovered.push([slug,label]);
   }
   for(const [key,item] of Object.entries(value))if(item&&typeof item==='object'&&key!=='logos')walk(item,depth+1);
  };
  walk(data);
 }catch(error){console.warn('[GOLD PRONOS] Répertoire ESPN indisponible ; conservation du catalogue prioritaire.',error?.message||error)}
 const known=new Map(leagues.map(x=>[x[0],x]));
 for(const [code,label] of discovered)if(!known.has(code))known.set(code,[code,label]);
 leagues.splice(0,leagues.length,...known.values());
 worldLeagues=buildStaticWorldCompetitionCatalog();
 worldLeaguesSource='ESPN · répertoire public'+(discovered.length?' · '+discovered.length+' entrées détectées':' · catalogue prioritaire');
 apiFootballUnavailableReason='API-Football désactivé ; sources publiques ESPN et SportScore';
 renderWorldCompetitionCatalog();
 populateStandingsCompetitionOptions();
 return worldLeagues;
}
function classifyWorldCompetition(item){
 const name=String(item?.league?.name||'').toLowerCase();
 if(/women|woman|femenin|feminin|ladies|女/.test(name))return 'Féminin';
 if(/\bu(?:-)?(?:15|16|17|18|19|20|21|23)\b|youth|junior|juvenil/.test(name))return 'Jeunes';
 return 'Autres catégories';
}
function renderWorldCompetitionCatalog(){
 const box=$('world-competition-list');if(!box)return;
 const query=String($('competition-search')?.value||'').trim().toLowerCase();
 const items=worldLeagues.filter(x=>{
  const league=x.league||{},country=x.country||{},seasons=Array.isArray(x.seasons)?x.seasons:[];
  const hay=[league.name,country.name,league.type,classifyWorldCompetition(x),...seasons.map(s=>s.year)].join(' ').toLowerCase();
  return !query||hay.includes(query);
 }).sort((a,b)=>String(a.country?.name||'').localeCompare(String(b.country?.name||''))||String(a.league?.name||'').localeCompare(String(b.league?.name||'')));
 if(!items.length){box.innerHTML=worldLeagues.length?'<div class="notice">Aucune compétition ne correspond à cette recherche.</div>':'<div class="notice">Le catalogue mondial sera affiché dès que la source aura répondu.</div>';return}
 const rows=items.slice(0,1000).map(x=>{
  const league=x.league||{},country=x.country||{},seasons=Array.isArray(x.seasons)?x.seasons:[];
  const season=seasons.find(s=>s.current)||seasons[seasons.length-1]||{};
  const coverage=season.coverage||{},fx=coverage.fixtures||{};
  const features=[fx.events?'Événements':'',fx.lineups?'Compositions':'',fx.statistics_fixtures?'Stats':'',coverage.standings?'Classement':''].filter(Boolean);
  const cat=classifyWorldCompetition(x);
  return '<article class="world-competition"><div><b>'+safe(league.name||'Compétition')+'</b><small>'+safe(country.name||'International')+' · '+safe(league.type||'Football')+' · '+safe(cat)+'</small></div><span class="world-season">'+safe(season.year||'Saison non précisée')+'</span><small class="world-features">'+(features.length?safe(features.join(' · ')):'Couverture détaillée non publiée')+'</small></article>';
 }).join('');
 box.innerHTML='<p class="catalog-count">'+items.length+' compétitions · source '+safe(worldLeaguesSource)+'</p>'+rows+(items.length>1000?'<p class="notice">Affichage des 1 000 premières correspondances. Affine la recherche pour retrouver les autres.</p>':'')+(worldLeaguesSource==='ESPN'?'<p class="notice">Catalogue de secours ESPN : les compétitions connues restent consultables. Les données détaillées API-Football sont momentanément indisponibles.</p>':'');
}
function mapApiFootballFixture(x){
 const f=x.fixture||{},league=x.league||{},teams=x.teams||{},home=teams.home||{},away=teams.away||{},name=String(league.name||'Compétition');
 const code=API_LEAGUE_CODES[name.toLowerCase()]||('api-football:'+String(league.id||'unknown'));
 const statusCode=String(f.status?.short||'NS'),live=['1H','HT','2H','ET','BT','P','LIVE','INT','SUSP'].includes(statusCode),finished=['FT','AET','PEN'].includes(statusCode);
 const national=isNationalCompetition(code)||/^(world|international)$/i.test(String(league.country||''))||/friendlies|world cup|nations league|european championship|africa cup|asian cup|copa america|gold cup/i.test(name);
 return {id:'af-'+String(f.id),apiFootballId:String(f.id),provider:'API-Football',providers:['API-Football'],code,league:name+(league.country?' · '+league.country:''),competition:name,home:home.name||'Équipe inconnue',away:away.name||'Équipe inconnue',homeLogo:national?(league.flag||''):(home.logo||''),awayLogo:national?(league.flag||''):(away.logo||''),homeNational:national,awayNational:national,homeId:home.id||null,awayId:away.id||null,apiHomeId:home.id||null,apiAwayId:away.id||null,homeScore:x.goals?.home??null,awayScore:x.goals?.away??null,date:f.date,status:live?'LIVE':finished?'FINISHED':'SCHEDULED',live,finished,periodDetail:f.status?.long||'',periodNumber:statusCode==='1H'?1:statusCode==='2H'?2:0,clockBaseSeconds:f.status?.elapsed!==null&&f.status?.elapsed!==undefined&&Number.isFinite(Number(f.status.elapsed))?(Number(f.status.elapsed)+Number(f.status.extra||0))*60:null,clockLabel:f.status?.extra&&f.status?.elapsed?String(f.status.elapsed)+'+'+String(f.status.extra):'',clockUpdatedAt:Date.now(),clockRunning:live&&statusCode!=='HT',venue:f.venue?.name||'',source:'API-Football',raw:x};
}
function mergeApiFootballFixtures(rows){
 const extras=[];
 for(const raw of rows||[]){
  const item=mapApiFootballFixture(raw);if(!item.date||item.home==='Équipe inconnue'||item.away==='Équipe inconnue')continue;
  const time=new Date(item.date).getTime();
  const match=matches.find(m=>providerNorm(m.home)===providerNorm(item.home)&&providerNorm(m.away)===providerNorm(item.away)&&Math.abs(new Date(m.date).getTime()-time)<5*3600000);
  if(match){match.apiFootballId=item.apiFootballId;match.apiHomeId=item.apiHomeId||item.homeId||match.apiHomeId||null;match.apiAwayId=item.apiAwayId||item.awayId||match.apiAwayId||null;match.providers=[...new Set([...(match.providers||['ESPN']),'API-Football'])];if(!match.homeLogo)match.homeLogo=item.homeLogo;if(!match.awayLogo)match.awayLogo=item.awayLogo;if(item.venue)match.venue=item.venue;if(item.live||item.finished){const hasBothScores=match.homeScore!==null&&match.homeScore!==undefined&&match.awayScore!==null&&match.awayScore!==undefined&&item.homeScore!==null&&item.homeScore!==undefined&&item.awayScore!==null&&item.awayScore!==undefined;const differs=hasBothScores&&(Number(match.homeScore)!==Number(item.homeScore)||Number(match.awayScore)!==Number(item.awayScore));if(differs){match.scoreConflict={...(match.scoreConflict||{}),existing:[Number(match.homeScore),Number(match.awayScore)],apiFootball:[Number(item.homeScore),Number(item.awayScore)],updatedAt:Date.now()};}else{match.homeScore=item.homeScore;match.awayScore=item.awayScore;if(match.scoreConflict?.apiFootball)delete match.scoreConflict;}match.live=item.live;match.finished=item.finished;match.status=item.status;match.periodDetail=item.periodDetail;match.clockBaseSeconds=item.clockBaseSeconds;match.clockLabel=item.clockLabel||'';match.clockUpdatedAt=Date.now();match.clockRunning=item.clockRunning}continue}
  if(!matches.some(m=>m.apiFootballId===item.apiFootballId))extras.push(item);
 }
 return extras;
}
function nowDateYear(timestamp=Date.now()){return new Date(timestamp).getUTCFullYear()}
const ESPN_TEAM_HISTORY_CACHE_KEY='gold-pronos-espn-team-history-v4';
const API_FOOTBALL_TEAM_HISTORY_CACHE_KEY='gold-pronos-api-team-history-v3';
let espnHistoryBatchTimer=null;
async function loadEspnTeamHistory(){
 const now=Date.now(),cache=(()=>{try{return JSON.parse(localStorage.getItem(ESPN_TEAM_HISTORY_CACHE_KEY)||'{}')}catch(_){return {}}})();
 // Récupère les historiques des clubs et sélections. ESPN ne fournit pas toujours le calendrier passé des équipes nationales.
 const upcoming=matches.filter(m=>!m.live&&!m.finished&&Date.parse(m.date)>now&&Date.parse(m.date)<=now+14*86400000&&m.code&&providerNorm(m.home)&&providerNorm(m.away));
 const teams=new Map();
 for(const m of upcoming){
  const kickoff=Date.parse(m.date),national=!!(m.homeNational||m.awayNational||isNationalCompetition(m.code));
  const addTeam=(name,id,apiId,venue)=>{
   if(!providerNorm(name)||(id&&recent(name,m.id,null,id,m.source,apiId).length>=5&&recent(name,m.id,venue,id,m.source,apiId).length>=2))return;
   const key=String(m.code)+'|'+(id?String(id):'name:'+providerNorm(name)),previous=teams.get(key);
   if(!previous||kickoff<previous.kickoff)teams.set(key,{code:String(m.code),id:id?String(id):null,team:name,apiFootballId:apiId||(String(m.code).startsWith('api-football:')?id:null),national,kickoff});
  };
  addTeam(m.home,m.homeId,m.apiHomeId,'home');addTeam(m.away,m.awayId,m.apiAwayId,'away');
 }
 const allTasks=[...teams.values()].filter(x=>x.id&&!String(x.code).startsWith('api-football:'));const espnHistoryCursorKey='gold-pronos-espn-team-history-cursor-v1',cursorValue=(()=>{try{return Number(localStorage.getItem(espnHistoryCursorKey)||0)}catch(_){return 0}})(),taskOffset=allTasks.length?((Number.isFinite(cursorValue)?Math.max(0,Math.floor(cursorValue)):0)%allTasks.length):0;const rotatedTasks=[...allTasks.slice(taskOffset),...allTasks.slice(0,taskOffset)];const tasks=[];let nationalTaskCount=0;
 for(const item of rotatedTasks){
  const e=cache[item.code+'|'+item.id],fresh=e&&now-Number(e.at||0)<(e.events?.length?6*60*60*1000:10*60*1000)&&Array.isArray(e.events);
  if(fresh)continue;
  if(item.national&&nationalTaskCount>=20)continue;
  tasks.push(item);if(item.national)nationalTaskCount++;
  if(tasks.length>=30)break;
 }
 let cursor=0,added=0,failed=0;
 const workers=Array.from({length:6},async()=>{while(true){
  const i=cursor++;if(i>=tasks.length)break;const item=tasks[i],key=item.code+'|'+item.id;
  try{
   // Pour les sélections, un historique limité à la seule compétition (ex. Nations League)
   // peut ne contenir que quatre matchs. On complète avec les autres compétitions officielles
   // de la même confédération et les amicaux, sans mélanger les identifiants d'équipes.
   const year=nowDateYear(now);
   const seniorCodes=item.national?nationalHistoryCompetitionCodes(item):[item.code];
   // Pour les clubs, récupérer aussi la saison précédente : la seule saison par défaut
   // laisse trop souvent un échantillon trop court en début de championnat.
   // Pour les sélections, élargir sur trois années dans la compétition principale
   // et deux années dans les compétitions complémentaires.
   const requests=[...new Set(seniorCodes)].flatMap(code=>(item.national?(code===item.code?[year,year-1,year-2]:[year,year-1]):[year,year-1,null]).map(season=>({code,season})));
   const responses=await Promise.allSettled(requests.map(({code,season})=>{
    const query=season?'?season='+encodeURIComponent(String(season))+'&region=fr&lang=fr':'?region=fr&lang=fr';
    return get(API+code+'/teams/'+encodeURIComponent(item.id)+'/schedule'+query,15000);
   }));
   const byId=new Map();let successful=0;
   for(let j=0;j<responses.length;j++){
    const response=responses[j];if(response.status!=='fulfilled')continue;
    successful++;
    const data=response.value,events=Array.isArray(data?.events)?data.events:Array.isArray(data?.items)?data.items:[];
    for(const event of events){const id=String(event?.id||event?.uid||'');if(id&&!byId.has(id))byId.set(id,{event,code:requests[j].code});}
   }
   const events=[...byId.values()];
   if(events.length)cache[key]={at:now,events,seasons:requests.map(x=>x.season).filter(Boolean),historyCodes:seniorCodes,successfulSeasons:successful};
   else{cache[key]={at:now,events:[],seasons:requests.map(x=>x.season).filter(Boolean),historyCodes:seniorCodes,successfulSeasons:successful};failed++;console.warn('Historique ESPN vide pour '+item.team+' ('+seniorCodes.join(', ')+'), saisons '+year+', '+(year-1)+', '+(year-2)+'.')}
  }catch(error){failed++;console.warn('Historique ESPN indisponible pour '+item.team,error?.message||error);cache[key]={at:now,events:[]}}
 }});
 await Promise.all(workers);
 if(allTasks.length){try{localStorage.setItem(espnHistoryCursorKey,String((taskOffset+30)%allTasks.length))}catch(_){}}
 try{localStorage.setItem(ESPN_TEAM_HISTORY_CACHE_KEY,JSON.stringify(cache))}catch(_){}
 try{window.dispatchEvent(new Event('gold-pronos-team-history-updated'))}catch(_){}
 const seen=new Set(matches.map(m=>String(m.id)));
 for(const item of teams.values()){
  const entry=cache[item.code+'|'+item.id];if(!Array.isArray(entry?.events))continue;
  for(const historyEntry of entry.events){
   const event=historyEntry?.event||historyEntry,historyCode=historyEntry?.code||item.code;
   const mapped=mapEvent(event,historyCode,'Historique des équipes');
   if(!mapped||!mapped.id||seen.has(String(mapped.id))||!mapped.finished||mapped.homeScore===null||mapped.awayScore===null)continue;
   const time=Date.parse(mapped.date);if(!Number.isFinite(time)||time>now||time<now-730*86400000)continue;
   matches.push(mapped);seen.add(String(mapped.id));added++;
  }
 }
 if(API_FOOTBALL_TEMPORARILY_DISABLED){
  matches.sort((a,b)=>new Date(a.date)-new Date(b.date));
  // Traiter le calendrier par lots successifs : une seule passe de 30 équipes laissait
  // la majorité des clubs sans historique jusqu'à une nouvelle visite de l'application.
  renderPicks();renderVIP();renderPersonalizedHome();
  const hasMoreHistoryTasks=allTasks.some(item=>{
   const entry=cache[item.code+'|'+item.id];
   const fresh=entry&&now-Number(entry.at||0)<(entry.events?.length?6*60*60*1000:10*60*1000)&&Array.isArray(entry.events);
   return !fresh;
  });
  if(hasMoreHistoryTasks&&!espnHistoryBatchTimer){
   espnHistoryBatchTimer=setTimeout(()=>{
    espnHistoryBatchTimer=null;
    loadEspnTeamHistory().catch(error=>console.warn('Lot suivant des historiques ESPN indisponible',error?.message||error));
   },1500);
  }
  const apiUnconfirmed=[...teams.values()].filter(item=>recent(item.team,'__history_probe__',null,item.id,'espn',item.apiFootballId).length<5).length;
  console.info('[GOLD PRONOS] Historiques clubs : '+added+' résultats ajoutés ; '+tasks.length+'/'+allTasks.length+' équipes traitées dans ce lot ; '+apiUnconfirmed+' équipes encore sous-échantillonnées.');
  return {teams:teams.size,requested:tasks.length,added,failed,apiRequested:0,apiAdded:0,apiFailed:0,apiUnconfirmed};
 }
 // Repli API-Football : recherche les équipes par nom puis récupère leurs 10 derniers matchs terminés.
 // Limite de 12 équipes par passage pour protéger le quota du fournisseur.
 let apiRequested=0,apiAdded=0,apiFailed=0;
 const apiCache=(()=>{try{return JSON.parse(localStorage.getItem(API_FOOTBALL_TEAM_HISTORY_CACHE_KEY)||'{}')}catch(_){return {}}})();
 const historyCacheKey=item=>providerNorm(item.team)+'|'+String(item.apiFootballId|| (item.id?'espn:'+item.id:'name'));
 const missingByKey=new Map();
 for(const item of teams.values())if(recent(item.team,'__history_probe__',null,item.id,'espn',item.apiFootballId).length<5){
  const key=historyCacheKey(item),previous=missingByKey.get(key);
  if(!previous||(!previous.national&&item.national)||item.kickoff<previous.kickoff)missingByKey.set(key,item);
 }
 const missing=[...missingByKey.values()].sort((a,b)=>a.kickoff-b.kickoff||Number(!!b.national)-Number(!!a.national));
 const cursorKey='gold-pronos-api-team-history-cursor-v2',cursorRaw=(()=>{try{return Number(localStorage.getItem(cursorKey)||0)}catch(_){return 0}})();
 const historyCursor=missing.length?((Number.isFinite(cursorRaw)?Math.max(0,Math.floor(cursorRaw)):0)%missing.length):0;
 const rotated=[...missing.slice(historyCursor),...missing.slice(0,historyCursor)],apiTasks=[];
 for(const item of rotated){
  const entry=apiCache[historyCacheKey(item)],age=entry?now-Number(entry.at||0):Infinity;
  if(!(entry&&age<(Array.isArray(entry.fixtures)&&entry.fixtures.length?6*60*60*1000:5*60*1000)))apiTasks.push(item);
  if(apiTasks.length>=12)break;
 }
 if(apiTasks.length&&missing.length){
  const lastKey=historyCacheKey(apiTasks[apiTasks.length-1]),lastIndex=missing.findIndex(item=>historyCacheKey(item)===lastKey);
  try{localStorage.setItem(cursorKey,String((lastIndex+1)%missing.length))}catch(_){}
 }
 if(apiTasks.length){
  apiRequested=apiTasks.length;
  try{
   const data=await apiFootballRequest({action:'team-history',teams:apiTasks.map(item=>({name:item.team,apiFootballId:item.apiFootballId||undefined,national:!!item.national}))},45000);
   if(!data?.configured||!Array.isArray(data.teams))throw new Error(data?.error||'Historique API-Football indisponible');
   for(let i=0;i<apiTasks.length;i++){
    const item=apiTasks[i],result=data.teams[i],key=historyCacheKey(item);
    if(!result?.resolved||!Array.isArray(result.fixtures)){apiFailed++;apiCache[key]={at:now,fixtures:[],error:result?.error||'Équipe non résolue'};continue}
    apiCache[key]={at:now,fixtures:result.fixtures,teamId:result.teamId||null}; 
   }
  }catch(error){apiFailed+=apiTasks.length;console.warn('Repli API-Football historique indisponible',error?.message||error);for(const item of apiTasks)apiCache[historyCacheKey(item)]={at:now,fixtures:[],error:String(error?.message||error)}}
 }
 // Relie les identifiants API-Football résolus aux rencontres ESPN à venir.
 // Sans ce pont, un alias de nom (ex. nom court ESPN vs nom officiel API) fait perdre
 // les historiques pourtant téléchargés pour la même équipe.
 for(const item of missing){
  const entry=apiCache[historyCacheKey(item)];
  if(!entry?.teamId)continue;
  for(const fixture of upcoming){
   if(String(fixture.code)!==String(item.code))continue;
   if((item.id&&String(fixture.homeId||'')===String(item.id))||(!item.id&&providerNorm(fixture.home)===providerNorm(item.team)))fixture.apiHomeId=String(entry.teamId);
   if((item.id&&String(fixture.awayId||'')===String(item.id))||(!item.id&&providerNorm(fixture.away)===providerNorm(item.team)))fixture.apiAwayId=String(entry.teamId);
  }
 }
 const apiSeen=new Set(matches.map(m=>String(m.apiFootballId||m.id)));
 for(const item of missing){
  const entry=apiCache[historyCacheKey(item)];if(!Array.isArray(entry?.fixtures))continue;
  for(const raw of entry.fixtures){
   const mapped=mapApiFootballFixture(raw);
   if(!mapped||!mapped.apiFootballId||!mapped.finished||mapped.homeScore===null||mapped.awayScore===null)continue;
   const time=Date.parse(mapped.date);if(!Number.isFinite(time)||time>now||time<now-730*86400000)continue;
   const id=String(mapped.apiFootballId);if(apiSeen.has(id))continue;
   const duplicate=matches.find(existing=>{
    if(Math.abs(Date.parse(existing.date)-time)>=5*3600000)return false;
    const sameTeams=providerNorm(existing.home)===providerNorm(mapped.home)&&providerNorm(existing.away)===providerNorm(mapped.away);
    const sameProviderIds=!!mapped.apiHomeId&&!!mapped.apiAwayId&&String(existing.apiHomeId||'')===String(mapped.apiHomeId)&&String(existing.apiAwayId||'')===String(mapped.apiAwayId);
    return sameTeams||sameProviderIds;
   });
   if(duplicate){
    duplicate.apiFootballId=id;duplicate.apiHomeId=mapped.apiHomeId;duplicate.apiAwayId=mapped.apiAwayId;
    duplicate.providers=[...new Set([...(duplicate.providers||[duplicate.source||'ESPN']),'API-Football'])];
    const hasScores=duplicate.homeScore!==null&&duplicate.homeScore!==undefined&&duplicate.awayScore!==null&&duplicate.awayScore!==undefined;
    if(hasScores&&(Number(duplicate.homeScore)!==Number(mapped.homeScore)||Number(duplicate.awayScore)!==Number(mapped.awayScore))){
     duplicate.scoreConflict={existing:[Number(duplicate.homeScore),Number(duplicate.awayScore)],apiFootball:[Number(mapped.homeScore),Number(mapped.awayScore)],updatedAt:now};
    }else{
     if(!hasScores){duplicate.homeScore=mapped.homeScore;duplicate.awayScore=mapped.awayScore;}
     duplicate.finished=true;duplicate.live=false;duplicate.status='FINISHED';
    }
    apiSeen.add(id);continue;
   }
   matches.push(mapped);apiSeen.add(id);apiAdded++;
  }
 }
 try{localStorage.setItem(API_FOOTBALL_TEAM_HISTORY_CACHE_KEY,JSON.stringify(apiCache))}catch(_){}
 if(added||apiAdded)matches.sort((a,b)=>new Date(a.date)-new Date(b.date));
 const apiUnconfirmed=missing.filter(item=>recent(item.team,'__history_probe__',null,item.id,'espn',item.apiFootballId).length<5).length;
 return {teams:teams.size,requested:tasks.length,added,failed,apiRequested,apiAdded,apiFailed,apiUnconfirmed};
}
const API_FOOTBALL_LIVE_CACHE_KEY='gold-pronos-api-football-live-v1';
async function loadApiFootballLive(force=false){
 if(API_FOOTBALL_TEMPORARILY_DISABLED)return [];
 const now=Date.now();
 if(!force){try{const cache=JSON.parse(localStorage.getItem(API_FOOTBALL_LIVE_CACHE_KEY)||'null');if(cache&&now-cache.at<30*1000&&Array.isArray(cache.fixtures))return cache.fixtures}catch(_){}}
 const data=await apiFootballRequest({action:'live'});
 if(!data?.configured||!Array.isArray(data.fixtures))return [];
 try{localStorage.setItem(API_FOOTBALL_LIVE_CACHE_KEY,JSON.stringify({at:now,fixtures:data.fixtures}))}catch(_){}
 return data.fixtures;
}
function mergeApiFootballLiveFixtures(rows){
 let changed=false,added=0;
 for(const raw of rows||[]){
  const item=mapApiFootballFixture(raw);
  if(!item.date||item.home==='Équipe inconnue'||item.away==='Équipe inconnue')continue;
  let match=matches.find(m=>m.apiFootballId===item.apiFootballId);
  if(!match){
   const time=Date.parse(item.date);
   match=matches.find(m=>providerNorm(m.home)===providerNorm(item.home)&&providerNorm(m.away)===providerNorm(item.away)&&Math.abs(Date.parse(m.date)-time)<5*3600000);
  }
  if(!match){matches.push(item);added++;changed=true;continue}
  const before=JSON.stringify([match.live,match.finished,match.status,match.homeScore,match.awayScore,match.periodDetail]);
  match.apiFootballId=item.apiFootballId;match.apiHomeId=item.apiHomeId||item.homeId||match.apiHomeId||null;match.apiAwayId=item.apiAwayId||item.awayId||match.apiAwayId||null;
  match.providers=[...new Set([...(match.providers||['ESPN']),'API-Football'])];
  const hasBothScores=match.homeScore!==null&&match.homeScore!==undefined&&item.homeScore!==null&&item.homeScore!==undefined&&match.awayScore!==null&&match.awayScore!==undefined&&item.awayScore!==null&&item.awayScore!==undefined;
  const scoreDiffers=hasBothScores&&(Number(match.homeScore)!==Number(item.homeScore)||Number(match.awayScore)!==Number(item.awayScore));
  if(scoreDiffers){match.scoreConflict={...(match.scoreConflict||{}),existing:[Number(match.homeScore),Number(match.awayScore)],apiFootball:[Number(item.homeScore),Number(item.awayScore)],updatedAt:Date.now()};}else if(!match.scoreConflict){match.homeScore=item.homeScore;match.awayScore=item.awayScore;}
  match.live=item.live;match.finished=item.finished;match.status=item.status;
  match.periodDetail=item.periodDetail;match.clockBaseSeconds=item.clockBaseSeconds;
  match.clockLabel=item.clockLabel;match.clockUpdatedAt=Date.now();match.clockRunning=item.clockRunning;
  if(!match.homeLogo)match.homeLogo=item.homeLogo;if(!match.awayLogo)match.awayLogo=item.awayLogo;
  if(!match.venue)match.venue=item.venue;
  if(before!==JSON.stringify([match.live,match.finished,match.status,match.homeScore,match.awayScore,match.periodDetail]))changed=true;
 }
 return {changed,added,count:(rows||[]).length};
}
async function loadApiFootballFixtures(force=false){
 if(API_FOOTBALL_TEMPORARILY_DISABLED)return [];
 const now=Date.now();
 if(!force){try{const cache=JSON.parse(localStorage.getItem(API_FOOTBALL_CACHE_KEY)||'null'),age=now-Number(cache?.at||0);if(cache&&Array.isArray(cache.fixtures)&&age<(cache.fixtures.length?6*60*60*1000:10*60*1000))return cache.fixtures}catch(_){}}
 const start=new Date();start.setUTCHours(0,0,0,0);start.setUTCDate(start.getUTCDate()-90);
 const end=new Date();end.setUTCHours(0,0,0,0);end.setUTCDate(end.getUTCDate()+14);
 // Historique partagé par toutes les compétitions : plages de 31 jours, cache long car les résultats passés changent rarement.
 const ranges=[];
 for(let from=new Date(start);from<=end;){
  const to=new Date(from);to.setUTCDate(to.getUTCDate()+30);if(to>end)to.setTime(end.getTime());
  ranges.push({from:new Date(from),to});
  from=new Date(to);from.setUTCDate(from.getUTCDate()+1);
 }
 const results=await Promise.all(ranges.map(range=>apiFootballRequest({
  action:'fixtures',
  from:range.from.toISOString().slice(0,10),
  to:range.to.toISOString().slice(0,10),
  timezone:'Africa/Porto-Novo'
 }).catch(error=>{console.warn('Plage API-Football indisponible',error?.message||error);return null})));
 const rows=results.flatMap(data=>data?.configured&&Array.isArray(data.fixtures)?data.fixtures:[]);
 const unique=[...new Map(rows.map(x=>[String(x.fixture?.id||x.fixture?.date+'-'+x.teams?.home?.id+'-'+x.teams?.away?.id),x])).values()];
 try{localStorage.setItem(API_FOOTBALL_CACHE_KEY,JSON.stringify({at:now,fixtures:unique}))}catch(_){}
 return unique;
}
function renderApiFootballDetail(m,data){
 const apiLineupGroups=officialLineups({lineups:data.lineups});const validApiLineups=lineupsMatchFixture(apiLineupGroups,m)?apiLineupGroups:[];m.apiFootballLineupsLoaded=validApiLineups.length>0;if(validApiLineups.length)m.lineups=validApiLineups;
 const panels=$('match-detail').querySelectorAll('[data-md-panel]');
 const f=data.fixture?.[0]||{},venue=f.fixture?.venue||{},referee=f.fixture?.referee||'';
 if(venue.name)m.venue=venue.name;if(venue.city)m.venueCity=venue.city;
 const fs=f.fixture?.status||{};if(fs.elapsed!=null&&m.live){m.clockBaseSeconds=(Number(fs.elapsed)+Number(fs.extra||0))*60;m.clockUpdatedAt=Date.now();m.clockRunning=String(fs.short||'').toUpperCase()!=='HT';m.clockLabel=fs.extra?String(fs.elapsed)+'+'+String(fs.extra):'';}
 const info=[['Compétition',f.league?.name],['Journée',f.league?.round],['Stade',venue.name],['Ville',venue.city],['Arbitre',referee],['Date',f.fixture?.date?appDate(f.fixture.date,{dateStyle:'full',timeStyle:'short'}):'']];
 const rows=info.filter(x=>x[1]).map(x=>'<div class="md-note"><b>'+safe(x[0])+' :</b> '+safe(x[1])+'</div>').join('');
 const overview='<section class="md-stat-card"><h3>Informations du match</h3>'+rows+'<p class="md-note">Source complémentaire : API-Football. Les informations absentes ne sont pas estimées.</p></section>';
 const stats=(data.statistics||[]).map(team=>'<section class="md-stat-card"><h3>'+safe(team.team?.name||'Équipe')+'</h3>'+((team.statistics||[]).map(stat=>'<div class="md-form-row"><span>'+safe(stat.type||'Statistique')+'</span><b>'+safe(stat.value??'—')+'</b></div>').join('')||'<p class="md-note">Statistiques non publiées.</p>')+'</section>').join('')||'<p class="md-note">Aucune statistique détaillée transmise par le fournisseur.</p>';
 const lineups=validApiLineups.length?lineupHtml(validApiLineups):'<p class="md-note">Compositions non communiquées par le fournisseur pour ces deux équipes.</p>';
 const events=(data.events||[]).map(e=>'<div class="md-form-row"><b>'+safe((e.time?.elapsed??'')+(e.time?.extra?'+ '+e.time.extra:'')+'′')+'</b><span>'+safe(e.team?.name||'')+' · '+safe(e.player?.name||'')+'</span><small>'+safe(e.type||'')+' · '+safe(e.detail||'')+'</small></div>').join('')||'<p class="md-note">Aucun événement détaillé transmis par le fournisseur.</p>';
 const players=(data.players||[]).map(team=>{const rows=(team.players||[]).map(p=>{const st=p.statistics?.[0]||{},g=st.games||{},go=st.goals||{},sh=st.shots||{},pa=st.passes||{},ta=st.tackles||{},ca=st.cards||{};const values=[['Minutes',g.minutes],['Buts',go.total],['Passes décisives',go.assists],['Tirs',sh.total],['Tirs cadrés',sh.on],['Passes',pa.total],['Précision passes',pa.accuracy==null?'':pa.accuracy+'%'],['Tacles',ta.total],['Interceptions',ta.interceptions],['Jaunes',ca.yellow],['Rouges',ca.red],['Note',g.rating]].filter(x=>x[1]!==null&&x[1]!==undefined&&x[1]!=='');return '<article class="md-player-stat"><b>'+safe(p.player?.name||'Joueur')+'</b><span>'+safe(g.position||'')+(g.number?' · #'+g.number:'')+'</span><small>'+values.map(x=>safe(x[0])+': '+safe(x[1])).join(' · ')+'</small></article>'}).join('');return rows?'<section class="md-stat-card"><h3>'+safe(team.team?.name||'Équipe')+'</h3>'+rows+'</section>':''}).join('')||'<p class="md-note">Le fournisseur n’a transmis aucune statistique individuelle exploitable pour ce match.</p>';
 const content={overview,stats,lineups,events,players,form:'<p class="md-note">La forme récente sera ajoutée lorsque le fournisseur publiera l’historique correspondant.</p>',series:'<p class="md-note">Les séries sont calculées à partir des résultats vérifiés chargés.</p>',standings:'<p class="md-note">Classement non communiqué pour cette compétition par ce fournisseur.</p>',h2h:'<p class="md-note">Les confrontations directes ne sont pas disponibles dans cette réponse fournisseur.</p>'};
 for(const panel of panels)panel.innerHTML=content[panel.dataset.mdPanel]||'';
 if(data.partial&&Array.isArray(data.errors)&&data.errors.length){const note='<p class="md-note">Certaines rubriques n’ont pas répondu : '+safe(data.errors.join(' · '))+'</p>';$('match-detail').querySelector('[data-md-panel="overview"]')?.insertAdjacentHTML('beforeend',note)}
}

function crestUrl(team){const list=Array.isArray(team?.logos)?team.logos:[];const item=list.find(x=>x?.href&&(/default|full|primary/i.test((x.rel||[]).join(' '))||!x.rel))||list.find(x=>x?.href);const url=item?.href||team?.logo||team?.crest||'';try{const u=new URL(url);return u.protocol==='https:'?u.href:''}catch(_){return ''}}
function isNationalCompetition(code){const value=String(code||'').toLowerCase();return ['fifa.world','fifa.worldq.uefa','fifa.worldq.conmebol','fifa.worldq.concacaf','fifa.worldq.afc','fifa.worldq.caf','fifa.worldq.ofc','fifa.friendly','fifa.friendly.w','caf.nations','uefa.euro','uefa.nations','conmebol.copa','concacaf.gold','afc.asian','uefa.u21','fifa.world.u20','fifa.world.u17','fifa.wwc','fifa.wworld.u17','conmebol.america.femenina'].includes(value)||(/(?:international|national|fifa|world|qualif|nations|copa|africa|gold.?cup|asian|friendly)/i.test(value)&&!/(?:club|league).?friend/i.test(value))}
function nationalHistoryCompetitionCodes(item){
 const code=String(item?.code||'').toLowerCase();
 if(code.includes('uefa'))return ['uefa.nations','fifa.worldq.uefa','fifa.friendly','uefa.euro','fifa.world'];
 if(code.includes('caf'))return ['caf.nations','fifa.worldq.caf','fifa.friendly','fifa.world'];
 if(code.includes('conmebol'))return ['conmebol.copa','fifa.worldq.conmebol','fifa.friendly','fifa.world'];
 if(code.includes('concacaf'))return ['concacaf.gold','fifa.worldq.concacaf','fifa.friendly','fifa.world'];
 if(code.includes('afc'))return ['afc.asian','fifa.worldq.afc','fifa.friendly','fifa.world'];
 if(code.includes('ofc'))return ['fifa.worldq.ofc','fifa.friendly','fifa.world'];
 const name=String(item?.team||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\\s+/g,' ').trim();
 const groups=[
  ['uefa','albania andorra armenia austria azerbaijan belarus belgium bosnia and herzegovina bulgaria croatia cyprus czech republic czechia denmark england estonia faroe islands finland france georgia germany gibraltar greece hungary iceland israel italy kazakhstan kosovo latvia liechtenstein lithuania luxembourg malta moldova montenegro netherlands north macedonia northern ireland norway poland portugal republic of ireland romania russia san marino scotland serbia slovakia slovenia spain sweden switzerland turkey ukraine wales'],
  ['caf','algeria angola benin botswana burkina faso burundi cameroon cape verde central african republic chad comoros congo dr congo democratic republic of the congo ivory coast cote d ivoire cote divoire djibouti egypt equatorial guinea eritrea eswatini ethiopia gabon gambia ghana guinea guinea bissau kenya lesotho liberia libya madagascar malawi mali mauritania mauritius morocco mozambique namibia niger nigeria rwanda sao tome senegal seychelles sierra leone somalia south africa south sudan sudan tanzania togo tunisia uganda zambia zimbabwe'],
  ['conmebol','argentina bolivia brazil brasil chile colombia ecuador paraguay peru uruguay venezuela'],
  ['concacaf','antigua and barbuda aruba bahamas barbados belize bermuda british virgin islands canada cayman islands costa rica cuba curacao dominica dominican republic el salvador grenada guatemala guyana haiti honduras jamaica mexico montserrat nicaragua panama puerto rico saint kitts and nevis saint lucia saint vincent and the grenadines suriname trinidad and tobago united states usa'],
  ['afc','afghanistan australia bahrain bangladesh bhutan brunei cambodia china chinese taipei guam hong kong india indonesia iran iraq japan jordan kuwait kyrgyzstan laos lebanon macau malaysia maldives mongolia myanmar nepal north korea oman pakistan palestine philippines qatar saudi arabia singapore south korea korea republic republic of korea sri lanka syria tajikistan thailand timor leste turkmenistan united arab emirates uae uzbekistan vietnam yemen'],
  ['ofc','american samoa cook islands fiji new caledonia new zealand papua new guinea samoa solomon islands tahiti tonga vanuatu']
 ];
 for(const [confed,countries] of groups)if((' '+countries.split(' ').join(' ')+' ').includes(' '+name+' ')){
  if(confed==='uefa')return ['uefa.nations','fifa.worldq.uefa','fifa.friendly','uefa.euro','fifa.world'];
  if(confed==='caf')return ['caf.nations','fifa.worldq.caf','fifa.friendly','fifa.world'];
  if(confed==='conmebol')return ['conmebol.copa','fifa.worldq.conmebol','fifa.friendly','fifa.world'];
  if(confed==='concacaf')return ['concacaf.gold','fifa.worldq.concacaf','fifa.friendly','fifa.world'];
  if(confed==='afc')return ['afc.asian','fifa.worldq.afc','fifa.friendly','fifa.world'];
  return ['fifa.worldq.ofc','fifa.friendly','fifa.world'];
 }
 return [item.code,'fifa.friendly','fifa.world'];
}
const FIFA_TO_ISO2={ENG:'gb-eng',SCO:'gb-sct',WAL:'gb-wls',NIR:'gb-nir',FRA:'fr',GER:'de',ESP:'es',ITA:'it',POR:'pt',NED:'nl',BEL:'be',SUI:'ch',AUT:'at',DEN:'dk',SWE:'se',NOR:'no',FIN:'fi',POL:'pl',CZE:'cz',SVK:'sk',CRO:'hr',SRB:'rs',BIH:'ba',SVN:'si',HUN:'hu',ROU:'ro',BUL:'bg',GRE:'gr',TUR:'tr',UKR:'ua',RUS:'ru',IRL:'ie',ISL:'is',USA:'us',CAN:'ca',MEX:'mx',BRA:'br',ARG:'ar',URU:'uy',CHI:'cl',COL:'co',ECU:'ec',PER:'pe',PAR:'py',BOL:'bo',JPN:'jp',KOR:'kr',CHN:'cn',AUS:'au',NZL:'nz',IRN:'ir',KSA:'sa',QAT:'qa',UAE:'ae',IRQ:'iq',JOR:'jo',UZB:'uz',IND:'in',SEN:'sn',CIV:'ci',NGA:'ng',GHA:'gh',CMR:'cm',MAR:'ma',ALG:'dz',TUN:'tn',EGY:'eg',RSA:'za',COD:'cd',CGO:'cg',BFA:'bf',MLI:'ml',GNB:'gw',CPV:'cv',GAB:'ga',ANG:'ao',ZAM:'zm',ZIM:'zw',MOZ:'mz',TAN:'tz',UGA:'ug',KEN:'ke',ETH:'et',BEN:'bj',TOG:'tg',GUI:'gn',LBR:'lr',SLE:'sl',MTN:'mr',NAM:'na',BOT:'bw',MAD:'mg',COM:'km',LES:'ls',SWZ:'sz',HAI:'ht',JAM:'jm',CRC:'cr',PAN:'pa',HON:'hn',GUA:'gt',SLV:'sv',TRI:'tt',CUB:'cu',DOM:'do',PUR:'pr',FRO:'fo',LUX:'lu',EST:'ee',LVA:'lv',LTU:'lt',GEO:'ge',ARM:'am',AZE:'az',KAZ:'kz',THA:'th',VIE:'vn',MAS:'my',IDN:'id',PHI:'ph',HKG:'hk',TPE:'tw',GBR:'gb',CHE:'ch',DEU:'de',PRT:'pt',NLD:'nl',DNK:'dk',HRV:'hr',BGR:'bg',GRC:'gr',SVK:'sk',SVN:'si',HUN:'hu',ROU:'ro',AUT:'at',LUX:'lu',CYP:'cy',MLT:'mt',MDA:'md',MNE:'me',MKD:'mk',BLR:'by',LTU:'lt',LVA:'lv',EST:'ee',GEO:'ge',ARM:'am',AZE:'az',KAZ:'kz',KGZ:'kg',TJK:'tj',TKM:'tm',UZB:'uz',AFG:'af',ALB:'al',AND:'ad',ATG:'ag',ARU:'aw',BAH:'bs',BAN:'bd',BAR:'bb',BER:'bm',BLR:'by',BLZ:'bz',BRU:'bn',BDI:'bi',CAM:'kh',CAF:'cf',CHA:'td',CYP:'cy',DMA:'dm',DJI:'dj',ERI:'er',EQG:'gq',FIJ:'fj',GAM:'gm',GRN:'gd',GUY:'gy',ISR:'il',KOS:'xk',KGZ:'kg',LIE:'li',LBA:'ly',LCA:'lc',MAC:'mo',MWI:'mw',MDV:'mv',MLT:'mt',MDA:'md',MNE:'me',MGL:'mn',MYA:'mm',NEP:'np',NCL:'nc',PAK:'pk',PNG:'pg',PRK:'kp',RWA:'rw',SAM:'ws',SEY:'sc',SKN:'kn',SOL:'sb',SOM:'so',SSD:'ss',STP:'st',SUD:'sd',SUR:'sr',SYR:'sy',TJK:'tj',TKM:'tm',TLS:'tl',TAH:'pf',VIN:'vc',VAN:'vu',YEM:'ye'};
const COUNTRY_TO_ISO2={'benin':'bj','france':'fr','germany':'de','espagne':'es','spain':'es','italie':'it','italy':'it','portugal':'pt','pays bas':'nl','netherlands':'nl','belgique':'be','belgium':'be','suisse':'ch','switzerland':'ch','angleterre':'gb-eng','england':'gb-eng','ecosse':'gb-sct','scotland':'gb-sct','pays de galles':'gb-wls','wales':'gb-wls','irlande du nord':'gb-nir','northern ireland':'gb-nir','etats unis':'us','united states':'us','usa':'us','bresil':'br','brazil':'br','argentine':'ar','argentina':'ar','maroc':'ma','morocco':'ma','senegal':'sn','cote divoire':'ci','ivory coast':'ci','nigeria':'ng','cameroun':'cm','cameroon':'cm','ghana':'gh','algerie':'dz','algeria':'dz','tunisie':'tn','tunisia':'tn','afrique du sud':'za','south africa':'za','republique democratique du congo':'cd','congo dr':'cd','japon':'jp','japan':'jp','coree du sud':'kr','south korea':'kr','korea republic':'kr','chine':'cn','china':'cn','australie':'au','australia':'au','nouvelle zelande':'nz','new zealand':'nz','arabie saoudite':'sa','saudi arabia':'sa','iran':'ir','irak':'iq','iraq':'iq','qatar':'qa','emirats arabes unis':'ae','united arab emirates':'ae','cap vert':'cv','cape verde':'cv','republique tcheque':'cz','czech republic':'cz','tchequie':'cz','bosnie herzegovine':'ba','north macedonia':'mk','macedoine du nord':'mk','ukraine':'ua','russie':'ru','russia':'ru','suede':'se','sweden':'se','norvege':'no','norway':'no','danemark':'dk','denmark':'dk','finlande':'fi','finland':'fi','pologne':'pl','poland':'pl','croatie':'hr','croatia':'hr','serbie':'rs','serbia':'rs','roumanie':'ro','romania':'ro','grece':'gr','greece':'gr','turquie':'tr','turkey':'tr','mexique':'mx','mexico':'mx','colombie':'co','colombia':'co','chili':'cl','chile':'cl','uruguay':'uy','equateur':'ec','ecuador':'ec','perou':'pe','peru':'pe','paraguay':'py','bolivie':'bo','bolivia':'bo','jamaica':'jm','canada':'ca','costa rica':'cr','panama':'pa','honduras':'hn','guatemala':'gt','el salvador':'sv','trinite et tobago':'tt','trinidad and tobago':'tt'};
function teamFlagUrl(team){
 const direct=team?.nationalFlag||team?.flag||team?.country?.flag;
 if(typeof direct==='string'&&/^https:\/\//i.test(direct))return direct;
 const raw=String(team?.country?.code||team?.country?.abbreviation||team?.abbreviation||team?.tla||'').toUpperCase();
 let iso=FIFA_TO_ISO2[raw]||(/^[A-Z]{2}$/.test(raw)?raw.toLowerCase():'');
 if(!iso){const names=[team?.country?.name,team?.country?.displayName,team?.country,team?.location,team?.displayName,team?.name,team].filter(x=>typeof x==='string');for(const name of names){const key=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,' ').trim().replace(/\s+/g,' ');if(COUNTRY_TO_ISO2[key]){iso=COUNTRY_TO_ISO2[key];break}}}
 return iso?'https://flagcdn.com/w160/'+iso+'.png':'';
}
function crestMarkup(name,url,kind='crest'){const label=String(name||'Équipe'),initials=label.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'FC',isFlag=String(kind).includes('flag');return '<span class="gp-crest '+kind+'">'+(url?'<img loading="lazy" src="'+safe(url)+'" alt="'+(isFlag?'Drapeau de ':'Écusson de ')+safe(label)+'" onerror="this.parentElement.classList.add(\'is-fallback\');this.remove()">':'')+'<span class="gp-crest-fallback" aria-hidden="true">'+safe(initials)+'</span></span>'}
function mapEvent(e,code,label){const c=e.competitions?.[0]||{},ts=c.competitors||[],h=ts.find(x=>x.homeAway==='home')||ts[0]||{},a=ts.find(x=>x.homeAway==='away')||ts[1]||{},statusObject=c.status||e.status||{},st=statusObject.type||statusObject,national=isNationalCompetition(code),state=String(st.state||'').toLowerCase(),statusName=String(st.name||st.description||'').toLowerCase(),finished=!!st.completed||state==='post'||/status_final|full.?time|after.?extra.?time|finalizado|terminé/.test(statusName),live=state==='in'||/in.?progress|live/.test(statusName),periodNumber=Number(st.period||statusObject.period||0),rawClock=statusObject.displayClock||st.displayClock||'',periodDetail=st.detail||st.shortDetail||statusObject.detail||statusObject.shortDetail||'',clockBaseSeconds=/\d/.test(String(rawClock))?clockSeconds(rawClock):null;if(periodNumber===2&&clockBaseSeconds!==null&&clockBaseSeconds<2700)clockBaseSeconds+=2700;return{id:e.id,code:code,league:label,competition:c.name||label,home:h.team?.displayName||h.team?.name||'Équipe inconnue',away:a.team?.displayName||a.team?.name||'Équipe inconnue',homeLogo:national?teamFlagUrl(h.team):crestUrl(h.team),awayLogo:national?teamFlagUrl(a.team):crestUrl(a.team),homeNational:national,awayNational:national,homeId:h.team?.id||h.id,awayId:a.team?.id||a.id,homeScore:(live||finished)?(h.score??null):null,awayScore:(live||finished)?(a.score??null):null,date:e.date,status:live?'LIVE':finished?'FINISHED':'SCHEDULED',live,finished,period:rawClock,periodDetail,periodNumber,clockBaseSeconds,clockUpdatedAt:Date.now(),clockRunning:live&&!/half.?time|mi-temps|break|interval/i.test(periodDetail),venue:c.venue?.fullName||'',source:'ESPN',raw:e}}
function liveMinute(m){
 if(!m.live)return '';
 const detail=String(m.periodDetail||'').toLowerCase();
 if(/half.?time|mi-temps|break|interval/.test(detail))return 'Mi-temps';
 const period=Number(m.periodNumber||0);
 const phase=/second.?half|2nd.?half|deuxième.?mi.?temps|seconde.?mi.?temps/.test(detail)||period===2?'2e mi-temps':(/first.?half|1st.?half|première.?mi.?temps/.test(detail)||period===1?'1re mi-temps':period===3?'1re prolongation':period===4?'2e prolongation':'Période non confirmée');
 const base=Number(m.clockBaseSeconds);
 let seconds,approximate=false;
 if(m.clockBaseSeconds===null||m.clockBaseSeconds===undefined||!Number.isFinite(base)){
  const kickoff=Date.parse(m.date),elapsed=Number.isFinite(kickoff)?Math.floor((Date.now()-kickoff)/1000):-1;
  if(elapsed<0||elapsed>5*3600)return phase+' · Minute non confirmée';
  seconds=elapsed;approximate=true;
 }else{
  const elapsed=Math.max(0,Math.floor((Date.now()-(m.clockUpdatedAt||Date.now()))/1000));
  seconds=base+(m.clockRunning?elapsed:0);
 }
 const total=Math.max(0,Math.floor(seconds));
 const mm=String(Math.floor(total/60)).padStart(2,'0');
 const ss=String(total%60).padStart(2,'0');
 const added=String(m.clockLabel||'').match(/^(\d{1,3})\+(\d{1,2})$/);
 if(added){
  const minute=Number(added[1]),extra=Math.max(Number(added[2]),Math.floor(total/60)-minute);
  return phase+' · '+(approximate?'~':'')+minute+'+'+extra+'′ '+ss+'s';
 }
 return phase+' · '+(approximate?'~':'')+mm+':'+ss;
}
function status(m){
 if(m.live){const minute=liveMinute(m);return '● EN DIRECT · '+minute}
 const d=new Date(m.date),dateLabel=Number.isNaN(d.getTime())?'Date inconnue':appDate(d,{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
 return m.finished?'TERMINÉ · '+dateLabel:dateLabel;
}
function displayCompetition(m){
 const values=[m.competition,m.league].map(v=>String(v||'').trim()).filter(v=>v&&!/^HOR\s*L$/i.test(v)&&!/^football international$/i.test(v));
 return values[0]||'Compétition non communiquée';
}
function card(m){const b=document.createElement('button');b.className='match'+(m.live?' is-live':'');b.innerHTML='<span class="league"></span><span class="teams"><span class="match-side home-side">'+crestMarkup(m.home,m.homeLogo,m.homeNational?'match-flag':'match-crest')+'<b class="team-name"></b></span><span class="match-side away-side">'+crestMarkup(m.away,m.awayLogo,m.awayNational?'match-flag':'match-crest')+'<b class="team-name"></b></span></span><span class="match-result"><span class="score"></span><span class="state"></span></span>';b.querySelector('.league').textContent=displayCompetition(m);b.querySelector('.home-side .team-name').textContent=m.home;b.querySelector('.away-side .team-name').textContent=m.away;b.querySelector('.score').textContent=m.scoreConflict?'SCORE À CONFIRMER':(m.homeScore!==null&&m.homeScore!==undefined&&m.awayScore!==null&&m.awayScore!==undefined?m.homeScore+' - '+m.awayScore:'VS');const state=b.querySelector('.state');state.textContent=(m.scoreConflict?'⚠ Scores à vérifier · '+status(m):status(m))+(m.lineups?.length?' · XI officiels':'');if(m.live)state.classList.add('live-state');if(m.scoreConflict){state.classList.add('score-conflict');b.setAttribute('aria-label','Attention : les fournisseurs ne concordent pas sur le score. '+m.home+' contre '+m.away)}b.onclick=()=>openMatch(m);return b}
const PREF_KEY='gold-pronos-onboarding-v1';
function readFootballPrefs(){try{return JSON.parse(localStorage.getItem(PREF_KEY)||'{}')}catch(e){return {}}}
function saveFootballPrefs(p){localStorage.setItem(PREF_KEY,JSON.stringify({...p,completed:true,updatedAt:new Date().toISOString()}));}
function showOnboarding(force=false){const saved=readFootballPrefs();if(force||!saved.completed){$('onboarding').hidden=false;$('onboard-player').value=saved.player||'';$('onboard-club').value=saved.club||'';$('onboard-country').value=saved.country||'';const sel=$('onboard-competitions');[...sel.options].forEach(o=>o.selected=(saved.competitions||[]).includes(o.value));}}
function renderPersonalizedHome(){
 const box=$('personalized-home');if(!box)return;const p=readFootballPrefs();
 if(!p.completed||!(p.player||p.club||p.country||(p.competitions||[]).length)){box.hidden=true;return}
 box.hidden=false;const fav=[p.club,p.country].filter(Boolean);
 const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const related=matches.filter(m=>fav.some(n=>norm(m.home)===norm(n)||norm(m.away)===norm(n))||(p.competitions||[]).includes(m.code))
  .sort((a,b)=>compareMatchPriority(a,b)).slice(0,4);
 box.innerHTML='<div class="personalized-heading"><div><span class="eyebrow">TON ESPACE PERSONNALISÉ</span><h3>Bienvenue dans ton univers football 👋</h3><p>'+[p.player?'⭐ '+safe(p.player):'',p.club?'🏆 '+safe(p.club):'',p.country?'🌍 '+safe(p.country):''].filter(Boolean).join(' · ')+'</p></div><button class="ghost" id="edit-football-prefs" type="button">Modifier</button></div>'+(related.length?'<div class="personalized-matches"><b>Rencontres liées à tes favoris</b>'+related.map(m=>'<div>'+safe(m.home)+' <strong>'+(m.scoreConflict?'SCORE À CONFIRMER':(m.homeScore!==null&&m.awayScore!==null?m.homeScore+' - '+m.awayScore:'VS'))+'</strong> '+safe(m.away)+' <small>'+safe(status(m))+'</small></div>').join('')+'</div>':'<p class="muted">Tes choix sont enregistrés. Les matchs liés à tes favoris apparaîtront ici lorsqu’ils seront au calendrier.</p>');
 $('edit-football-prefs').onclick=()=>showOnboarding(true);
}
function initOnboarding(){const form=$('onboarding-form');if(!form)return;form.onsubmit=e=>{e.preventDefault();const p={player:$('onboard-player').value.trim(),club:$('onboard-club').value.trim(),country:$('onboard-country').value.trim(),competitions:[...$('onboard-competitions').selectedOptions].map(o=>o.value)};saveFootballPrefs(p);$('onboarding').hidden=true;renderPersonalizedHome();};$('onboarding-skip').onclick=()=>{$('onboarding').hidden=true;saveFootballPrefs({});};showOnboarding();renderPersonalizedHome();}
function render(){const q=$('search').value.toLowerCase(),f=$('date-filter').value,now=new Date(),today=dateKeyInAppZone(now),tomorrow=dateKeyInAppZone(now+86400000);let list=matches.filter(m=>(f==='finished'||!m.historyOnly)&&(!q||(m.home+' '+m.away+' '+m.league).toLowerCase().includes(q)));list=list.filter(m=>{const d=new Date(m.date);if(f==='all')return true;if(f==='live')return m.live;if(f==='finished')return m.finished;if(f==='upcoming')return !m.live&&!m.finished&&d>now;if(f==='today')return dateKeyInAppZone(m.date)===today;if(f==='tomorrow')return dateKeyInAppZone(m.date)===tomorrow;if(f==='next7')return !m.live&&!m.finished&&d>=now&&d<now.getTime()+7*86400000;if(f==='next14')return !m.live&&!m.finished&&d>=now&&d<now.getTime()+14*86400000;if(f==='past7')return m.finished&&d>=now.getTime()-7*86400000;return true});list.sort((x,y)=>compareMatchPriority(x,y));const box=$('home-matches');box.replaceChildren();const visible=list.slice(0,homeDisplayLimit);if(!list.length){box.innerHTML='<div class="notice">Aucun match vérifié pour cette période. Choisis une autre date ou actualise le calendrier.</div>'}else{const shownDays=new Set();for(const m of visible){const key=dateKeyInAppZone(m.date);if(!shownDays.has(key)){shownDays.add(key);const h=document.createElement('h3');h.className='day-heading';h.textContent=appDate(m.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'});box.append(h)}box.append(card(m))}if(list.length>visible.length){const more=document.createElement('button');more.type='button';more.className='ghost';more.textContent='Afficher '+Math.min(350,list.length-visible.length)+' autres rencontres · '+visible.length+' / '+list.length;more.onclick=()=>{homeDisplayLimit+=350;render()};box.append(more)}}$('match-count').textContent=matches.filter(m=>!m.historyOnly).length}
function renderLive(){
 const box=$('live-matches');if(!box)return;box.replaceChildren();
 const unique=new Map();
 for(const m of matches.filter(x=>x.live)){
  const key=m.apiFootballId?'api:'+m.apiFootballId:m.sportScoreId?'sportscore:'+m.sportScoreId:(providerNorm(m.home)+'|'+providerNorm(m.away)+'|'+Math.floor(new Date(m.date).getTime()/60000));
  if(!unique.has(key))unique.set(key,m);
 }
 const l=[...unique.values()];
 if(!l.length){box.innerHTML='<div class="notice">Aucun match en direct confirmé par les sources à cet instant. Actualise pour vérifier les dernières données.</div>';return}
 l.forEach(m=>box.append(card(m)));
}

function officialLineups(data){
 const groups=[];const sources=[data?.lineups,data?.rosters,data?.boxscore?.players].filter(Array.isArray);
 for(const src of sources)for(const g of src){
  const team=g.team?.displayName||g.team?.name||g.team?.shortDisplayName||'Équipe';
  const explicit=Array.isArray(g.startXI)?g.startXI:Array.isArray(g.startingXI)?g.startingXI:Array.isArray(g.starters)?g.starters:[];
  let entries=[...explicit];
  if(!entries.length){
   if(Array.isArray(g.athletes))entries.push(...g.athletes);
   for(const sg of (g.statistics||[]))if(Array.isArray(sg.athletes))entries.push(...sg.athletes);
  }
  const starters=explicit.length?entries:entries.filter(p=>p.starter===true||p.isStarter===true||p.athlete?.starter===true||p.athlete?.isStarter===true||String(p.lineupStatus||p.athlete?.lineupStatus||'').toLowerCase()==='starter');
  const uniq=[...new Map(starters.map(p=>{const z=p.athlete||p.player||p;return [z.id||z.displayName||z.fullName||z.name,z]})).values()];
  const mapPlayer=p=>{const z=p.athlete||p.player||p,stats=z.statistics?.[0]||p.statistics?.[0]||{};return {name:z.displayName||z.fullName||z.shortName||z.name||'Joueur',number:z.jersey??z.number??p.number??'',position:z.position?.abbreviation||z.position?.displayName||z.pos||p.position||'',rating:z.rating??p.rating??stats.games?.rating??stats.rating??''}};
  const substitutes=(Array.isArray(g.substitutes)?g.substitutes:[]).map(mapPlayer);
  if(uniq.length>=11)groups.push({team,teamId:g.team?.id||g.team?.uid||null,formation:g.formation||'',coach:g.coach?.name||g.coach?.displayName||'',players:uniq.slice(0,11).map(mapPlayer),substitutes});
 }
 const unique=[...new Map(groups.map(g=>[g.team,g])).values()];return unique.length>=2?unique.slice(0,2):[];
}
function lineupsMatchFixture(groups,m){
 if(!m||!Array.isArray(groups)||groups.length<2)return false;
 const norm=providerNorm;
 const home=groups.find(g=>(m.homeId&&g.teamId&&String(m.homeId)===String(g.teamId))||norm(g.team)===norm(m.home));
 const away=groups.find(g=>(m.awayId&&g.teamId&&String(m.awayId)===String(g.teamId))||norm(g.team)===norm(m.away));
 return !!home&&!!away&&home!==away;
}
function lineupPositionGroup(position){
 const p=String(position||'').toLowerCase();
 if(/goalkeeper|keeper|^gk$|^por$/.test(p))return 'Gardiens';
 if(/defend|^def$|^d$|back|centre.?back|full.?back/.test(p))return 'Défenseurs';
 if(/midfield|^mid$|^m$|wing.?half/.test(p))return 'Milieux';
 if(/forward|attacker|striker|winger|^fwd$|^fw$|^att$|^f$/.test(p))return 'Attaquants';
 return '';
}
function lineupHtml(groups){
 const player=p=>'<span class="md-lineup-player"><small>'+(p.number?safe(p.number):'—')+'</small><b>'+safe(p.name)+'</b>'+(p.position?'<em>'+safe(p.position)+'</em>':'')+(p.rating!==''&&p.rating!=null?'<strong>'+safe(p.rating)+'</strong>':'')+'</span>';
 return '<h3>Compositions officielles</h3><p class="md-note">Titulaires publiés par la source. Les notes des joueurs ne sont affichées que si le fournisseur les transmet.</p><div class="md-lineup-teams">'+groups.map(g=>{
  const buckets=['Gardiens','Défenseurs','Milieux','Attaquants'].map(label=>({label,players:g.players.filter(p=>lineupPositionGroup(p.position)===label)}));
  const known=buckets.reduce((n,b)=>n+b.players.length,0);
  const pitch=known>=8?'<div class="md-lineup-pitch">'+buckets.filter(b=>b.players.length).map(b=>'<div class="md-lineup-line"><small>'+b.label+'</small><div>'+b.players.map(player).join('')+'</div></div>').join('')+'</div>':'<ol class="md-lineup-list">'+g.players.map(p=>'<li>'+player(p)+'</li>').join('')+'</ol>';
  return '<section class="md-stat-card"><div class="md-lineup-title"><b>'+safe(g.team)+'</b>'+(g.formation?'<strong>Formation : '+safe(g.formation)+'</strong>':'')+'</div>'+(g.coach?'<p class="md-note">Entraîneur : '+safe(g.coach)+'</p>':'')+pitch+(g.substitutes?.length?'<h4>Remplaçants</h4><div class="md-substitutes">'+g.substitutes.map(player).join('')+'</div>':'')+'</section>';
 }).join('')+'</div>';
}
async function pollOfficialLineups(){
 const now=Date.now(),due=matches.filter(m=>{
  const kick=new Date(m.date).getTime(),recentFinished=m.finished&&now-kick<=24*3600000,soon=!m.live&&!m.finished&&kick-now<=120*60000&&kick-now>0;
  const interval=soon?3*60000:m.live?5*60000:15*60000;
  const hasProvider=!!m.apiFootballId||!!(m.code&&!String(m.code).startsWith('sportscore:')&&!String(m.code).startsWith('api-football:'));
  return (m.live||recentFinished||soon)&&hasProvider&&!m.lineups?.length&&(!m.lineupCheckAt||now-m.lineupCheckAt>interval);
 }).sort((a,b)=>Math.abs(new Date(a.date)-now)-Math.abs(new Date(b.date)-now)).slice(0,30);
 if(!due.length)return;
 await Promise.allSettled(due.map(async m=>{
  m.lineupCheckAt=Date.now();
  try{
   let groups=[];
   if(m.apiFootballId){
    try{
     const providerData=await apiFootballRequest({action:'fixture',fixtureId:m.apiFootballId,sections:['lineups']},20000);
     groups=officialLineups({lineups:providerData?.lineups});
    }catch(e){console.warn('Compositions API-Football indisponibles pour '+m.home+' – '+m.away,e?.message||e)}
   }
   if(!lineupsMatchFixture(groups,m)&&m.code&&!String(m.code).startsWith('sportscore:')&&!String(m.code).startsWith('api-football:')){
    const d=await get(API+m.code+'/summary?event='+encodeURIComponent(m.espnEventId||m.id)+'&region=fr&lang=fr',15000);
    groups=officialLineups(d);
   }
   if(lineupsMatchFixture(groups,m)){
    m.lineups=groups;m.lineupPublishedAt=Date.now();m.apiFootballLineupsLoaded=!!m.apiFootballId;render();renderLive();
    const box=$('match-detail');
    if(!$('match-modal').hidden&&box?.dataset.matchId===m.id){const panel=box.querySelector('[data-md-panel="lineups"]');if(panel)panel.innerHTML=lineupHtml(groups);}
    await localMatchAlerts();
   }
  }catch(e){console.warn('Vérification des compositions indisponible pour '+m.home+' – '+m.away,e?.message||e)}
 }));
}

const MATCH_STAT_LABELS={
 "fouls":"Fautes","foul":"Fautes","yellow cards":"Cartons jaunes","yellow card":"Carton jaune","yellowcard":"Cartons jaunes","red cards":"Cartons rouges","red card":"Carton rouge","redcard":"Cartons rouges","offsides":"Hors-jeu","offside":"Hors-jeu","corner kicks":"Corners","corner kick":"Corner","corners":"Corners","saves":"Arrêts du gardien","shots saved":"Tirs arrêtés","possession":"Possession","possession pct":"Possession","shots":"Tirs","total shots":"Tirs","total shots attempted":"Tirs tentés","shots on goal":"Tirs cadrés","shots on target":"Tirs cadrés","on goal":"Tirs cadrés","on target":"Tirs cadrés","on goal %":"Précision des tirs cadrés","on target %":"Précision des tirs cadrés","shots on target %":"Précision des tirs cadrés","shots off target":"Tirs non cadrés","off target":"Tirs non cadrés","blocked shots":"Tirs bloqués","shots blocked":"Tirs bloqués","total corners":"Corners","won corners":"Corners obtenus","corner kicks won":"Corners obtenus","big chances missed":"Grosses occasions manquées","expected goals":"Buts attendus (xG)","xg":"Buts attendus (xG)","expected assists":"Passes décisives attendues (xA)","rating":"Note du joueur","player rating":"Note du joueur","duels":"Duels","duels won":"Duels gagnés","ground duels":"Duels au sol","aerial duels":"Duels aériens","dribbles":"Dribbles","dribbles completed":"Dribbles réussis","successful dribbles":"Dribbles réussis","yellow cards":"Cartons jaunes","red cards":"Cartons rouges","blocked shots":"Tirs bloqués","penalty goals":"Buts sur penalty","penalty kicks taken":"Penalties tirés","penalty kick attempts":"Penalties tirés","accurate passes":"Passes réussies","passes":"Passes tentées","total passes":"Passes tentées","pass completion %":"Précision des passes","accurate crosses":"Centres réussis","crosses":"Centres tentés","total crosses":"Centres tentés","cross %":"Précision des centres","long balls":"Longs ballons","accurate long balls":"Longs ballons réussis","long balls %":"Précision des longs ballons","effective tackles":"Tacles réussis","tackles":"Tacles tentés","total tackles":"Tacles tentés","tackle %":"Réussite des tacles","interceptions":"Interceptions","effective clearances":"Dégagements réussis","clearances":"Dégagements","total clearances":"Dégagements","big chances":"Grosses occasions","big chances created":"Grosses occasions créées","hit woodwork":"Poteaux ou barres","touches":"Touches de balle","duels won":"Duels gagnés","ground duels won":"Duels au sol gagnés","aerial duels won":"Duels aériens gagnés","dribbles completed":"Dribbles réussis","successful dribbles":"Dribbles réussis","fouls committed":"Fautes commises","errors leading to goal":"Erreurs menant à un but"
};
function matchStatLabel(item){
 const raw=String(item?.label||item?.name||item?.abbreviation||"Statistique").trim();
 const key=raw.toLowerCase().replace(/[_-]+/g," ").replace(/\s+/g," ");
 if((window.GoldI18n?.getLanguage?.()||"fr")==="fr")return MATCH_STAT_LABELS[key]||raw;
 return raw;
}
function matchEventLabel(item){
 const raw=String(xtext(item)||"Événement"),key=raw.toLowerCase();
 if((window.GoldI18n?.getLanguage?.()||"fr")!=="fr")return raw;
 const map={"goal":"But","own goal":"But contre son camp","yellow card":"Carton jaune","red card":"Carton rouge","substitution":"Remplacement","penalty":"Penalty","penalty scored":"Penalty transformé","missed penalty":"Penalty manqué","second yellow card":"Deuxième carton jaune","var":"Assistance vidéo (VAR)","offside":"Hors-jeu","start of period":"Début de période","end of period":"Fin de période"};
 return map[key]||raw;
}
function matchFromSummary(data,base){
 const c=data?.header?.competitions?.[0]||data?.competitions?.[0]||{},ts=c.competitors||[];
 if(ts.length<2)return base;
 const h=ts.find(x=>x.homeAway==="home")||ts[0],a=ts.find(x=>x.homeAway==="away")||ts[1];
 const hTeam=h?.team||h,aTeam=a?.team||a;
 const hid=h?.id||hTeam?.id,aid=a?.id||aTeam?.id;
 const normName=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 if(base.homeId&&hid&&String(base.homeId)!==String(hid))return base;
 if(base.awayId&&aid&&String(base.awayId)!==String(aid))return base;
 if((!base.homeId||!hid)&&normName(base.home)!==normName(hTeam.displayName||hTeam.name))return base;
 if((!base.awayId||!aid)&&normName(base.away)!==normName(aTeam.displayName||aTeam.name))return base;
 const st=c.status?.type||data?.header?.status?.type||{};
 const next={...base};
 if(h?.score!==undefined&&h?.score!==null)next.homeScore=Number(h.score);
 if(a?.score!==undefined&&a?.score!==null)next.awayScore=Number(a.score);
 if(st.state)next.live=st.state==="in";
 if(st.completed!==undefined)next.finished=!!st.completed||st.state==="post";
 if(st.detail||st.shortDetail)next.periodDetail=st.detail||st.shortDetail;
 if(st.displayClock)next.period=st.displayClock;
 if(c.venue?.fullName)next.venue=c.venue.fullName;
 next.status=next.live?"LIVE":next.finished?"FINISHED":"SCHEDULED";
 return next;
}
function detailHeader(m){
 return '<div class="md-head"><span class="eyebrow">'+safe(m.competition||m.league)+'</span><div class="md-scoreboard"><div class="md-side">'+crestMarkup(m.home,m.homeLogo,m.homeNational?'detail-flag':'detail-crest')+'<b>'+safe(m.home)+'</b></div><div class="md-score">'+(m.homeScore!=null&&m.awayScore!=null?m.homeScore+' – '+m.awayScore:'VS')+'<small>'+safe(m.live?liveMinute(m)||"EN DIRECT":m.finished?"TERMINÉ":"À VENIR")+'</small></div><div class="md-side">'+crestMarkup(m.away,m.awayLogo,m.awayNational?'detail-flag':'detail-crest')+'<b>'+safe(m.away)+'</b></div></div><div class="md-meta">'+safe(appDate(m.date,{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}))+' · '+safe(m.venue||"Stade non communiqué")+(m.scoreConflict?'<div class="md-source-warning">⚠ ESPN et SportScore transmettent des scores différents. Le score affiché n’est pas confirmé.</div>':'')+'</div></div>';
}
function teamRecentForm(teamName,teamId,excludeId){
 const list=recent(teamName,excludeId,null,teamId).slice(0,5);
 if(!list.length)return '<div class="md-empty">Aucun résultat récent vérifié disponible dans le calendrier chargé.</div>';
 return '<div class="md-form-list">'+list.map(m=>{
  const home=!!(teamId&&m.homeId&&String(m.homeId)===String(teamId))||providerNorm(m.home)===providerNorm(teamName);
  const gf=Number(home?m.homeScore:m.awayScore),ga=Number(home?m.awayScore:m.homeScore),result=gf>ga?'V':gf===ga?'N':'D';
  const opponent=home?m.away:m.home;
  return '<article class="md-form-row"><span class="md-form-result '+(result==='V'?'win':result==='D'?'loss':'draw')+'">'+result+'</span><span>'+safe(opponent)+'</span><b>'+gf+' – '+ga+'</b><small>'+safe(appDate(m.date,{day:'2-digit',month:'short'}))+'</small></article>';
 }).join('')+'</div><p class="md-note">Résultats vérifiés parmi les rencontres déjà chargées par GOLD PRONOS ; ce relevé peut être incomplet.</p>';
}
function teamSeriesHtml(teamName,teamId,excludeId){
 const list=recent(teamName,excludeId,null,teamId).slice(0,5);
 if(!list.length)return '<div class="md-empty">Aucune série vérifiable : aucun résultat récent chargé.</div>';
 const result=m=>{const home=!!(teamId&&m.homeId&&String(m.homeId)===String(teamId))||providerNorm(m.home)===providerNorm(teamName);const gf=Number(home?m.homeScore:m.awayScore),ga=Number(home?m.awayScore:m.homeScore);return {gf,ga,outcome:gf>ga?'V':gf===ga?'N':'D'}};
 const streak=(test)=>{let n=0;for(const m of list){if(test(result(m)))n++;else break}return n};
 const noLoss=streak(x=>x.outcome!=='D'),noWin=streak(x=>x.outcome!=='V'),losses=streak(x=>x.outcome==='D'),noGoal=streak(x=>x.gf===0),clean=streak(x=>x.ga===0);
 const over25=list.filter(m=>{const x=result(m);return x.gf+x.ga>2.5}).length,btts=list.filter(m=>{const x=result(m);return x.gf>0&&x.ga>0}).length;
 const rows=[['Sans défaite consécutive',noLoss],['Sans victoire consécutive',noWin],['Défaites consécutives',losses],['Sans but marqué',noGoal],['Sans encaisser de but',clean],['Plus de 2,5 buts',over25+'/5'],['Les deux équipes marquent',btts+'/5']];
 return '<section class="md-stat-card"><h3>'+safe(teamName)+' · séries récentes</h3><p class="md-note">Calculs sur les cinq derniers résultats vérifiés disponibles, du plus récent au plus ancien. Un échantillon incomplet est signalé.</p><div class="md-series-grid">'+rows.map(([label,value])=>'<div class="md-series-item"><span>'+safe(label)+'</span><b>'+safe(value)+'</b></div>').join('')+'</div><div class="md-form-list">'+list.map(m=>{const x=result(m);return '<article class="md-form-row"><span class="md-form-result '+(x.outcome==='V'?'win':x.outcome==='D'?'loss':'draw')+'">'+x.outcome+'</span><span>'+(providerNorm(m.home)===providerNorm(teamName)||teamId&&m.homeId&&String(m.homeId)===String(teamId)?'Domicile':'Extérieur')+'</span><b>'+x.gf+' – '+x.ga+'</b><small>'+safe(appDate(m.date,{day:'2-digit',month:'short'}))+'</small></article>'}).join('')+'</div></section>';
}
function matchSeries(m){const home=recent(m.home,m.id,null,m.homeId,m.source),away=recent(m.away,m.id,null,m.awayId,m.source);if(!home.length&&!away.length)return '<div class="md-empty">Aucune série récente vérifiable pour ces deux équipes dans le calendrier chargé. Les séries seront affichées dès que des résultats terminés et confirmés seront disponibles.</div>';return '<div class="md-form-grid"><section><h3>'+safe(m.home)+' · séries récentes</h3>'+(home.length?teamSeriesHtml(m.home,m.homeId,m.id):'<div class="md-empty">Aucun résultat récent vérifié pour '+safe(m.home)+'.</div>')+'</section><section><h3>'+safe(m.away)+' · séries récentes</h3>'+(away.length?teamSeriesHtml(m.away,m.awayId,m.id):'<div class="md-empty">Aucun résultat récent vérifié pour '+safe(m.away)+'.</div>')+'</section></div>'}
function headToHead(m){
 const same=(x,id,name)=>id&&x.homeId&&x.awayId?(String(x.homeId)===String(id)||String(x.awayId)===String(id)):(x.home===name||x.away===name);
 const list=matches.filter(x=>x.id!==m.id&&x.finished&&x.homeScore!=null&&x.awayScore!=null&&same(x,m.homeId,m.home)&&same(x,m.awayId,m.away)).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
 if(!list.length)return '<div class="md-empty">Aucune confrontation directe vérifiée entre ces deux équipes dans les résultats actuellement chargés. Aucun historique ne sera inventé.</div>';
 return '<h3>Confrontations disponibles</h3><div class="md-h2h-list">'+list.map(x=>'<article class="md-h2h-row"><span>'+safe(x.home)+'</span><b>'+x.homeScore+' – '+x.awayScore+'</b><span>'+safe(x.away)+'</span><small>'+safe(appDate(x.date,{day:'2-digit',month:'short',year:'numeric'}))+'</small></article>').join('')+'</div><p class="md-note">Historique limité aux résultats vérifiés déjà chargés dans l’application.</p>';
}
function apiHeadToHeadHtml(fixtures,m){
 const rows=(fixtures||[]).filter(x=>x?.fixture?.date&&x?.teams?.home?.name&&x?.teams?.away?.name&&x?.goals?.home!=null&&x?.goals?.away!=null).sort((a,b)=>new Date(b.fixture.date)-new Date(a.fixture.date)).slice(0,10);
 if(!rows.length)return headToHead(m);
 return '<h3>Confrontations directes vérifiées</h3><div class="md-h2h-list">'+rows.map(x=>'<article class="md-h2h-row"><span>'+safe(x.teams.home.name)+'</span><b>'+safe(x.goals.home)+' – '+safe(x.goals.away)+'</b><span>'+safe(x.teams.away.name)+'</span><small>'+safe(appDate(x.fixture.date,{day:'2-digit',month:'short',year:'numeric'}))+'</small></article>').join('')+'</div><p class="md-note">Source : API-Football · Historique retourné pour ces deux identifiants d’équipe. Les matchs sans score final sont exclus.</p>';
}
function mdPanel(data,key){
 const teams=data?.boxscore?.teams||[],groups=data?.boxscore?.players||[],parsedLineups=officialLineups(data),lineups=lineupsMatchFixture(parsedLineups,data?.match)?parsedLineups:[],events=data?.commentary?.items||data?.plays||[];
 if(key==="stats"){
  if(teams.length<2)return '<div class="md-empty">Statistiques officielles non communiquées pour ce match.</div>';
  const left=teams[0].statistics||[],right=teams[1].statistics||[],map=new Map(right.map(x=>[String(x.name||x.abbreviation||x.label||"").toLowerCase(),x]));
  const rows=left.map(x=>({x,y:map.get(String(x.name||x.abbreviation||x.label||"").toLowerCase())})).filter(r=>r.y&&r.x.displayValue!=null&&r.y.displayValue!=null);
  if(!rows.length)return '<div class="md-empty">Aucune statistique comparable publiée par la source.</div>';
  return '<div class="md-team-labels"><b>'+safe(teams[0].team?.displayName||"Domicile")+'</b><b></b><b>'+safe(teams[1].team?.displayName||"Extérieur")+'</b></div>'+rows.map(({x,y})=>'<div class="md-stat"><div class="md-stat-values"><b>'+safe(x.displayValue)+'</b><span>'+safe(matchStatLabel(x))+'</span><b>'+safe(y.displayValue)+'</b></div></div>').join('');
 }
 if(key==="lineups")return lineups.length?lineupHtml(lineups):'<div class="md-empty">Les compositions officielles ne sont pas encore publiées.</div>';
 if(key==="events")return events.length?'<h3>Commentaires et événements du match</h3><ol class="md-events">'+events.slice(-40).reverse().map(x=>'<li><time>'+safe(x.clock?.displayValue||x.time?.displayValue||x.time||"")+'</time><span>'+safe(matchEventLabel(x))+(x.text&&x.text!==matchEventLabel(x)?' · '+safe(x.text):'')+'</span></li>').join('')+'</ol>':'<div class="md-empty">Aucun commentaire ni événement détaillé communiqué par la source pour le moment.</div>';
 if(key==="form")return '<div class="md-form-grid"><section><h3>Forme récente · '+safe(data.match?.home||"Domicile")+'</h3>'+teamRecentForm(data.match?.home,data.match?.homeId,data.match?.id)+'</section><section><h3>Forme récente · '+safe(data.match?.away||"Extérieur")+'</h3>'+teamRecentForm(data.match?.away,data.match?.awayId,data.match?.id)+'</section></div>';
 if(key==="h2h")return headToHead(data.match||{});
 if(key==="series")return matchSeries(data.match||{});
 if(key==="standings")return '<div class="md-loading">Chargement du classement officiel…</div>';
 if(key==="players")return groups.length?groups.map(g=>'<h4>'+safe(g.team?.displayName||"Équipe")+'</h4><div class="table-wrap"><table><thead><tr><th>Joueur</th><th>Poste</th><th>Statistiques</th></tr></thead><tbody>'+((g.statistics||[]).flatMap(gr=>(gr.athletes||[]).map(p=>'<tr><td>'+safe(p.athlete?.displayName||"—")+'</td><td>'+safe(p.athlete?.position?.abbreviation||"—")+'</td><td>'+safe((p.stats||[]).join(" · ")||"—")+'</td></tr>'))).join('')+'</tbody></table></div>').join(''):'<div class="md-empty">Statistiques individuelles non disponibles.</div>';
 return '<div class="md-overview-grid"><article class="md-info-card"><span class="eyebrow">STATUT</span><b>'+safe(status(data.match||{}))+'</b><p>'+safe(data.match?.venue||"Stade non communiqué")+'</p></article><article class="md-info-card"><span class="eyebrow">INFORMATIONS OFFICIELLES</span><b>'+(lineups.length?'Compositions publiées':'Compositions non communiquées')+'</b><p>'+(events.length?events.length+' événements transmis':'Aucun événement détaillé transmis par la source')+'</p></article></div>';
}
const matchStandingsCache=new Map();
function matchTeamStandingRow(rows,m,side){const name=side==='home'?m.home:m.away,id=side==='home'?m.homeId:m.awayId;return rows.find(e=>{const t=e.team||{},tid=t.id||t.uid;return (id&&tid&&String(id)===String(tid))||providerNorm(teamName(e))===providerNorm(name)})||null}
async function loadMatchStandings(m){
 const root=$('match-detail'),matchId=m.id,panel=root?.querySelector('[data-md-panel="standings"]');if(!panel)return;const current=()=>root?.dataset.matchId===matchId&&panel.isConnected;const code=m.code;if(!code){panel.insertAdjacentHTML('beforeend','<div class="md-empty">Classement indisponible pour cette compétition.</div>');return}
 let rows=matchStandingsCache.get(code);if(!rows){const urls=['https://site.api.espn.com/apis/v2/sports/soccer/'+encodeURIComponent(code)+'/standings','https://site.web.api.espn.com/apis/v2/sports/soccer/'+encodeURIComponent(code)+'/standings'];for(const url of urls){try{const d=await get(url,12000),found=standingsRows(d);if(found.length){rows=found;matchStandingsCache.set(code,rows);break}}catch(_){}}}
 if(!rows?.length){if(current())panel.insertAdjacentHTML('beforeend','<div class="md-empty">Classement officiel non communiqué pour cette compétition.</div>');return}
 const rank=e=>e?(e.rank??e.position??stat(e,['rank'])):'—';
 rows.sort((a,b)=>Number(rank(a)||999)-Number(rank(b)||999));
 const table='<div class="table-wrap md-standing-table"><table><thead><tr><th>#</th><th>Équipe</th><th>MJ</th><th>Diff.</th><th>Pts</th></tr></thead><tbody>'+rows.map((e,i)=>{const name=teamName(e),isTarget=!!matchTeamStandingRow([e],m,'home')||!!matchTeamStandingRow([e],m,'away');return '<tr class="'+(isTarget?'md-standing-highlight':'')+'"><td>'+(rank(e)==='—'?i+1:rank(e))+'</td><td><b>'+safe(name)+'</b></td><td>'+safe(stat(e,['gamesplayed']))+'</td><td>'+safe(stat(e,['pointdifferential','goaldifference','gd']))+'</td><td><b>'+safe(stat(e,['points']))+'</b></td></tr>'}).join('')+'</tbody></table></div>';
 if(current())panel.innerHTML='<section class="md-stat-card md-match-standings"><h3>Classement · '+safe(m.competition||m.league)+'</h3>'+table+'<p class="md-note">Source : ESPN. Les clubs concernés par ce match sont surlignés. Les valeurs absentes ne sont pas estimées.</p></section>';
}

function trackingXY(point){
 if(!point||typeof point!=="object")return null;
 const x=Number(point.x??point.position?.x??point.coordinates?.[0]);
 const y=Number(point.y??point.position?.y??point.coordinates?.[1]);
 return Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null;
}
function trackingPitchFrame(frame){
 const W=760,H=470,px=x=>(x+52.5)/105*W,py=y=>(34-y)/68*H;
 const players=Array.isArray(frame?.player_data)?frame.player_data:[];
 const dots=players.map(p=>{const q=trackingXY(p);if(!q)return '';const group=String(p.group||p.team||p.team_name||p.side||'').toLowerCase();const fill=/away|extérieur|visitor|opponent/.test(group)?'#e9d8a5':'#d8ad52';return '<circle cx="'+px(q.x).toFixed(1)+'" cy="'+py(q.y).toFixed(1)+'" r="8" fill="'+fill+'" stroke="#111820" stroke-width="2"><title>'+safe(p.player_id||'Joueur')+'</title></circle>'}).join('');
 const ball=trackingXY(frame?.ball_data);
 const ballSvg=ball?'<circle cx="'+px(ball.x).toFixed(1)+'" cy="'+py(ball.y).toFixed(1)+'" r="6" fill="#ffffff" stroke="#111820" stroke-width="2"><title>Ballon · X '+ball.x.toFixed(1)+' m · Y '+ball.y.toFixed(1)+' m</title></circle>':'';
 const possession=frame?.possession?.group||frame?.possession?.team||'Non communiqué';
 return '<svg class="md-tracking-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Terrain de football avec positions de tracking réelles"><rect width="'+W+'" height="'+H+'" rx="14" fill="#386b32"/><g fill="none" stroke="#e7eddf" stroke-width="2.2" opacity=".88"><rect x="5" y="5" width="'+(W-10)+'" height="'+(H-10)+'"/><line x1="'+(W/2)+'" y1="5" x2="'+(W/2)+'" y2="'+(H-5)+'"/><circle cx="'+(W/2)+'" cy="'+(H/2)+'" r="58"/><circle cx="'+(W/2)+'" cy="'+(H/2)+'" r="3" fill="#e7eddf"/><rect x="5" y="'+(H/2-100)+'" width="105" height="200"/><rect x="'+(W-110)+'" y="'+(H/2-100)+'" width="105" height="200"/><rect x="5" y="'+(H/2-55)+'" width="42" height="110"/><rect x="'+(W-47)+'" y="'+(H/2-55)+'" width="42" height="110"/></g><g>'+dots+ballSvg+'</g></svg><div class="md-tracking-meta"><span>Frame '+safe(frame.frame??'—')+'</span><span>'+safe(frame.timestamp??'')+'</span><span>Possession : '+safe(possession)+'</span></div>';
}
async function loadMatchTracking(m,providedId){
 const box=$('match-detail');if(!box||box.dataset.matchId!==m.id)return;
 const statusEl=box.querySelector('#md-tracking-status'),pitch=box.querySelector('#md-tracking-pitch'),input=box.querySelector('#skillcorner-match-id');
 const matchId=String(providedId||input?.value||m.skillcornerId||'').trim();
 if(!/^\d{1,12}$/.test(matchId)){if(statusEl)statusEl.textContent='Saisis l’identifiant du match SkillCorner. Il est différent de l’identifiant ESPN ou API-Football.';return}
 if(statusEl)statusEl.textContent='Récupération des positions auprès de SkillCorner…';
 if(pitch)pitch.innerHTML='';
 try{
  const db=window.GoldSupabase;if(!db?.functions)throw new Error('Le service sécurisé de données est indisponible.');
  const result=await withTimeout(db.functions.invoke('skillcorner-tracking',{body:{matchId,dataVersion:3}}),30000,'Le fournisseur de tracking ne répond pas.');
  if(result.error)throw result.error;const data=result.data||{};
  if(!data.configured)throw new Error(data.error||'Accès SkillCorner non configuré.');
  if(!Array.isArray(data.frames)||!data.frames.length)throw new Error(data.error||'Aucune frame de tracking n’est disponible pour ce match.');
  if(box.dataset.matchId!==m.id)return;box.dataset.trackingLoaded='1';const frames=data.frames;
  if(statusEl)statusEl.textContent='Données SkillCorner reçues : '+frames.length+' frames. Lecture des positions mesurées — horodatage fournisseur.';
  if(window.goldPronosTrackingTimer)clearInterval(window.goldPronosTrackingTimer);let index=0;
  const draw=()=>{if(!box.isConnected||box.dataset.matchId!==m.id){clearInterval(window.goldPronosTrackingTimer);return;}const frame=frames[index];if(pitch)pitch.innerHTML=trackingPitchFrame(frame);index=(index+1)%frames.length;};
  draw();window.goldPronosTrackingTimer=setInterval(draw,100);
 }catch(error){if(statusEl)statusEl.textContent=String(error?.message||error||'Tracking momentanément indisponible.');if(pitch)pitch.innerHTML='';}
}

async function openMatch(m){
 if(window.goldPronosDetailTimer)clearInterval(window.goldPronosDetailTimer);
 if(window.goldPronosTrackingTimer){clearInterval(window.goldPronosTrackingTimer);window.goldPronosTrackingTimer=null;}
 const box=$('match-detail');box.dataset.matchId=m.id;$('match-modal').hidden=false;
 window.goldPronosDetailTimer=setInterval(refreshOpenMatchDetail,25000);
 box.innerHTML=detailHeader(m)+'<nav class="md-tabs"><button class="active" data-md-tab="overview">Résumé</button><button data-md-tab="standings">Classement</button><button data-md-tab="stats">Statistiques</button><button data-md-tab="lineups">Compositions</button><button data-md-tab="events">Commentaires</button><button data-md-tab="players">Joueurs</button><button data-md-tab="form">Forme</button><button data-md-tab="series">Séries</button><button data-md-tab="h2h">Face-à-face</button><button data-md-tab="tracking">Terrain & tracking</button></nav><div class="md-panel" data-md-panel="tracking" hidden><div class="md-tracking-intro"><b>Tracking XY du ballon et des joueurs</b><p>Positions mesurées par le fournisseur. Aucun déplacement n’est inventé.</p><label for="skillcorner-match-id">Identifiant du match SkillCorner</label><div class="md-tracking-controls"><input id="skillcorner-match-id" inputmode="numeric" placeholder="Identifiant SkillCorner" value="'+safe(m.skillcornerId||'')+'"><button type="button" id="load-skillcorner-tracking">Charger le tracking</button></div><div id="md-tracking-status" class="md-empty">Connexion aux données de tracking à activer.</div><div id="md-tracking-pitch"></div></div></div><div class="md-panel" data-md-panel="overview"><div class="md-loading">Chargement des données officielles…</div></div><div class="md-panel" data-md-panel="standings" hidden></div><div class="md-panel" data-md-panel="stats" hidden></div><div class="md-panel" data-md-panel="lineups" hidden></div><div class="md-panel" data-md-panel="events" hidden></div><div class="md-panel" data-md-panel="players" hidden></div><div class="md-panel" data-md-panel="form" hidden></div><div class="md-panel" data-md-panel="series" hidden></div><div class="md-panel" data-md-panel="h2h" hidden></div>';
 const tabs=[...box.querySelectorAll("[data-md-tab]")],panels=[...box.querySelectorAll("[data-md-panel]")];tabs.forEach(b=>b.onclick=()=>{tabs.forEach(t=>t.classList.toggle("active",t===b));panels.forEach(p=>p.hidden=p.dataset.mdPanel!==b.dataset.mdTab)});
 const trackingButton=box.querySelector("#load-skillcorner-tracking");
 const trackingInput=box.querySelector("#skillcorner-match-id");
 if(trackingInput&&m.skillcornerId)trackingInput.value=String(m.skillcornerId);
 if(trackingButton)trackingButton.onclick=()=>loadMatchTracking(m,trackingInput?.value);
 const trackingTab=box.querySelector('[data-md-tab="tracking"]');
 if(trackingTab)trackingTab.onclick=()=>{tabs.forEach(t=>t.classList.toggle("active",t===trackingTab));panels.forEach(p=>p.hidden=p.dataset.mdPanel!=="tracking");if(!box.dataset.trackingLoaded)loadMatchTracking(m,trackingInput?.value);};

 if(String(m.code||'').startsWith('sportscore:')){const local={match:m};for(const k of ['overview','standings','stats','lineups','events','players','form','series','h2h']){const panel=box.querySelector('[data-md-panel="'+k+'"]');if(panel)panel.innerHTML=mdPanel(local,k)}const overview=box.querySelector('[data-md-panel="overview"]');if(overview)overview.insertAdjacentHTML('afterbegin','<p class="md-note">Rencontre fournie par SportScore. Les informations complémentaires ne sont affichées que lorsqu’elles sont communiquées par la source.</p>');return;}
 try{if(!m.apiFootballId){try{const cachedFixtures=await loadApiFootballFixtures();mergeApiFootballFixtures(cachedFixtures);}catch(enrichError){console.warn('Rapprochement API-Football indisponible',enrichError?.message||enrichError)}}if(m.apiFootballId){try{const detailSections=['fixture','events','lineups','statistics','players'];const providerData=await apiFootballRequest({action:'fixture',fixtureId:m.apiFootballId,sections:detailSections},30000);if(box.dataset.matchId!==m.id)return;if(providerData?.configured){
 renderApiFootballDetail(m,providerData);
 if(m.code&&!String(m.code).startsWith('api-football:')){
  try{
   const supplement=await get(API+m.code+'/summary?event='+encodeURIComponent(m.espnEventId||m.id)+'&region=fr&lang=fr',10000);
   if(box.dataset.matchId!==m.id)return;
   Object.assign(m,matchFromSummary(supplement,m));
   const head=box.querySelector('.md-head');if(head)head.outerHTML=detailHeader(m);
   const view={...supplement,match:m};
   for(const key of ['form','series']){const panel=box.querySelector('[data-md-panel="'+key+'"]');if(panel)panel.innerHTML=mdPanel(view,key);}
   if(!(providerData.statistics||[]).some(x=>(x.statistics||[]).length)){const panel=box.querySelector('[data-md-panel="stats"]');if(panel)panel.innerHTML=mdPanel(view,'stats');}
   const espnPlayerGroups=supplement?.boxscore?.players||[];if(espnPlayerGroups.some(g=>(g.statistics||[]).some(group=>(group.athletes||[]).length))){const panel=box.querySelector('[data-md-panel="players"]');if(panel)panel.innerHTML=mdPanel(view,'players');}
   if(!(providerData.events||[]).length){const panel=box.querySelector('[data-md-panel="events"]');if(panel)panel.innerHTML=mdPanel(view,'events');}
   if(!(providerData.lineups||[]).length){const panel=box.querySelector('[data-md-panel="lineups"]');if(panel)panel.innerHTML=mdPanel(view,'lineups');}
   const h2hPanel=box.querySelector('[data-md-panel="h2h"]');if(h2hPanel)h2hPanel.innerHTML=headToHead(m);
   if(m.apiHomeId&&m.apiAwayId){try{const h2hData=await apiFootballRequest({action:'headtohead',homeId:m.apiHomeId,awayId:m.apiAwayId,last:10},22000);if(box.dataset.matchId===m.id&&Array.isArray(h2hData?.fixtures)&&h2hData.fixtures.length){const p=box.querySelector('[data-md-panel="h2h"]');if(p)p.innerHTML=apiHeadToHeadHtml(h2hData.fixtures,m);}}catch(h2hError){console.warn('Historique API-Football indisponible',h2hError?.message||h2hError)}}
   loadMatchStandings(m);
  }catch(supplementError){console.warn('Compléments ESPN indisponibles',supplementError?.message||supplementError)}
 }else{
  const formPanel=box.querySelector('[data-md-panel="form"]');if(formPanel)formPanel.innerHTML='<div class="md-form-grid"><section><h3>Forme récente · '+safe(m.home)+'</h3>'+teamRecentForm(m.home,m.homeId,m.id)+'</section><section><h3>Forme récente · '+safe(m.away)+'</h3>'+teamRecentForm(m.away,m.awayId,m.id)+'</section></div>';
  const h2hPanel=box.querySelector('[data-md-panel="h2h"]');if(h2hPanel)h2hPanel.innerHTML=headToHead(m);
  loadMatchStandings(m);
 }
 const updatedHead=box.querySelector('.md-head');if(updatedHead)updatedHead.outerHTML=detailHeader(m);
 return;
}}catch(providerError){console.warn('Détails API-Football indisponibles, retour ESPN',providerError?.message||providerError)}}const d=await get(API+m.code+'/summary?event='+encodeURIComponent(m.espnEventId||m.id)+'&region=fr&lang=fr');if(box.dataset.matchId!==m.id)return;const latest=matchFromSummary(d,m);Object.assign(m,latest);const publishedLineups=officialLineups(d);if(lineupsMatchFixture(publishedLineups,m)){m.lineups=publishedLineups;m.lineupPublishedAt=Date.now()}render();renderLive();renderPicks();renderVIP();renderPersonalizedHome();box.querySelector(".md-head").outerHTML=detailHeader(m);const data={...d,match:m};for(const k of ["overview","standings","stats","lineups","events","players","form","series","h2h"])box.querySelector('[data-md-panel="'+k+'"]').innerHTML=mdPanel(data,k);loadMatchStandings(m)}
 catch(e){if(box.dataset.matchId!==m.id)return;const local={match:m};for(const k of ["overview","standings","stats","lineups","events","players","form","series","h2h"]){const panel=box.querySelector('[data-md-panel="'+k+'"]');if(panel)panel.innerHTML=mdPanel(local,k)}const overview=box.querySelector('[data-md-panel="overview"]');if(overview)overview.insertAdjacentHTML('beforeend','<p class="md-note">La source détaillée ne répond pas actuellement. La forme et les confrontations affichées proviennent uniquement des résultats déjà chargés.</p>')}
}

async function refreshOpenMatchDetail(){
 const modal=$('match-modal'),box=$('match-detail');
 if(!modal||modal.hidden||!box?.dataset.matchId||box.dataset.liveRefreshBusy==='1')return;
 const m=matches.find(x=>String(x.id)===String(box.dataset.matchId));
 if(!m||!m.live||m.finished||!m.code||String(m.code).startsWith('api-football:')||String(m.code).startsWith('sportscore:'))return;
 box.dataset.liveRefreshBusy='1';
 try{
  const d=await get(API+m.code+'/summary?event='+encodeURIComponent(m.espnEventId||m.id)+'&region=fr&lang=fr',10000);
  if(modal.hidden||box.dataset.matchId!==m.id)return;
  const c=d?.header?.competitions?.[0]||d?.competitions?.[0];
  if(c?.competitors?.length)updateLiveEvent(m,{date:m.date,competitions:[c]});
  Object.assign(m,matchFromSummary(d,m));
  const plays=d?.commentary?.items||d?.plays||[];
  if(plays.length){
   const panel=box.querySelector('[data-md-panel="events"]');
   if(panel)panel.innerHTML=mdPanel({...d,match:m},'events')+'<p class="md-note">Source ESPN · Actualisé à '+safe(appDate(new Date(),{hour:'2-digit',minute:'2-digit',second:'2-digit'}))+'</p>';
  }
  const published=officialLineups(d);if(lineupsMatchFixture(published,m)){m.lineups=published;const p=box.querySelector('[data-md-panel="lineups"]');if(p)p.innerHTML=lineupHtml(published);render();}
  for(const key of ['stats','players','form','h2h','series']){const p=box.querySelector('[data-md-panel="'+key+'"]');if(p)p.innerHTML=mdPanel({...d,match:m},key)}
  const head=box.querySelector('.md-head');if(head)head.outerHTML=detailHeader(m);
  renderLive();
 }catch(error){console.warn('Actualisation des événements du match indisponible',error?.message||error)}
 finally{delete box.dataset.liveRefreshBusy}
}

function xtext(x){return x.text||x.shortText||x.type?.text||x.type?.name||'Événement'}
function trustedFinishedResult(x,now=Date.now()){
 const date=Date.parse(x?.date),hasScores=x?.homeScore!==null&&x?.homeScore!==undefined&&String(x.homeScore).trim()!==''&&x?.awayScore!==null&&x?.awayScore!==undefined&&String(x.awayScore).trim()!=='',home=Number(x?.homeScore),away=Number(x?.awayScore);
 const sources=[x?.source,...(Array.isArray(x?.providers)?x.providers:[])].filter(Boolean).map(v=>String(v).toLowerCase());
 const trustedSource=sources.some(v=>v==='espn'||v==='api-football'||v==='sportscore'||v==='openligadb');
 return !!x&&x.finished===true&&!x.live&&!x.scoreConflict&&trustedSource&&Number.isFinite(date)&&date<now&&date>=now-730*86400000&&hasScores&&Number.isInteger(home)&&Number.isInteger(away)&&home>=0&&away>=0&&!!providerNorm(x.home)&&!!providerNorm(x.away);
}
function trustedUpcomingFixture(x,now=Date.now(),horizon=now+7*86400000){
 const date=Date.parse(x?.date),sources=[x?.source,...(Array.isArray(x?.providers)?x.providers:[])].filter(Boolean).map(v=>String(v).toLowerCase());
 return !!x&&!x.live&&!x.finished&&!x.scoreConflict&&Number.isFinite(date)&&date>now&&date<=horizon&&sources.some(v=>v==='espn'||v==='api-football'||v==='sportscore')&&!!providerNorm(x.home)&&!!providerNorm(x.away)&&!!x.league;
}
function recent(team,exclude,venue=null,teamId=null,teamSource=null,apiTeamId=null){
 const now=Date.now(),source=String(teamSource||'').toLowerCase(),teamKey=providerNorm(team);
 return matches.filter(x=>{
  if(!trustedFinishedResult(x,now)||x.id===exclude)return false;
  const sources=[x.source,...(Array.isArray(x.providers)?x.providers:[])].filter(Boolean).map(v=>String(v).toLowerCase());
  const hasEspn=sources.includes('espn'),hasApi=sources.includes('api-football');
  const fixtureHomeId=String(x.homeId||''),fixtureAwayId=String(x.awayId||'');
  const espnHome=source==='espn'&&hasEspn&&teamId&&fixtureHomeId===String(teamId);
  const espnAway=source==='espn'&&hasEspn&&teamId&&fixtureAwayId===String(teamId);
  const fixtureHomeApiId=x.apiHomeId||(String(x.source||'').toLowerCase()==='api-football'?x.homeId:null);
  const fixtureAwayApiId=x.apiAwayId||(String(x.source||'').toLowerCase()==='api-football'?x.awayId:null);
  const wantedApiId=apiTeamId||(source==='api-football'?teamId:null);
  const apiHome=wantedApiId&&hasApi&&fixtureHomeApiId&&String(fixtureHomeApiId)===String(wantedApiId);
  const apiAway=wantedApiId&&hasApi&&fixtureAwayApiId&&String(fixtureAwayApiId)===String(wantedApiId);
  // When both records carry ESPN IDs, a conflicting ID must not be overridden by a similar name.
  const homeIdConflict=source==='espn'&&hasEspn&&teamId&&fixtureHomeId&&fixtureHomeId!==String(teamId);
  const awayIdConflict=source==='espn'&&hasEspn&&teamId&&fixtureAwayId&&fixtureAwayId!==String(teamId);
  const sameHome=!!(espnHome||apiHome)||(!homeIdConflict&&providerNorm(x.home)===teamKey);
  const sameAway=!!(espnAway||apiAway)||(!awayIdConflict&&providerNorm(x.away)===teamKey);
  return venue==='home'?sameHome:venue==='away'?sameAway:sameHome||sameAway;
 }).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,8);
}
function isTeamHome(m,team,teamId=null,teamSource=null,apiTeamId=null){
 const source=String(teamSource||'').toLowerCase(),sources=[m.source,...(Array.isArray(m.providers)?m.providers:[])].filter(Boolean).map(v=>String(v).toLowerCase());
 const hasEspn=sources.includes('espn'),hasApi=sources.includes('api-football');
 const homeId=String(m.homeId||'');
 if(source==='espn'&&hasEspn&&teamId&&homeId)return homeId===String(teamId);
 const wantedApiId=apiTeamId||(source==='api-football'?teamId:null);
 const fixtureApiId=m.apiHomeId||(String(m.source||'').toLowerCase()==='api-football'?m.homeId:null);
 if(wantedApiId&&hasApi&&fixtureApiId)return String(fixtureApiId)===String(wantedApiId);
 return providerNorm(m.home)===providerNorm(team);
}
function points(m,team,teamId=null,teamSource=null,apiTeamId=null){const home=isTeamHome(m,team,teamId,teamSource,apiTeamId),sc=Number(home?m.homeScore:m.awayScore),op=Number(home?m.awayScore:m.homeScore);return sc>op?3:sc===op?1:0}
function dateKeyInAppZone(value){const prefs=readAppSettings(),zone=prefs.timezone||'Africa/Porto-Novo';try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(value));const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+p.month+p.day}catch(e){return dateKey(value)}}
function matchStats(list,team,teamId=null,teamSource=null,apiTeamId=null){
 const sample=list.slice(0,8),n=sample.length;
 if(!n)return null;
 let pts=0,wins=0,draws=0,losses=0,scored=0,conceded=0,over15=0,over25=0,under35=0,btts=0;
 for(const m of sample){const home=isTeamHome(m,team,teamId,teamSource,apiTeamId),forGoals=Number(home?m.homeScore:m.awayScore),against=Number(home?m.awayScore:m.homeScore);scored+=forGoals;conceded+=against;const p=points(m,team,teamId,teamSource,apiTeamId);pts+=p;if(p===3)wins++;else if(p===1)draws++;else losses++;const total=forGoals+against;if(total>=2)over15++;if(total>=3)over25++;if(total<=3)under35++;if(forGoals>0&&against>0)btts++}
 return {sample,n,ppg:pts/n,winRate:wins/n,drawRate:draws/n,lossRate:losses/n,unbeatenRate:(wins+draws)/n,scored:scored/n,conceded:conceded/n,goals:(scored+conceded)/n,over15:over15/n,over25:over25/n,under35:under35/n,bttsRate:btts/n};
}
function marketLine(label,value,detail,kind){
 return '<div class="pick-market"><div><b>'+safe(label)+'</b><small>'+safe(detail)+'</small></div><strong class="'+(kind||'')+'">'+safe(value)+'</strong></div>';
}
const CORNER_CACHE_KEY='gold-pronos-corner-cache-v2';
function readCornerCache(){try{return JSON.parse(localStorage.getItem(CORNER_CACHE_KEY)||'{}')}catch(e){return {}}}
function saveCornerCache(cache){try{localStorage.setItem(CORNER_CACHE_KEY,JSON.stringify(cache))}catch(e){}}
let cornerHistoryInFlight=null;
async function cornerHistory(teamMatches){
 if(cornerHistoryInFlight){
  const pending=cornerHistoryInFlight;
  await pending.catch(()=>{});
  if(cornerHistoryInFlight===pending)cornerHistoryInFlight=null;
  return cornerHistory(teamMatches);
 }
 const cache=readCornerCache(),now=Date.now(),chosen=teamMatches.slice(0,8),totals=[],missing=[];
 for(const m of chosen){
  if(!m?.code||!m?.id)continue;
  const key=String(m.id),entry=cache[key],age=entry?now-Number(entry.at||0):Infinity;
  const verified=entry?.verified===true||(entry?.verified===undefined&&Number.isFinite(Number(entry?.total)));
  if(entry&&verified&&age<7*86400000&&Number.isFinite(Number(entry.total))){totals.push(Number(entry.total));continue}
  if(entry&&entry.verified===false&&age<6*3600000)continue;
  missing.push({id:key.replace(/^espn-/,''),competition:m.code,key});
 }
 if(!missing.length)return totals;
 const db=window.GoldSupabase;if(!db?.functions?.invoke)return totals;
 const work=(async()=>{
  const {data,error}=await withTimeout(db.functions.invoke('corner-history',{body:{matches:missing.map(x=>({id:x.id,competition:x.competition}))}}),10000,'Délai de vérification des corners dépassé');
  if(error)throw error;
  const returned=new Set();
  for(const item of data?.matches||[]){
   const request=missing.find(x=>x.id===String(item.id)&&x.competition===item.competition);
   if(!request)continue;
   returned.add(request.key);
   if(item.verified!==true||!Number.isFinite(Number(item.total))){cache[request.key]={at:now,verified:false};continue}
   const total=Number(item.total);cache[request.key]={at:now,total,verified:true};totals.push(total);
  }
  for(const request of missing)if(!returned.has(request.key))cache[request.key]={at:now,verified:false};
  saveCornerCache(cache);
 })();
 cornerHistoryInFlight=work;
 try{await work}catch(error){console.warn('GOLD PRONOS corner-history:',error?.message||error)}
 finally{if(cornerHistoryInFlight===work)cornerHistoryInFlight=null}
 return totals;
}
function competitionImportance(m){
 const name=String(m?.league||m?.competition||'').toLowerCase();
 // Les cinq grands championnats doivent apparaître avant les autres compétitions.
 if(/premier league|laliga|la liga|bundesliga|serie a|ligue 1/.test(name))return 130;
 if(/champions league|ligue des champions|world cup|coupe du monde|european championship|championnat d.?europe|africa cup|coupe d.?afrique|copa america|gold cup|europa league|ligue europa|conference league|nations league|ligue des nations/.test(name))return 115;
 if(/eredivisie|primeira liga|süper lig|super lig|mls|major league soccer|saudi pro league/.test(name))return 85;
 if(/championship|segunda|serie b|2\. bundesliga|ligue 2|segunda division|first division|super league/.test(name))return 65;
 if(/u(?:-)?(?:15|16|17|18|19|20|21|23)|youth|junior|women|feminin|féminin/.test(name))return 35;
 return 45;
}
function compareMatchPriority(a,b,now=Date.now()){
 const state=m=>m.live?0:!m.finished&&new Date(m.date).getTime()>=now?1:2;
 const sa=state(a),sb=state(b);
 // Les grandes compétitions à venir doivent rester visibles avant les directs secondaires.
 if(sa===2||sb===2){if(sa!==sb)return sa-sb;return new Date(b.date)-new Date(a.date);}
 const importance=competitionImportance(b)-competitionImportance(a);
 if(importance)return importance;
 if(sa!==sb)return sa-sb;
 return new Date(a.date)-new Date(b.date);
}
function poissonDistribution(lambda,maxGoals=10){
 const values=[Math.exp(-lambda)];
 for(let i=1;i<=maxGoals;i++)values[i]=values[i-1]*lambda/i;
 return values;
}
function predictionModel(homeStats,awayStats,homeOverall,awayOverall){
 // Les attentes de buts combinent attaque/défense du contexte domicile/extérieur
 // et forme globale. Toutes les entrées viennent de scores finaux vérifiés.
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const lambdaHome=clamp(.65*((homeStats.scored+awayStats.conceded)/2)+.35*((homeOverall.scored+awayOverall.conceded)/2),.15,3.8);
 const lambdaAway=clamp(.65*((awayStats.scored+homeStats.conceded)/2)+.35*((awayOverall.scored+homeOverall.conceded)/2),.15,3.8);
 const hp=poissonDistribution(lambdaHome),ap=poissonDistribution(lambdaAway);
 let modelHome=0,modelDraw=0,modelAway=0,modelOver15=0,modelOver25=0,modelUnder35=0;
 for(let h=0;h<hp.length;h++)for(let a=0;a<ap.length;a++){
  const p=hp[h]*ap[a];
  if(h>a)modelHome+=p;else if(h===a)modelDraw+=p;else modelAway+=p;
  if(h+a>=2)modelOver15+=p;
  if(h+a>=3)modelOver25+=p;
  if(h+a<=3)modelUnder35+=p;
 }
 const empiricalHome=(homeStats.winRate+awayStats.lossRate)/2;
 const empiricalDraw=(homeStats.drawRate+awayStats.drawRate)/2;
 const empiricalAway=(homeStats.lossRate+awayStats.winRate)/2;
 const norm=empiricalHome+empiricalDraw+empiricalAway||1;
 const blend=(model,empirical)=>.6*model+.4*(empirical/norm);
 let pHome=blend(modelHome,empiricalHome),pDraw=blend(modelDraw,empiricalDraw),pAway=blend(modelAway,empiricalAway);
 const sum=pHome+pDraw+pAway||1;pHome/=sum;pDraw/=sum;pAway/=sum;
 const pOver15=.5*modelOver15+.5*((homeStats.over15+awayStats.over15)/2);
 const pOver25=.5*modelOver25+.5*((homeStats.over25+awayStats.over25)/2);
 const pUnder35=.5*modelUnder35+.5*((homeStats.under35+awayStats.under35)/2);
 const modelBtts=(1-Math.exp(-lambdaHome))*(1-Math.exp(-lambdaAway));
 const pBtts=.5*modelBtts+.5*((homeStats.bttsRate+awayStats.bttsRate)/2);
 return {lambdaHome,lambdaAway,pHome,pDraw,pAway,p1X:pHome+pDraw,pX2:pDraw+pAway,p12:pHome+pAway,pOver15,pOver25,pUnder35,pBtts};
}
function pct(value){return Math.round(value*100)+'%'}
function pick1N2(model,home,away){
 const outcomes=[{key:'1',p:model.pHome,label:'1 · '+home},{key:'N',p:model.pDraw,label:'N · Match nul'},{key:'2',p:model.pAway,label:'2 · '+away}].sort((a,b)=>b.p-a.p);
 const gap=outcomes[0].p-outcomes[1].p;
 if(outcomes[0].p<.45||gap<.08)return {label:'Pas de sélection 1N2',detail:'Probabilités estimées : 1 '+pct(model.pHome)+' · N '+pct(model.pDraw)+' · 2 '+pct(model.pAway)+'. Écart insuffisant pour isoler un résultat.',kind:'market-neutral'};
 return {label:outcomes[0].label+' ('+pct(outcomes[0].p)+')',detail:'Estimation indicative : 1 '+pct(model.pHome)+' · N '+pct(model.pDraw)+' · 2 '+pct(model.pAway)+'. Modèle buts + résultats récents vérifiés.',kind:'market-positive'};
}
function buildPredictionHistoryIndex(now=Date.now()){
 const byName=new Map(),byId=new Map();
 const add=(map,key,match)=>{if(!key)return;if(!map.has(key))map.set(key,[]);map.get(key).push(match)};
 for(const m of matches){
  if(!trustedFinishedResult(m,now))continue;
  add(byName,providerNorm(m.home),m);add(byName,providerNorm(m.away),m);
  const sources=[m.source,...(Array.isArray(m.providers)?m.providers:[])].filter(Boolean).map(v=>String(v).toLowerCase());
  if(sources.includes('espn')){
   if(m.homeId)add(byId,'espn:'+String(m.homeId),m);
   if(m.awayId)add(byId,'espn:'+String(m.awayId),m);
  }
  if(sources.includes('api-football')){
   const homeId=m.apiHomeId||(String(m.source||'').toLowerCase()==='api-football'?m.homeId:null);
   const awayId=m.apiAwayId||(String(m.source||'').toLowerCase()==='api-football'?m.awayId:null);
   if(homeId)add(byId,'api:'+String(homeId),m);
   if(awayId)add(byId,'api:'+String(awayId),m);
  }
 }
 return {byName,byId};
}
function recentFromPredictionIndex(index,team,exclude,venue=null,teamId=null,teamSource=null,apiTeamId=null){
 const source=String(teamSource||'').toLowerCase(),teamKey=providerNorm(team),candidates=new Set(index.byName.get(teamKey)||[]);
 if(source==='espn'&&teamId)for(const m of index.byId.get('espn:'+String(teamId))||[])candidates.add(m);
 const wantedApiId=apiTeamId||(source==='api-football'?teamId:null);
 if(wantedApiId)for(const m of index.byId.get('api:'+String(wantedApiId))||[])candidates.add(m);
 return [...candidates].filter(x=>{
  if(x.id===exclude)return false;
  const sources=[x.source,...(Array.isArray(x.providers)?x.providers:[])].filter(Boolean).map(v=>String(v).toLowerCase());
  const hasEspn=sources.includes('espn'),hasApi=sources.includes('api-football');
  const homeId=String(x.homeId||''),awayId=String(x.awayId||'');
  const espnHome=source==='espn'&&hasEspn&&teamId&&homeId===String(teamId);
  const espnAway=source==='espn'&&hasEspn&&teamId&&awayId===String(teamId);
  const fixtureHomeApiId=x.apiHomeId||(String(x.source||'').toLowerCase()==='api-football'?x.homeId:null);
  const fixtureAwayApiId=x.apiAwayId||(String(x.source||'').toLowerCase()==='api-football'?x.awayId:null);
  const apiHome=wantedApiId&&hasApi&&fixtureHomeApiId&&String(fixtureHomeApiId)===String(wantedApiId);
  const apiAway=wantedApiId&&hasApi&&fixtureAwayApiId&&String(fixtureAwayApiId)===String(wantedApiId);
  const homeConflict=source==='espn'&&hasEspn&&teamId&&homeId&&homeId!==String(teamId);
  const awayConflict=source==='espn'&&hasEspn&&teamId&&awayId&&awayId!==String(teamId);
  const sameHome=!!(espnHome||apiHome)||(!homeConflict&&providerNorm(x.home)===teamKey);
  const sameAway=!!(espnAway||apiAway)||(!awayConflict&&providerNorm(x.away)===teamKey);
  return venue==='home'?sameHome:venue==='away'?sameAway:sameHome||sameAway;
 }).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,8);
}
function renderPicks(){
 const box=$('picks');if(!box)return;
 const now=Date.now(),horizon=now+7*86400000,historyIndex=buildPredictionHistoryIndex(now);
 const dayMatches=matches.filter(m=>trustedUpcomingFixture(m,now,horizon)).sort((a,b)=>competitionImportance(b)-competitionImportance(a)||new Date(a.date)-new Date(b.date));const picksToRender=dayMatches;
 box.replaceChildren();
 const heading=document.createElement('div');heading.className='notice';heading.innerHTML='<b>PRONOSTICS · 7 PROCHAINS JOURS</b><br>'+dayMatches.length+' rencontre(s) à venir · pronostic affiché pour chaque rencontre confirmée · '+safe(appDate(now,{weekday:'long',day:'numeric',month:'long'}))+' au '+safe(appDate(horizon,{day:'numeric',month:'long'}))+' · Sélections calculées à partir des résultats vérifiés disponibles.';box.append(heading);
 if(!dayMatches.length){const empty=document.createElement('div');empty.className='notice';empty.textContent='Aucun match à venir confirmé dans les sept prochains jours pour les compétitions suivies. Le calendrier sera actualisé automatiquement.';box.append(empty);return}
 for(const m of picksToRender){
  const h=recentFromPredictionIndex(historyIndex,m.home,m.id,null,m.homeId,m.source,m.apiHomeId),a=recentFromPredictionIndex(historyIndex,m.away,m.id,null,m.awayId,m.source,m.apiAwayId),hs=matchStats(h,m.home,m.homeId,m.source,m.apiHomeId),as=matchStats(a,m.away,m.awayId,m.source,m.apiAwayId);
  const hHome=recentFromPredictionIndex(historyIndex,m.home,m.id,'home',m.homeId,m.source,m.apiHomeId),aAway=recentFromPredictionIndex(historyIndex,m.away,m.id,'away',m.awayId,m.source,m.apiAwayId);
  // Si l'échantillon domicile/extérieur est trop court, utiliser la forme globale vérifiée.
  // Les cartes indiquent explicitement ce repli et ne présentent pas la forme globale comme une statistique de lieu.
  const useHomeOverall=hHome.length<2,useAwayOverall=aAway.length<2;
  const homeContext=useHomeOverall?h:hHome,awayContext=useAwayOverall?a:aAway;
  const homeContextLabel=useHomeOverall?'forme globale':'domicile',awayContextLabel=useAwayOverall?'forme globale':'extérieur';
  const hhs=matchStats(homeContext,m.home,m.homeId,m.source,m.apiHomeId),aas=matchStats(awayContext,m.away,m.awayId,m.source,m.apiAwayId);
  const el=document.createElement('article');el.className='pick-card';
  el.innerHTML='<span class="eyebrow">'+safe(m.league)+'</span><div class="pick-team-heading">'+crestMarkup(m.home,m.homeLogo,m.homeNational?'pick-flag':'pick-crest')+'<h3>'+safe(m.home)+' <span>—</span> '+safe(m.away)+'</h3>'+crestMarkup(m.away,m.awayLogo,m.awayNational?'pick-flag':'pick-crest')+'</div><p><b>Coup d’envoi :</b> '+safe(appDate(m.date,{hour:'2-digit',minute:'2-digit'}))+'</p>';
  if(!hs||!as||hs.n<3||as.n<3||!hhs||!aas){
   const homeN=hs?.n||0,awayN=as?.n||0;
   el.innerHTML+='<div class="notice"><b>Analyse en attente · données vérifiées insuffisantes</b><p>Aucun pronostic directionnel n’est publié pour cette rencontre tant que les historiques fiables des deux équipes ne sont pas disponibles. Aucun choix 1N2, double chance, total de buts ou BTTS ne sera inventé.</p><small>Historique vérifié : '+homeN+' match(s) pour '+safe(m.home)+' · '+awayN+' pour '+safe(m.away)+' · domicile : '+hHome.length+' · extérieur : '+aAway.length+'. Les marchés seront calculés dès que l’échantillon sera suffisant.</small></div>';
   box.append(el);continue;
  }
  if(hs.n<5||as.n<5){el.innerHTML+='<div class="notice"><b>Échantillon limité · confiance faible</b><p>Analyse provisoire fondée sur '+hs.n+' match(s) pour '+safe(m.home)+' et '+as.n+' pour '+safe(m.away)+'. Vérifie les informations avant toute décision.</p></div>';}
  const model=predictionModel(hhs,aas,hs,as);
  const oneXtwo=pick1N2(model,m.home,m.away);
  const doubleOptions=[{label:'1X · '+m.home+' ou nul',p:model.p1X},{label:'2X · '+m.away+' ou nul',p:model.pX2}].sort((x,y)=>y.p-x.p);
  const double=doubleOptions[0].p>=.70?doubleOptions[0].label+' ('+pct(doubleOptions[0].p)+')':'Pas de sélection · double chance';
  const doubleWhy='Probabilités estimées : 1X '+pct(model.p1X)+' · X2 '+pct(model.pX2)+'. Seuil de sélection : 70 % ; sinon abstention.';
  const goals15=model.pOver15>=.65?'+ de 1,5 but ('+pct(model.pOver15)+')':'Pas de sélection · + de 1,5 ('+pct(model.pOver15)+')';
  const goals25=model.pOver25>=.60?'+ de 2,5 buts ('+pct(model.pOver25)+')':model.pUnder35>=.65?'Moins de 3,5 buts ('+pct(model.pUnder35)+')':'Pas de sélection · total 2,5 ('+pct(model.pOver25)+')';
  const btts=model.pBtts>=.62?'Oui ('+pct(model.pBtts)+')':model.pBtts<=.38?'Non ('+pct(1-model.pBtts)+')':'Pas de sélection ('+pct(model.pBtts)+')';
  const confidenceSamples=Math.min(hs.n,as.n,hhs.n,aas.n);
  const confidence=confidenceSamples>=6?'Échantillon correct':confidenceSamples>=4?'Confiance limitée':'Confiance faible';
  const sampleLabel='Forme récente vérifiée · '+(useHomeOverall?'forme globale pour '+m.home+' (domicile insuffisant)':'domicile pour '+m.home)+' · '+(useAwayOverall?'forme globale pour '+m.away+' (extérieur insuffisant)':'extérieur pour '+m.away);

  el.innerHTML+='<div class="pick-markets">'+
   marketLine('Résultat 1N2',oneXtwo.label,oneXtwo.detail,oneXtwo.kind)+
   marketLine('Double chance',double,doubleWhy,double.startsWith('Pas de sélection')?'market-neutral':'market-positive')+
   marketLine('Total de buts · 1,5',goals15,'Probabilité indicative combinant modèle de buts et fréquences observées : '+pct(model.pOver15)+'. Buts attendus : '+model.lambdaHome.toFixed(2)+' – '+model.lambdaAway.toFixed(2)+'.',goals15.startsWith('+')?'market-positive':'market-neutral')+
   marketLine('Total de buts · 2,5',goals25,'Plus de 2,5 : '+pct(model.pOver25)+' · moins de 3,5 : '+pct(model.pUnder35)+'. Seuils prudents ; abstention si aucun signal.',goals25.startsWith('Pas de sélection')?'market-neutral':'market-positive')+
   marketLine('Les deux équipes marquent · BTTS',btts,'Estimation indicative : '+pct(model.pBtts)+' oui · '+pct(1-model.pBtts)+' non, croisée avec les fréquences des scores vérifiés.',btts.startsWith('Pas de sélection')?'market-neutral':'market-positive')+
   marketLine('Fiabilité de l’échantillon',confidence,'Matchs vérifiés utilisés : '+hs.n+' pour '+m.home+', '+as.n+' pour '+m.away+' ; contexte : '+hhs.n+' domicile / '+aas.n+' extérieur. Ce niveau décrit la quantité de données, pas une garantie.', 'market-neutral')+
   '<div class="pick-market" data-corners><div><b>Total corners · 5,5</b><small>Recherche des statistiques officielles des derniers matchs…</small></div><strong>Vérification</strong></div>'+
   '</div><div class="pick-evidence"><b>Éléments vérifiés</b><p>'+safe(m.home)+' : '+hs.n+' matchs récents · '+hs.ppg.toFixed(2)+' pts/match · '+hs.scored.toFixed(2)+' but(s) marqués et '+hs.conceded.toFixed(2)+' encaissés en moyenne. À domicile : '+hhs.n+' matchs · '+hhs.ppg.toFixed(2)+' pts/match.</p><p>'+safe(m.away)+' : '+as.n+' matchs récents · '+as.ppg.toFixed(2)+' pts/match · '+as.scored.toFixed(2)+' but(s) marqués et '+as.conceded.toFixed(2)+' encaissés en moyenne. À l’extérieur : '+aas.n+' matchs · '+aas.ppg.toFixed(2)+' pts/match.</p><small>'+sampleLabel+' · Fréquences observées, non probabilités garanties. Calcul indicatif fondé sur les résultats disponibles.</small></div>';
  const aiBox=document.createElement('div');
  aiBox.className='pick-ai-check';
  aiBox.innerHTML='<button type="button" class="ghost" data-ai-check>Comparer avec 3 modèles IA</button><div class="pick-ai-result" data-ai-result aria-live="polite"></div>';
  el.append(aiBox);
  aiBox.querySelector('[data-ai-check]').addEventListener('click',async()=>{
   const button=aiBox.querySelector('[data-ai-check]'),result=aiBox.querySelector('[data-ai-result]');
   const db=window.GoldSupabase;
   if(!db){result.textContent='Service de compte indisponible. Actualise l’application.';return}
   const {data:{session}}=await db.auth.getSession();
   if(!session){result.textContent='Connecte-toi à ton compte pour lancer la comparaison IA.';$('account-open')?.click();return}
   button.disabled=true;button.textContent='Comparaison des modèles en cours…';result.textContent='Les modèles analysent les mêmes données vérifiées. Aucun pari n’est garanti.';
   const payload={
    fixture:{home:m.home,away:m.away,competition:m.league,kickoff:m.date},
    evidence:{
     home:{sample:hs.n,pointsPerMatch:Number(hs.ppg.toFixed(2)),goalsScoredAverage:Number(hs.scored.toFixed(2)),goalsConcededAverage:Number(hs.conceded.toFixed(2)),over15Rate:Number(hs.over15.toFixed(3)),over25Rate:Number(hs.over25.toFixed(3)),homeSample:hhs.n,homePointsPerMatch:Number(hhs.ppg.toFixed(2)),homeUnbeatenRate:Number(hhs.unbeatenRate.toFixed(3)),homeBttsRate:Number(hhs.bttsRate.toFixed(3))},
     away:{sample:as.n,pointsPerMatch:Number(as.ppg.toFixed(2)),goalsScoredAverage:Number(as.scored.toFixed(2)),goalsConcededAverage:Number(as.conceded.toFixed(2)),over15Rate:Number(as.over15.toFixed(3)),over25Rate:Number(as.over25.toFixed(3)),awaySample:aas.n,awayPointsPerMatch:Number(aas.ppg.toFixed(2)),awayUnbeatenRate:Number(aas.unbeatenRate.toFixed(3)),awayBttsRate:Number(aas.bttsRate.toFixed(3))}
    },
    markets:[
     {name:'Équipe la plus forte',options:['V1','N','V2','NO_BET'],current:oneXtwo.label.startsWith('1 ·')?'V1':oneXtwo.label.startsWith('N ·')?'N':oneXtwo.label.startsWith('2 ·')?'V2':'NO_BET'},
     {name:'Double chance',options:['1X','2X','NO_BET'],current:double.startsWith('1X')?'1X':double.startsWith('2X')?'2X':'NO_BET'},
     {name:'Total buts 1.5',options:['OVER_1_5','NO_BET'],current:goals15.startsWith('+')?'OVER_1_5':'NO_BET'},
     {name:'Total buts 2.5',options:['OVER_2_5','NO_BET'],current:goals25.startsWith('+')?'OVER_2_5':'NO_BET'},
     {name:'Les deux équipes marquent',options:['BTTS_YES','BTTS_NO','NO_BET'],current:btts.startsWith('Oui')?'BTTS_YES':btts.startsWith('Non')?'BTTS_NO':'NO_BET'}
    ]
   };
   try{
    const {data,error}=await db.functions.invoke('ai-crosscheck',{body:payload});
    if(error)throw error;
    if(!data?.verified){result.textContent=data?.message||'La comparaison n’a pas pu être validée.';return}
    const rows=(data.consensus||[]).map(x=>x.market+' : '+x.pick+' ('+x.agreement+' modèles d’accord)');
    result.textContent='Comparaison multi-IA · '+data.successfulModels+'/3 modèles\n'+rows.join('\n')+'\n'+data.disclaimer;
   }catch(error){
    let message=error?.message||'Erreur de connexion.';
    try{const body=await error.context?.json?.();if(body?.message)message=body.message;if(body?.code==='AI_NOT_CONFIGURED')message='Clé IA non configurée dans Supabase. Ajoute OPENROUTER_API_KEY dans les secrets du projet.'}catch(_){}
    result.textContent='Comparaison indisponible : '+message;
   }finally{button.disabled=false;button.textContent='Relancer la comparaison IA'}
  });
  box.append(el);
  const cornerNode=el.querySelector('[data-corners]');
  const cornerTimer=setTimeout(()=>{if(cornerNode.isConnected&&cornerNode.querySelector('small')?.textContent.includes('Recherche'))cornerNode.innerHTML='<div><b>Plus de 5,5 corners</b><small>La source met trop de temps à répondre. Relance les pronostics pour réessayer.</small></div><strong>Vérification interrompue</strong>'},14000);
  cornerHistory([...h.slice(0,4),...a.slice(0,4)]).then(all=>{
   clearTimeout(cornerTimer);
   if(!cornerNode.isConnected)return;
   if(all.length<4){cornerNode.innerHTML='<div><b>Total corners · 5,5</b><small>Statistiques de corners non publiées ou échantillon insuffisant par la source pour cette rencontre.</small></div><strong>Non disponible</strong>';return}
   const avg=all.reduce((sum,v)=>sum+v,0)/all.length;
   const hit=all.filter(v=>v>=6).length/all.length;
   const pick=avg>=7&&hit>=0.6?'+ de 5,5 corners':'Non retenu · prudence';
   cornerNode.innerHTML='<div><b>Total corners · 5,5</b><small>Moyenne observée : '+avg.toFixed(1)+' · '+Math.round(hit*100)+'% des matchs avec 6 corners ou plus · '+all.length+' observations.</small></div><strong class="'+(pick.startsWith('+')?'market-positive':'market-neutral')+'">'+pick+'</strong>';
  }).catch(()=>{clearTimeout(cornerTimer);if(cornerNode.isConnected)cornerNode.innerHTML='<div><b>Total corners · 5,5</b><small>Impossible de vérifier cette statistique auprès de la source.</small></div><strong>Non disponible</strong>'});
 }
}
function findRows(obj,out=[],seen=new Set()){
 if(!obj||typeof obj!=='object'||seen.has(obj))return out;seen.add(obj);
 if(Array.isArray(obj)){for(const x of obj)findRows(x,out,seen);return out}
 if(obj.team&&(obj.stats||obj.statsSummary||obj.rank!==undefined||obj.position!==undefined||obj.team.displayName||obj.team.name))out.push(obj);
 if(Array.isArray(obj.entries))for(const e of obj.entries)if(e?.team)out.push(e);
 for(const [k,v] of Object.entries(obj)){if(v&&typeof v==='object'&&k!=='team')findRows(v,out,seen)}
 return out;
}
function standingsRows(data){
 const found=findRows(data),map=new Map();
 for(const e of found){const id=e.team?.id||e.team?.uid||teamName(e);if(id&&!map.has(String(id)))map.set(String(id),e)}
 return [...map.values()].filter(e=>teamName(e)!=='Club non renseigné');
}
function stat(e,names){
 const s=e.stats||e.statsSummary||e.statistics||[];
 const aliases={gamesplayed:['gamesplayed','played','gp','mp'],wins:['wins','win','w'],ties:['ties','draw','draws','d'],losses:['losses','loss','l'],pointsfor:['pointsfor','goalsfor','gf','for'],pointsagainst:['pointsagainst','goalsagainst','ga','against'],points:['points','pts'],rank:['rank','position']};
 const wanted=names.flatMap(n=>aliases[n]||[n]).map(x=>x.toLowerCase().replace(/[^a-z]/g,''));
 const arr=Array.isArray(s)?s:Object.entries(s).map(([name,value])=>({name,value}));
 for(const x of arr){const key=String(x.name||x.abbreviation||x.type||x.shortDisplayName||x.displayName||'').toLowerCase().replace(/[^a-z]/g,'');if(wanted.includes(key))return x.displayValue??x.value??x.display??'—'}
 return '—';
}
function teamName(e){return e.team?.displayName||e.team?.name||e.team?.shortDisplayName||e.team?.abbreviation||'Club non renseigné'}
function normalizeStandingText(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim()}
function frenchCompetitionName(name,country){
 const n=String(name||'');
 if(/africa cup of nations.*qualif/i.test(n))return 'CAF · Qualifications CAN';
 if(/^africa cup of nations$/i.test(n))return 'CAF · Coupe d’Afrique des nations';
 if(/world cup.*qualif.*africa/i.test(n))return 'FIFA · Qualifications Coupe du monde CAF';
 if(/world cup.*qualif/i.test(n))return 'FIFA · Qualifications Coupe du monde';
 if(/friendlies/i.test(n))return 'Matchs amicaux';
 return n+(country?' · '+country:'');
}
function currentApiStandingOptions(){
 return (worldLeagues||[]).flatMap(item=>{
  const seasons=Array.isArray(item.seasons)?item.seasons:[];
  const season=seasons.find(x=>x.current)||seasons.slice().sort((a,b)=>Number(b.year||0)-Number(a.year||0))[0];
  if(!item.league?.id||!season?.year||season.coverage?.standings!==true)return [];
  const name=frenchCompetitionName(item.league.name,item.country?.name);
  return [{value:'api:'+item.league.id+':'+season.year,label:name+' · '+season.year,search:name+' '+(item.country?.name||'')+' '+season.year}];
 });
}
function allStandingsOptions(){
 return standingsLeagues.map(([value,label])=>({value,label,search:value+' '+label})).concat(currentApiStandingOptions());
}
function populateStandingsCompetitionOptions(){
 const select=$('standings-league');if(!select)return;
 const current=select.value,staticOptions=standingsLeagues.map(([value,label])=>'<option value="'+safe(value)+'">'+safe(label)+'</option>').join('');
 const apiOptions=currentApiStandingOptions().sort((a,b)=>a.label.localeCompare(b.label,'fr')).map(x=>'<option value="'+safe(x.value)+'">'+safe(x.label)+'</option>').join('');
 select.innerHTML='<optgroup label="Classements ESPN / OpenLigaDB">'+staticOptions+'</optgroup>';
 if([...select.options].some(o=>o.value===current))select.value=current;
}
function extractEspnStandingsGroups(data){
 const groups=[],seen=new Set();
 function walk(obj,path=[]){
  if(!obj||typeof obj!=='object')return;
  if(Array.isArray(obj.entries)&&obj.entries.some(e=>e?.team)){
   const rows=obj.entries.filter(e=>e?.team);
   const name=obj.name||obj.displayName||obj.abbreviation||obj.group?.name||obj.group?.displayName||path[path.length-1]||'Classement général';
   const key=String(name)+'|'+rows.map(e=>String(e.team?.id||teamName(e))).join(',');
   if(!seen.has(key)){seen.add(key);groups.push({name:String(name),rows})}
  }
  if(Array.isArray(obj)){obj.forEach((x,i)=>walk(x,path));return}
  for(const [key,value] of Object.entries(obj)){if(value&&typeof value==='object'&&key!=='team')walk(value,[...path,String(obj.name||obj.displayName||key)])}
 }
 walk(data);
 if(!groups.length){const rows=standingsRows(data);if(rows.length)groups.push({name:'Classement général',rows})}
 return groups;
}
function apiFootballStandingGroups(data){
 const raw=Array.isArray(data?.groups)?data.groups:[];
 return raw.map((rows,index)=>{
  const list=Array.isArray(rows)?rows:Array.isArray(rows?.rows)?rows.rows:[];
  const rawName=list.find(x=>x?.group)?.group||rows?.name||('Groupe '+String.fromCharCode(65+index));
  const name=String(rawName).replace(/^Group\s+/i,'Groupe ').replace(/^Conference\s+/i,'Conférence ');
  return {name,rows:list.filter(x=>x?.team?.name)};
 }).filter(g=>g.rows.length);
}
function standingTeamDisplayName(row,national=false){
 const name=row?.team?.displayName||row?.team?.name||teamName(row);
 if(!national)return name;
 const translations={
  'benin':'Bénin','central african republic':'République centrafricaine','mauritania':'Mauritanie',
  'burkina faso':'Burkina Faso','ivory coast':"Côte d’Ivoire",'cote d ivoire':"Côte d’Ivoire",
  'dr congo':'RD Congo','democratic republic of the congo':'RD Congo','south africa':'Afrique du Sud',
  'guinea bissau':'Guinée-Bissau','cape verde':'Cap-Vert','gambia':'Gambie','equatorial guinea':'Guinée équatoriale',
  'sudan':'Soudan','tanzania':'Tanzanie','ethiopia':'Éthiopie','cameroon':'Cameroun','morocco':'Maroc',
  'senegal':'Sénégal','egypt':'Égypte','somalia':'Somalie','algeria':'Algérie','tunisia':'Tunisie',
  'libya':'Libye','kenya':'Kenya','uganda':'Ouganda','rwanda':'Rwanda','zimbabwe':'Zimbabwe',
  'mozambique':'Mozambique','niger':'Niger','gabon':'Gabon','malawi':'Malawi','angola':'Angola',
  'sierra leone':'Sierra Leone','guinea':'Guinée','eritrea':'Érythrée','madagascar':'Madagascar',
  'liberia':'Liberia','burundi':'Burundi','zambia':'Zambie','comoros':'Comores','namibia':'Namibie',
  'ghana':'Ghana','nigeria':'Nigeria','congo':'Congo','lesotho':'Lesotho','mali':'Mali'
 };
 return translations[normalizeStandingText(name)]||name;
}
function standingNumber(value){const n=Number(value);return value!==null&&value!==undefined&&value!==''&&Number.isFinite(n)?n:null}
function standingMetric(row,key){
 if(key==='played')return row.all?.played??stat(row,['gamesplayed']);
 if(key==='wins')return row.all?.win??stat(row,['wins']);
 if(key==='draws')return row.all?.draw??stat(row,['ties']);
 if(key==='losses')return row.all?.lose??stat(row,['losses']);
 if(key==='gf')return row.goals?.for??stat(row,['pointsfor']);
 if(key==='ga')return row.goals?.against??stat(row,['pointsagainst']);
 if(key==='gd')return row.goalsDiff??'—';
 if(key==='points')return row.points??stat(row,['points']);
 return '—';
}
function renderStandingsGroups(groups,title,source,fetchedAt){
 const box=$('standings');if(!box)return;
 const national=/national|fifa|caf|afc|conmebol|concacaf/i.test(title);
 const query=normalizeStandingText($('standings-team-search')?.value||'');
 const visible=groups.map(g=>({...g,rows:g.rows.filter(row=>!query||normalizeStandingText(standingTeamDisplayName(row,national)).includes(query))})).filter(g=>g.rows.length);
 if(!visible.length){
  box.innerHTML='<div class="standings-empty"><b>'+ (query?'Aucune équipe trouvée':'Classement non disponible') +'</b><p>'+(query?'Aucune équipe ne correspond à « '+safe(query)+' » dans cette compétition.':'La source n’a fourni aucun groupe exploitable.')+'</p><small>Aucune position ne sera inventée. Vérifie le nom de la compétition ou actualise les données.</small></div>';
  return;
 }
 const found=query?visible.flatMap(g=>g.rows.map(row=>({row,group:g.name}))):[];
 const lookup=found.length?'<div class="standings-team-found"><b>Résultat de recherche</b>'+found.map(x=>'<span>'+safe(standingTeamDisplayName(x.row,national))+' · '+safe(x.group)+' · '+(standingNumber(x.row.rank)!==null?'Position '+safe(x.row.rank):'Position non publiée')+'</span>').join('')+'</div>':'';
 const groupHtml=visible.map(group=>{
  const rows=group.rows;
  const tableRows=rows.map(row=>{
   const name=standingTeamDisplayName(row,national),logo=row.team?.logo||row.team?.crest||'';
   const mark=national?teamFlagUrl(row.team):logo||crestUrl(row.team);
   const rank=standingNumber(row.rank);
   const team='<span class="standing-team">'+crestMarkup(name,mark,national?'standing-flag':'standing-crest')+'<b>'+safe(name)+'</b></span>';
   const v=key=>safe(standingMetric(row,key));
   return '<tr><td class="standing-rank">'+(rank===null?'—':safe(rank))+'</td><td>'+team+'</td><td>'+v('played')+'</td><td>'+v('wins')+'</td><td>'+v('draws')+'</td><td>'+v('losses')+'</td><td>'+v('gf')+'</td><td>'+v('ga')+'</td><td>'+v('gd')+'</td><td class="standing-points">'+v('points')+'</td></tr>';
  }).join('');
  const cards=rows.map(row=>{
   const name=standingTeamDisplayName(row,national),logo=row.team?.logo||row.team?.crest||'',mark=national?teamFlagUrl(row.team):logo||crestUrl(row.team),rank=standingNumber(row.rank);
   const v=key=>safe(standingMetric(row,key));
   return '<article class="standing-mobile-card"><div class="standing-mobile-top"><span class="standing-mobile-rank">'+(rank===null?'—':'#'+safe(rank))+'</span><span class="standing-team">'+crestMarkup(name,mark,national?'standing-flag':'standing-crest')+'<b>'+safe(name)+'</b></span><strong class="standing-mobile-points">'+v('points')+' <small>PTS</small></strong></div><div class="standing-mobile-stats"><span><b>'+v('played')+'</b><small>MJ</small></span><span><b>'+v('wins')+'</b><small>V</small></span><span><b>'+v('draws')+'</b><small>N</small></span><span><b>'+v('losses')+'</b><small>D</small></span><span><b>'+v('gf')+'</b><small>BP</small></span><span><b>'+v('ga')+'</b><small>BC</small></span><span><b>'+v('gd')+'</b><small>Diff.</small></span></div></article>';
  }).join('');
  return '<section class="standings-group"><h4>'+safe(group.name)+'</h4><div class="standings-desktop"><div class="table-wrap"><table class="standings-table"><thead><tr><th>Pos.</th><th>Équipe</th><th>MJ</th><th>V</th><th>N</th><th>D</th><th>BP</th><th>BC</th><th>Diff.</th><th>Pts</th></tr></thead><tbody>'+tableRows+'</tbody></table></div></div><div class="standings-mobile">'+cards+'</div></section>';
 }).join('');
 box.innerHTML='<div class="standings-heading"><div><span>CLASSEMENT OFFICIEL</span><h3>'+safe(title)+'</h3><small>'+groups.reduce((n,g)=>n+g.rows.length,0)+' équipes · '+safe(source)+'</small></div><span class="standings-live-dot">● Source consultée</span></div>'+lookup+groupHtml+'<p class="standings-source">Source : '+safe(source)+' · Dernière consultation : '+safe(fetchedAt||new Date().toLocaleString(appLocale()))+'. Les positions non publiées et les statistiques absentes restent indiquées « — ».</p>';
}
function apiQualifierRegion(code){
 const key=String(code||'');
 if(key.endsWith('.caf'))return ['africa','caf'];
 if(key.endsWith('.afc'))return ['asia','afc'];
 if(key.endsWith('.uefa'))return ['europe','uefa'];
 if(key.endsWith('.conmebol'))return ['south america','conmebol'];
 if(key.endsWith('.concacaf'))return ['north america','central america','concacaf'];
 if(key.endsWith('.ofc'))return ['oceania','ofc'];
 return [];
}
async function findApiFootballQualifierStanding(code){
 if(!Array.isArray(worldLeagues)||!worldLeagues.length)await loadApiFootballLeagues(false);
 const regions=apiQualifierRegion(code);
 if(!regions.length)return null;
 const candidates=(worldLeagues||[]).filter(item=>{
  const name=normalizeStandingText(item?.league?.name||'');
  const country=normalizeStandingText(item?.country?.name||'');
  const full=name+' '+country;
  const isWorldCup=/world cup|coupe du monde/.test(full);
  const regionMatch=regions.some(region=>full.includes(region));
  const seasons=Array.isArray(item.seasons)?item.seasons:[];
  return item?.league?.id&&isWorldCup&&regionMatch&&seasons.some(season=>season?.coverage?.standings===true);
 }).map(item=>{
  const seasons=(item.seasons||[]).filter(season=>season?.coverage?.standings===true).sort((a,b)=>Number(b.year||0)-Number(a.year||0));
  const season=seasons.find(x=>x.current)||seasons[0];
  return season?{leagueId:String(item.league.id),season:Number(season.year),name:item.league.name}:null;
 }).filter(Boolean);
 return candidates[0]||null;
}
const OPENLIGADB_LEAGUES_CACHE_KEY='gold-pronos-openligadb-leagues-v1';
function openLigaSeason(){const d=new Date();return d.getUTCMonth()+1>=7?d.getUTCFullYear():d.getUTCFullYear()-1}
function openLigaNameMatch(item,code){
 const raw=normalizeStandingText([item?.leagueName,item?.name].filter(Boolean).join(' '));
 const shortcut=normalizeStandingText(item?.leagueShortcut||'');
 const shortcuts={'ger.1':['bl1'],'ger.2':['bl2'],'eng.1':['pl'],'eng.2':['elc'],'esp.1':['la1'],'esp.2':['la2'],'ita.1':['it1'],'fra.1':['fr1'],'ned.1':['nl1'],'por.1':['pt1']};
 const names={'ger.1':['bundesliga'],'ger.2':['2 bundesliga'],'eng.1':['premier league'],'eng.2':['championship'],'esp.1':['laliga','la liga'],'esp.2':['segunda division','la liga 2','laliga 2'],'ita.1':['serie a'],'fra.1':['ligue 1'],'ned.1':['eredivisie'],'por.1':['primeira liga','liga portugal']};
 return (shortcuts[code]||[]).includes(shortcut)||(names[code]||[]).some(x=>raw.includes(normalizeStandingText(x)));
}
function mapOpenLigaStandingRows(rows){
 return (Array.isArray(rows)?rows:[]).map((r,i)=>{
  const name=String(r.teamName||r.team?.teamName||r.team?.name||'').trim();if(!name)return null;
  const n=v=>v===null||v===undefined||v===''?null:Number(v),gf=n(r.goals??r.goalsFor),ga=n(r.opponentGoals??r.goalsAgainst);
  return {rank:n(r.position??r.rank)??i+1,team:{id:String(r.teamInfoId||name),name,displayName:name,logo:r.teamIconUrl||''},
   all:{played:n(r.matches??r.played??r.matchesPlayed),win:n(r.won??r.wins),draw:n(r.draw??r.draws),lose:n(r.lost??r.losses)},
   goals:{for:gf,against:ga},goalsDiff:gf!==null&&ga!==null?gf-ga:'—',points:n(r.points)};
 }).filter(Boolean);
}
async function fetchOpenLigaStandings(code){
 const now=Date.now(),season=openLigaSeason();let leagues=[];
 try{const cache=JSON.parse(localStorage.getItem(OPENLIGADB_LEAGUES_CACHE_KEY)||'null');if(cache&&now-cache.at<43200000&&Array.isArray(cache.leagues))leagues=cache.leagues}catch(_){}
 if(!leagues.length){const data=await get('https://api.openligadb.de/getavailableleagues/'+season,12000);leagues=Array.isArray(data)?data:[];if(leagues.length)try{localStorage.setItem(OPENLIGADB_LEAGUES_CACHE_KEY,JSON.stringify({at:now,leagues}))}catch(_){}}
 const league=leagues.find(x=>openLigaNameMatch(x,code));if(!league?.leagueShortcut)throw Error('Compétition non couverte par OpenLigaDB');
 const data=await get('https://api.openligadb.de/getbltable/'+encodeURIComponent(league.leagueShortcut)+'/'+Number(league.leagueSeason||season),12000);
 const rows=mapOpenLigaStandingRows(data);if(!rows.length)throw Error('Aucun tableau OpenLigaDB exploitable');
 return {groups:[{name:'Classement général',rows}],source:'OpenLigaDB',fetchedAt:new Date().toISOString()};
}
function saveStandingsCache(code,payload){try{const all=JSON.parse(localStorage.getItem('gold-pronos-standings-cache-v1')||'{}');all[code]={...payload,savedAt:Date.now()};localStorage.setItem('gold-pronos-standings-cache-v1',JSON.stringify(all))}catch(_){}}
function readStandingsCache(code){try{return JSON.parse(localStorage.getItem('gold-pronos-standings-cache-v1')||'{}')[code]||null}catch(_){return null}}
async function loadStandings(){
 const select=$('standings-league'),code=select?.value,box=$('standings');if(!code||!box)return;activeLeague=code;
 const selected=allStandingsOptions().find(x=>x.value===code);
 const selectedName=selected?.label||code;
 box.innerHTML='<div class="loading">Chargement du classement officiel de '+safe(selectedName)+'…</div>';
 try{
  let groups=[],source='ESPN',fetchedAt='';
  if(!code.startsWith('api:')){
   let lastError=null;
   const urls=['https://site.api.espn.com/apis/v2/sports/soccer/'+encodeURIComponent(code)+'/standings','https://site.web.api.espn.com/apis/v2/sports/soccer/'+encodeURIComponent(code)+'/standings'];
   for(const url of urls){try{const data=await get(url,15000);groups=extractEspnStandingsGroups(data);if(groups.length)break}catch(error){lastError=error}}
   if(!groups.length){try{const fallback=await fetchOpenLigaStandings(code);groups=fallback.groups;source=fallback.source;fetchedAt=fallback.fetchedAt}catch(error){lastError=error}}
   // Aucun appel API-Football : ce fournisseur est désactivé à la demande du propriétaire.
   if(!groups.length){const cached=readStandingsCache(code);if(cached?.groups?.length){groups=cached.groups;source=(cached.source||'Source précédente')+' · cache local';fetchedAt=cached.fetchedAt||''}}
   if(!groups.length)throw lastError||Error('Aucun classement officiel publié par les sources disponibles');
  }
  if(!groups.length)throw Error('Aucun tableau de classement officiel exploitable');
  lastStandingsGroups=groups;lastStandingsTitle=selectedName;lastStandingsSource=source;lastStandingsAt=fetchedAt;
  if(!String(source).includes('cache local'))saveStandingsCache(code,{groups,source,fetchedAt});
  renderStandingsGroups(groups,selectedName,source,fetchedAt);
 }catch(e){
  console.warn('[GOLD PRONOS] Classement indisponible pour '+code,e);
  box.innerHTML='<div class="standings-empty"><b>Classement officiel momentanément indisponible</b><p>Les sources consultées ne fournissent pas de tableau exploitable pour cette compétition.</p><small>Aucun classement estimé ou inventé ne sera affiché. Réessaie après actualisation des données.</small></div>';
 }
}
function renderTeamCatalog(unique,code,box,stale=false){
 const national=isNationalCompetition(code);
 box.innerHTML=(stale?'<div class="notice">Source momentanément indisponible : affichage du dernier catalogue officiel enregistré sur cet appareil.</div>':'')+unique.map(t=>{const name=t.displayName||t.name||'Équipe',logo=national?teamFlagUrl(t):crestUrl(t),kind=national?'flag-crest':'crest';return '<article class="team-tile"><div class="team-crest-wrap">'+crestMarkup(name,logo,kind)+'</div><b>'+safe(name)+'</b><small>'+safe(t.location||t.country?.name||'')+'</small><span class="team-source-label">'+(national?(logo?'DRAPEAU NATIONAL':'DRAPEAU NON FOURNI'):(logo?'ÉCUSSON FOURNI':'IDENTITÉ DU CLUB'))+'</span><button type="button" class="team-open" data-team="'+safe(t.id)+'" data-code="'+safe(code)+'">Voir la fiche</button><button type="button" class="team-fav" data-fav-team="'+safe(t.id)+'" data-name="'+safe(name)+'">☆ Ajouter aux favoris</button></article>'}).join('');
 box.querySelectorAll('.team-open').forEach(b=>b.onclick=()=>loadTeamProfile(b.dataset.code,b.dataset.team));
 box.querySelectorAll('[data-fav-team]').forEach(b=>b.onclick=()=>toggleFavorite('favorite_teams','team_id',b.dataset.favTeam,b.dataset.name));
}
async function loadTeams(){
 const code=$('teams-competition')?.value,box=$('teams-list'),profile=$('team-profile');if(!code||!box)return;
 profile.innerHTML='';box.innerHTML='<div class="loading">Chargement des clubs et sélections…</div>';
 const cacheKey='gold-pronos-team-catalog-'+code;
 try{
  const db=window.GoldSupabase;if(!db)throw Error('Service sécurisé des équipes indisponible');
  const {data:d,error}=await withTimeout(db.functions.invoke('teams-catalog',{body:{competition:code}}),18000,'Le catalogue des équipes ne répond pas dans le délai prévu.');
  if(error)throw error;
  const rows=d?.teams||[];
  const unique=[...new Map(rows.map(t=>[String(t.id),t])).values()];
  if(!unique.length)throw Error('Aucune équipe fournie pour cette compétition');
  try{localStorage.setItem(cacheKey,JSON.stringify({savedAt:Date.now(),teams:unique}))}catch(_){}
  renderTeamCatalog(unique,code,box,false);
 }catch(e){
  let cached=null;try{cached=JSON.parse(localStorage.getItem(cacheKey)||'null')}catch(_){}
  if(Array.isArray(cached?.teams)&&cached.teams.length)renderTeamCatalog(cached.teams,code,box,true);
  else box.innerHTML='<div class="notice">Impossible de charger les équipes officielles pour le moment. '+safe(e?.message||'Le fournisseur ne répond pas.')+' Réessaie dans quelques instants. Aucune équipe ni image fictive ne sera affichée.</div>';
 }
}
async function loadTeamProfile(code,id){
 const box=$('team-profile');box.innerHTML='<div class="loading">Chargement de la fiche officielle, du stade et de l’effectif…</div>';
 try{
  const db=window.GoldSupabase;if(!db)throw Error('Service sécurisé des fiches équipes indisponible');
  const {data,error}=await withTimeout(db.functions.invoke('team-profile',{body:{competition:code,teamId:String(id)}}),22000,'La fiche équipe met trop de temps à répondre.');
  if(error)throw error;
  if(!data)throw Error('La source officielle n’a retourné aucune fiche');
  const team=data.team||{},list=Array.isArray(data.athletes)?data.athletes:[],rejectedRoster=Number(data.rejected_roster_entries||0);
  const venue=team.franchise?.venue||team.venue||team.homeVenue||{};
  const national=isNationalCompetition(code);
  const logo=national?teamFlagUrl(team):crestUrl(team);
  const name=team.displayName||team.name||team.shortDisplayName||'Équipe';
  const value=(...xs)=>xs.find(x=>x!==undefined&&x!==null&&String(x).trim()!=='');
  const facts=[
   ['Ville',value(team.location,team.franchise?.location)],
   ['Pays',value(team.country?.name,team.country?.displayName,team.country)],
   ['Surnom',value(team.nickname,team.shortName)],
   ['Fondation',value(team.foundingDate,team.founded,team.established,team.franchise?.founded)],
   ['Première saison',value(team.firstYearOfPlay,team.franchise?.firstYearOfPlay)],
   ['Couleurs',value(team.color&&('#'+team.color),team.alternateColor&&('#'+team.alternateColor))],
   ['Entraîneur',value(team.coach?.fullName,team.coaches?.[0]?.fullName)],
   ['Compétition',value(team.groups?.[0]?.name,team.league?.name)]
  ].filter(x=>x[1]);
  const stadium=[
   ['Stade',value(venue.fullName,venue.displayName,venue.name,team.franchise?.venueName)],
   ['Ville du stade',value(venue.address?.city,venue.city,venue.location)],
   ['Capacité',value(venue.capacity,venue.seatingCapacity)],
   ['Surface',value(venue.grass,venue.surface)]
  ].filter(x=>x[1]);
  const history=[
   ['Fondé',value(team.foundingDate,team.founded,team.established,team.franchise?.founded)],
   ['Première saison',value(team.firstYearOfPlay,team.franchise?.firstYearOfPlay)],
   ['Palmarès',Array.isArray(team.honors)?team.honors.length+' distinction(s) répertoriée(s)':null]
  ].filter(x=>x[1]);
  const honours=Array.isArray(team.honors)?team.honors:(Array.isArray(team.achievements)?team.achievements:[]);
  const esc=x=>safe(String(x));
  const factsHtml=facts.length?'<div class="team-facts">'+facts.map(x=>'<div><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>').join('')+'</div>':'<p class="notice">Les données biographiques officielles ne sont pas détaillées par le fournisseur pour cette équipe.</p>';
  const stadiumHtml='<h4>Stade et enceinte</h4>'+(stadium.length?'<div class="team-facts">'+stadium.map(x=>'<div><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>').join('')+'</div>':'<p class="notice">Le stade n’est pas renseigné dans la fiche officielle disponible. Nous ne lui attribuons pas de stade supposé.</p>');
  const historyHtml='<h4>Historique du club</h4>'+(history.length?'<div class="team-facts">'+history.map(x=>'<div><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>').join('')+'</div>':'<p class="notice">La date de fondation et les repères historiques ne sont pas publiés dans la fiche fournisseur pour cette équipe.</p>');
  box.innerHTML='<article class="team-profile-card"><div class="team-profile-head">'+crestMarkup(name,logo,national?'profile-flag':'profile-crest')+'<div><span class="eyebrow">FICHE ÉQUIPE · EFFECTIF ESPN · PHOTOS '+esc(data.photo_source||"ESPN")+'</span><h3>'+esc(name)+'</h3><p>'+esc(value(team.abbreviation,team.location,'')||'')+'</p></div></div>'+factsHtml+historyHtml+stadiumHtml+(honours.length?'<h4>Palmarès communiqué</h4><ul>'+honours.map(x=>'<li>'+esc(x.name||x.description||x.title||x)+'</li>').join('')+'</ul>':'')+'<h4>Effectif et photos des joueurs</h4>'+(rejectedRoster?'<div class="notice">'+rejectedRoster+' entrée(s) de joueurs ont été écartées car leur appartenance au club n’a pas pu être confirmée.</div>':'')+(list.length?'<div class="player-grid">'+list.map(p=>{const a=p.athlete||p,photo=a.headshot?.href||a.photo||a.image||'';return '<div class="player-tile">'+(photo?'<img loading="lazy" src="'+esc(photo)+'" alt="Photo de '+esc(a.displayName||a.fullName||'joueur')+'">':'<div class="player-no-photo">Photo non fournie</div>')+'<b>'+esc(a.displayName||a.fullName||a.name||'Joueur')+'</b><small>'+esc(a.position?.displayName||a.position?.name||a.position?.abbreviation||'')+'</small></div>'}).join('')+'</div>':'<div class="notice">L’effectif détaillé ou les photos ne sont pas publiés par la source pour cette équipe.</div>')+'</article>';
  box.scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){box.innerHTML='<div class="notice">Impossible de charger la fiche officielle de cette équipe. '+safe(e?.message||'Le fournisseur ne répond pas.')+' Aucune information historique ou de stade ne sera inventée.</div>'}
}
function toast(message){const el=$('toast');if(!el)return;el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
async function currentUser(){const db=window.GoldSupabase;if(!db)return null;const r=await db.auth.getUser();return r.data?.user||null}
async function toggleFavorite(table,key,value,name){
 const db=window.GoldSupabase,user=await currentUser();if(!db||!user){toast('Connecte-toi pour enregistrer tes favoris.');$('account-open').click();return}
 const found=await db.from(table).select('id').eq('user_id',user.id).eq(key,String(value)).maybeSingle();
 if(found.error){toast('Impossible de vérifier ce favori.');return}
 if(found.data){const del=await db.from(table).delete().eq('id',found.data.id);if(del.error){toast('Suppression impossible.');return}toast('Favori retiré.')}
 else{const payload={user_id:user.id,[key]:String(value),[table==='favorite_teams'?'team_name':'competition_name']:name};const ins=await db.from(table).insert(payload);if(ins.error){toast('Enregistrement impossible : '+ins.error.message);return}toast('Ajouté aux favoris.')}
 await loadAccountFeatures();
}
async function loadAccountFeatures(){
 const db=window.GoldSupabase,user=await currentUser();if(!db||!user)return;
 const [teams,comps,pref]=await Promise.all([
  db.from('favorite_teams').select('id,team_id,team_name').eq('user_id',user.id).order('created_at',{ascending:false}),
  db.from('favorite_competitions').select('id,competition_id,competition_name').eq('user_id',user.id).order('created_at',{ascending:false}),
  db.from('notification_preferences').select('*').eq('user_id',user.id).maybeSingle()
 ]);
 const tf=$('account-fav-teams'),cf=$('account-fav-comps');
 if(tf)tf.innerHTML=teams.error?'<p class="muted">Favoris momentanément indisponibles.</p>':(teams.data||[]).length?(teams.data||[]).map(x=>{const m=matches.find(z=>String(z.homeId)===String(x.team_id)||String(z.awayId)===String(x.team_id));const logo=m?(String(m.homeId)===String(x.team_id)?m.homeLogo:m.awayLogo):'';return '<div class="favorite-row"><span class="favorite-team-name">'+crestMarkup(x.team_name,logo,'favorite-crest')+safe(x.team_name)+'</span><button type="button" data-remove-team="'+safe(x.id)+'">Retirer</button></div>'}).join(''):'<p class="muted">Aucun club favori pour le moment. Ajoute-en depuis la page Clubs & sélections.</p>';
 if(cf)cf.innerHTML=comps.error?'<p class="muted">Favoris momentanément indisponibles.</p>':(comps.data||[]).length?(comps.data||[]).map(x=>'<div class="favorite-row"><span>'+safe(x.competition_name)+'</span><button type="button" data-remove-comp="'+safe(x.id)+'">Retirer</button></div>').join(''):'<p class="muted">Aucune compétition favorite pour le moment.</p>';
 tf?.querySelectorAll('[data-remove-team]').forEach(b=>b.onclick=async()=>{await db.from('favorite_teams').delete().eq('id',b.dataset.removeTeam);loadAccountFeatures()});
 cf?.querySelectorAll('[data-remove-comp]').forEach(b=>b.onclick=async()=>{await db.from('favorite_competitions').delete().eq('id',b.dataset.removeComp);loadAccountFeatures()});
 const p=pref.data||{kickoff:true,goals:true,fulltime:true,halftime_fulltime:true,reminder_minutes:15};[['pref-notifications','enabled'],['pref-kickoff','kickoff'],['pref-goals','goals'],['pref-halftime','halftime'],['pref-fulltime','fulltime'],['pref-lineups','lineups'],['pref-redcards','red_cards'],['pref-penalties','penalties'],['pref-substitutions','substitutions'],['pref-reminders','match_reminders'],['pref-favorites-only','favorite_teams_only']].forEach(([id,k])=>{const el=$(id);if(el)el.checked=!!p[k]});const mins=$('pref-reminder-minutes');if(mins)mins.value=String(p.reminder_minutes||15);
}
function vapidKeyBytes(value){
 const base64=String(value).replace(/-/g,'+').replace(/_/g,'/');
 const raw=atob(base64+'='.repeat((4-base64.length%4)%4));
 return Uint8Array.from(raw,ch=>ch.charCodeAt(0));
}
async function enableBackgroundPush(){
 const status=$('push-status'),button=$('enable-background-push'),db=window.GoldSupabase;
 if(!db){if(status)status.textContent='Service de compte indisponible.';return}
 const user=await currentUser();if(!user){if(status)status.textContent='Connecte-toi à ton compte avant d’activer les notifications.';$('account-open')?.click();return}
 if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window)){if(status)status.textContent='Ce navigateur ne prend pas en charge les notifications web push. Utilise Chrome et installe GOLD PRONOS comme application.';return}
 if(!window.isSecureContext){if(status)status.textContent='Les notifications nécessitent une connexion HTTPS.';return}
 button.disabled=true;if(status)status.textContent='Vérification de la configuration sécurisée…';
 try{
  const {data:cfg,error:cfgError}=await db.functions.invoke('push-config',{method:'GET'});
  if(cfgError)throw cfgError;
  if(!cfg?.configured||!cfg.publicKey){if(status)status.textContent='Configuration incomplète : les clés VAPID doivent être ajoutées dans Supabase Secrets avant l’activation.';return}
  let permission=Notification.permission;if(permission==='default')permission=await Notification.requestPermission();
  if(permission!=='granted'){if(status)status.textContent='Autorisation de notification refusée sur cet appareil.';return}
  const registration=await navigator.serviceWorker.ready;
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:vapidKeyBytes(cfg.publicKey)});
  const data=subscription.toJSON(),keys=data.keys||{};
  const {error}=await db.from('push_subscriptions').upsert({user_id:user.id,endpoint:subscription.endpoint,p256dh:keys.p256dh,auth:keys.auth,user_agent:navigator.userAgent,updated_at:new Date().toISOString()},{onConflict:'endpoint'});
  if(error)throw error;
  const {error:prefError}=await db.from('notification_preferences').upsert({user_id:user.id,enabled:true,timezone:readAppSettings().timezone||'Africa/Porto-Novo',updated_at:new Date().toISOString()},{onConflict:'user_id'});
  if(prefError)throw prefError;
  await loadAccountFeatures();
  if(status)status.textContent='Notifications en arrière-plan activées. Les événements sont surveillés automatiquement chaque minute. Tu peux personnaliser les alertes dans les paramètres.';
  toast('Abonnement push et alertes serveur activés.');
 }catch(error){if(status)status.textContent='Activation impossible : '+(error?.message||'Erreur technique.');}
 finally{button.disabled=false}
}
async function saveNotificationPrefs(){
 const db=window.GoldSupabase,user=await currentUser();if(!db||!user){toast('Connecte-toi pour enregistrer ces réglages.');return}
 const enabled=$('pref-notifications').checked;
 if(enabled&&'Notification'in window&&Notification.permission==='default'){const permission=await Notification.requestPermission();if(permission!=='granted'){toast('Autorisation de notification refusée.');$('pref-notifications').checked=false;return}}
 if(enabled&&(!('Notification'in window)||Notification.permission!=='granted')){toast('Les notifications ne sont pas autorisées sur cet appareil.');$('pref-notifications').checked=false;return}
 const payload={user_id:user.id,enabled,kickoff:$('pref-kickoff').checked,goals:$('pref-goals').checked,red_cards:$('pref-redcards').checked,penalties:$('pref-penalties').checked,substitutions:$('pref-substitutions').checked,halftime:$('pref-halftime').checked,fulltime:$('pref-fulltime').checked,halftime_fulltime:$('pref-halftime').checked||$('pref-fulltime').checked,lineups:$('pref-lineups').checked,match_reminders:$('pref-reminders').checked,reminder_minutes:Number($('pref-reminder-minutes').value),favorite_teams_only:$('pref-favorites-only').checked,timezone:readAppSettings().timezone||'Africa/Porto-Novo',updated_at:new Date().toISOString()};
 const {error}=await db.from('notification_preferences').upsert(payload,{onConflict:'user_id'});toast(error?'Impossible d’enregistrer les alertes.':'Préférences d’alertes enregistrées.');
}
const APP_SETTINGS_KEY='gold-pronos-settings-v1';
function readAppSettings(){try{return JSON.parse(localStorage.getItem(APP_SETTINGS_KEY)||'{}')}catch(e){return {}}}
function scheduleRefresh(){if(window.goldPronosRefreshTimer)clearInterval(window.goldPronosRefreshTimer);const ms=Number(readAppSettings().refreshMs)||180000;window.goldPronosRefreshTimer=setInterval(refresh,ms)}
function loadSettings(){const p=readAppSettings();$('settings-language').value=p.language||window.GoldI18n?.getLanguage?.()||'fr';$('settings-timezone').value=p.timezone||'Africa/Porto-Novo';$('settings-refresh').value=String(p.refreshMs||180000);$('settings-status').textContent='Fuseau horaire : '+$('settings-timezone').selectedOptions[0].text+'. Actualisation : '+$('settings-refresh').selectedOptions[0].text+'.'}
function saveSettings(){const p={language:$('settings-language').value,timezone:$('settings-timezone').value,refreshMs:Number($('settings-refresh').value)};localStorage.setItem(APP_SETTINGS_KEY,JSON.stringify(p));window.GoldI18n?.setLanguage?.(p.language);scheduleRefresh();$('settings-status').textContent='Paramètres enregistrés sur cet appareil.';toast('Paramètres enregistrés.')}
function renderVIP(){const box=$('vip-list');if(!box)return;const cards=[...$('picks').querySelectorAll('.pick-card')];box.innerHTML=cards.length?cards.slice(0,5).map(x=>x.outerHTML).join(''):'<div class="notice">Aucune analyse vérifiée ne peut être proposée pour le moment. Reviens lorsque davantage de résultats seront disponibles.</div>';box.querySelectorAll('[data-ai-check]').forEach(button=>{button.textContent='Ouvrir l’analyse complète';button.onclick=()=>document.querySelector('[data-page="pronos"]')?.click()})}
let previousScores=new Map(),previousStatuses=new Map(),previousPeriods=new Map();
async function localMatchAlerts(){
 const db=window.GoldSupabase,user=await currentUser();if(!db||!user||!('Notification'in window)||Notification.permission!=='granted')return;
 const {data:p}=await db.from('notification_preferences').select('*').eq('user_id',user.id).maybeSingle();if(!p?.enabled)return;
 let favIds=[];
 if(p.favorite_teams_only){const fav=await db.from('favorite_teams').select('team_id').eq('user_id',user.id);favIds=(fav.data||[]).map(x=>String(x.team_id));if(!favIds.length)return}
 const registration=await navigator.serviceWorker?.getRegistration();
 const send=(title,body,tag)=>{const options={body,icon:'./icon.svg',tag:'gold-pronos-'+tag};if(registration?.showNotification)registration.showNotification(title,options);else new Notification(title,options)};
 for(const m of matches){
  if(p.favorite_teams_only&&!favIds.includes(String(m.homeId))&&!favIds.includes(String(m.awayId))&&!favIds.includes(m.home)&&!favIds.includes(m.away))continue;
  if(p.match_reminders&&!m.live&&!m.finished){const mins=Number(p.reminder_minutes)||15,diff=new Date(m.date).getTime()-Date.now(),rkey='gold-pronos-reminder-'+m.id;if(diff>0&&diff<=mins*60000&&!localStorage.getItem(rkey)){send('Rappel de match · '+m.home+' – '+m.away,'Le coup d’envoi est prévu dans moins de '+mins+' minutes.',m.id+'-reminder');localStorage.setItem(rkey,'1');}}
  if(p.lineups&&m.lineups?.length&&!m.lineupNotified){send('Compositions officielles · '+m.home+' – '+m.away,'Les titulaires des deux équipes sont publiés. Ouvre la fiche du match.',m.id+'-lineups');m.lineupNotified=true;}
  const oldScore=previousScores.get(m.id),score=m.homeScore+'-'+m.awayScore,oldStatus=previousStatuses.get(m.id);
  const period= /half.?time|mi-temps|break/i.test(String(m.periodDetail||''))?'HALFTIME':'PLAYING';
  const oldPeriod=previousPeriods.get(m.id);
  if(oldScore&&oldScore!==score&&p.goals&&m.homeScore!==null&&m.awayScore!==null)send('But · '+m.home+' – '+m.away,'Nouveau score : '+score,m.id+'-but-'+score);
  if(oldStatus==='SCHEDULED'&&m.live&&p.kickoff)send('Coup d’envoi · '+m.home+' – '+m.away,'Le match vient de commencer.',m.id+'-debut');
  if(oldPeriod==='PLAYING'&&period==='HALFTIME'&&(p.halftime||p.halftime_fulltime))send('Mi-temps · '+m.home+' – '+m.away,'Score à la pause : '+score,m.id+'-halftime');
  if(oldStatus==='LIVE'&&m.finished&&(p.fulltime??p.halftime_fulltime))send('Fin du match · '+m.home+' – '+m.away,'Résultat final : '+score,m.id+'-fulltime');
  previousScores.set(m.id,score);previousStatuses.set(m.id,m.status);previousPeriods.set(m.id,period);
 }
}
async function pollLiveEventAlerts(){
 const db=window.GoldSupabase,user=await currentUser();if(!db||!user||!('Notification'in window)||Notification.permission!=='granted')return;
 const {data:p}=await db.from('notification_preferences').select('*').eq('user_id',user.id).maybeSingle();
 if(!p?.enabled||(!p.red_cards&&!p.penalties&&!p.substitutions))return;
 let favIds=[];if(p.favorite_teams_only){const fav=await db.from('favorite_teams').select('team_id').eq('user_id',user.id);favIds=(fav.data||[]).map(x=>String(x.team_id));if(!favIds.length)return}
 const reg=await navigator.serviceWorker?.getRegistration();const send=(title,body,tag)=>{const options={body,icon:'./icon.svg',tag:'gold-pronos-'+tag};if(reg?.showNotification)reg.showNotification(title,options);else new Notification(title,options)};
 let seen=[];try{seen=JSON.parse(localStorage.getItem('gold-pronos-seen-events-v1')||'[]')}catch(e){}const seenSet=new Set(seen);const baseline=localStorage.getItem('gold-pronos-event-baseline-v1')==='1';let changed=false;
 for(const m of matches.filter(x=>x.live).slice(0,10)){
  if(p.favorite_teams_only&&!favIds.includes(String(m.homeId))&&!favIds.includes(String(m.awayId))&&!favIds.includes(m.home)&&!favIds.includes(m.away))continue;
  try{const d=await get(API+m.code+'/summary?event='+encodeURIComponent(m.espnEventId||m.id)+'&region=fr&lang=fr',9000);const plays=d.commentary?.items||d.plays||[];for(const x of plays){const desc=String(xtext(x)+' '+(x.type?.text||x.type?.name||'')).toLowerCase();const key=m.id+':'+String(x.id||x.sequenceNumber||x.sequence||desc+'-'+(x.clock?.displayValue||x.time||''));if(seenSet.has(key))continue;seenSet.add(key);changed=true;if(!baseline)continue;
   if(p.red_cards&&/(red card|carton rouge|second yellow.*card|second jaune)/i.test(desc))send('Carton rouge · '+m.home+' – '+m.away,String(xtext(x)),key);
   else if(p.penalties&&/(penalt|penalty|tir au but|coup de pied de réparation)/i.test(desc))send('Penalty · '+m.home+' – '+m.away,String(xtext(x)),key);
   else if(p.substitutions&&/(substitution|substituted|remplacement|remplace par|enters the match)/i.test(desc))send('Remplacement · '+m.home+' – '+m.away,String(xtext(x)),key);
  }}catch(e){}
 }
 if(changed){localStorage.setItem('gold-pronos-seen-events-v1',JSON.stringify([...seenSet].slice(-500)));if(!baseline)localStorage.setItem('gold-pronos-event-baseline-v1','1')}
}
async function loadCommunity(){
 const root=$('community-app');if(!root)return;
 const db=window.GoldSupabase;
 if(!db){root.innerHTML='<div class="notice">Le service de compte se charge. Actualise la page dans quelques secondes.</div>';return}
 root.innerHTML='<div class="loading">Chargement des discussions…</div>';
 try{
  const [{data:posts,error},{data:{user}}]=await Promise.all([db.from('community_posts').select('id,title,body,created_at').eq('status','published').order('created_at',{ascending:false}).limit(40),db.auth.getUser()]);
  if(error)throw error;
  const ids=(posts||[]).map(p=>p.id);let comments=[];
  if(ids.length){const r=await db.from('community_comments').select('id,post_id,body,created_at').eq('status','published').in('post_id',ids).order('created_at',{ascending:true});if(r.error)throw r.error;comments=r.data||[]}
  const feed=(posts||[]).map(p=>'<article class="community-post"><h3>'+safe(p.title)+'</h3><p>'+safe(p.body)+'</p><small>Publié le '+safe(appDate(p.created_at,{dateStyle:'medium',timeStyle:'short'}))+'</small><button type="button" class="report-content" data-report-post="'+p.id+'">Signaler cette discussion</button><div class="community-comments">'+comments.filter(x=>x.post_id===p.id).map(x=>'<p>'+safe(x.body)+' <button type="button" class="report-content" data-report-comment="'+x.id+'">Signaler</button></p>').join('')+'</div><form class="community-comment-form" data-post="'+p.id+'"><input name="body" maxlength="1000" placeholder="Écrire un commentaire…" required '+(user?'':'disabled')+'><button type="submit" '+(user?'':'disabled')+'>Répondre</button></form></article>').join('');
  root.innerHTML='<div class="community-compose"><h3>Nouvelle discussion</h3>'+(user?'<form id="community-post-form"><input id="community-title" maxlength="120" placeholder="Titre de ta discussion" required><textarea id="community-body" maxlength="3000" rows="4" placeholder="Écris ton message…" required></textarea><button type="submit">Publier</button></form>':'<p>Connecte-toi avec ton compte GOLD PRONOS pour publier ou commenter. Les discussions restent consultables librement.</p><button type="button" id="community-login">Mon compte</button>')+'</div><div class="community-feed">'+(feed||'<div class="notice">Aucune discussion pour le moment. Tu peux ouvrir le premier débat.</div>')+'</div><p class="community-refresh"><button type="button" id="community-refresh">Actualiser les discussions</button></p>';
  const login=$('community-login');if(login)login.onclick=()=>$('account-open').click();
  root.querySelectorAll('[data-report-post]').forEach(b=>b.onclick=async()=>{const {data:{user:u}}=await db.auth.getUser();if(!u){toast('Connecte-toi pour signaler un contenu.');return}const {error}=await db.from('community_reports').insert({reporter_id:u.id,post_id:Number(b.dataset.reportPost),reason:'Contenu signalé par un membre pour vérification.'});toast(error?'Signalement impossible.':'Signalement transmis à l’équipe de modération.')});
  root.querySelectorAll('[data-report-comment]').forEach(b=>b.onclick=async()=>{const {data:{user:u}}=await db.auth.getUser();if(!u){toast('Connecte-toi pour signaler un contenu.');return}const {error}=await db.from('community_reports').insert({reporter_id:u.id,comment_id:Number(b.dataset.reportComment),reason:'Commentaire signalé par un membre pour vérification.'});toast(error?'Signalement impossible.':'Signalement transmis à l’équipe de modération.')});
  const pf=$('community-post-form');if(pf)pf.onsubmit=async e=>{e.preventDefault();const title=$('community-title').value.trim(),body=$('community-body').value.trim();if(!title||!body)return;const {data:{user:u}}=await db.auth.getUser();if(!u){alert('Connecte-toi avant de publier.');return}const {error}=await db.from('community_posts').insert({user_id:u.id,title,body});if(error){alert('Publication impossible : '+error.message);return}await loadCommunity()};
  root.querySelectorAll('.community-comment-form').forEach(form=>form.onsubmit=async e=>{e.preventDefault();const body=form.elements.body.value.trim();if(!body)return;const {data:{user:u}}=await db.auth.getUser();if(!u){alert('Connecte-toi avant de commenter.');return}const {error}=await db.from('community_comments').insert({post_id:Number(form.dataset.post),user_id:u.id,body});if(error){alert('Commentaire impossible : '+error.message);return}await loadCommunity()});
  $('community-refresh').onclick=loadCommunity;
 }catch(e){root.innerHTML='<div class="notice">Impossible de charger les discussions. Vérifie ta connexion et réessaie. ('+safe(e.message||'erreur')+')</div>'}
}
let newsFilter='all',cachedNewsItems=[],newsFeedMeta=null;
const NEWS_ENDPOINTS=[
 'https://site.api.espn.com/apis/site/v2/sports/soccer/news?limit=40&region=fr&lang=fr'
];
function newsKind(x){
 const title=String(x.headline||x.title||x.story?.headline||'');
 const desc=String(x.description||x.summary||x.story?.summary||'');
 const all=title+' '+desc;
 if(x.verifiedOfficial===true)return 'official';
 if(/transfer|transfers|loan|signing|signed|mercato|transfert|prêt|recrut|deal|contract|negotiat|negociation|négociation|rumou?r|rumeur|piste|intérêt|approche|interest|interested|target|eyeing|monitoring|linked with|move to|signé|signe|signature|officialisé|officialise|officiel|annonce|rejoint|arrivée|arrive|accord conclu|prolongation/i.test(all))return 'rumour';
 if(/injur|fitness|suspension|return to training|ruled out|blessé|blessure|suspendu|indisponible|forfait|retour à l'entraînement/i.test(all))return 'squad';
 if(/national team|international|world cup|afcon|africa cup|nations league|fifa|uefa|caf|afc|conmebol|coupe du monde|can 20|sélection nationale|mondial/i.test(all))return 'international';
 return 'general';
}
function renderNews(){
 const box=$('news-list');if(!box)return;
 const filtered=cachedNewsItems.filter(x=>{
  const k=newsKind(x);
  if(newsFilter==='mercato')return k==='rumour'||k==='official';
  if(newsFilter==='international')return k==='international';
  if(newsFilter==='squad')return k==='squad';
  if(newsFilter==='general')return k==='general';
  return true;
 });
 if(!filtered.length){box.innerHTML='<div class="notice">Aucun article reçu dans cette catégorie lors de la dernière collecte. Réessaie après actualisation.</div>';return}
 box.innerHTML=filtered.slice(0,80).map(x=>{
  const title=x.title||x.headline||x.story?.headline||'Actualité football';
  const desc=x.description||x.summary||x.story?.summary||'';
  const rawLink=x.link||x.links?.web?.href||x.links?.api?.news?.href||'';
  let link='';try{const u=new URL(rawLink);if(u.protocol==='https:'||u.protocol==='http:')link=u.href}catch(_){}
  const date=x.date||x.published||x.lastModified||'';
  const kind=newsKind(x);
  const tag=kind==='official'?'SOURCE OFFICIELLE · CONFIRMÉ':kind==='rumour'?'MERCATO · INFORMATION À VÉRIFIER':kind==='squad'?'BLESSURES & EFFECTIFS':kind==='international'?'FOOTBALL INTERNATIONAL':'ACTUALITÉ MONDIALE';
  const stamp=date&&Number.isFinite(Date.parse(date))?appDate(date,{dateStyle:'medium',timeStyle:'short'}):'Date non communiquée';
  const source=x.source||x.domain||'Source non précisée';
  return '<article class="news-card"><span class="eyebrow">'+tag+'</span><h3>'+safe(title)+'</h3><span class="news-summary-label">CONTENU DISPONIBLE EN FRANÇAIS</span><p>'+safe(desc||'Résumé détaillé non fourni par la source.')+'</p><small>Source : '+safe(source)+' · '+safe(stamp)+'</small>'+(link?'<p><a href="'+safe(link)+'" target="_blank" rel="noopener noreferrer">Consulter la publication originale (facultatif) ↗</a></p>':'')+'</article>';
 }).join('');
 const status=$('news-status');
 if(status){
  const updated=newsFeedMeta?.updatedAt?appDate(newsFeedMeta.updatedAt,{dateStyle:'medium',timeStyle:'short'}):'date inconnue';
  const healthy=newsFeedMeta?.feeds?.filter(x=>x.ok).length;
  status.textContent='Collecte : '+(healthy??'—')+' sources actives · '+filtered.length+' article(s) affiché(s) · mise à jour : '+updated;
 }
}
async function loadNews(){
 const box=$('news-list');if(!box)return;
 box.innerHTML='<div class="loading">Chargement des actualités en français…</div>';
 try{
  const data=await get('./news.json?v=fr-only-1',20000);
  if(!data||data.language!=='fr'||!Array.isArray(data.articles))throw Error('Le flux français n’est pas disponible.');
  newsFeedMeta=data;
  cachedNewsItems=data.articles.filter(x=>x.language==='fr'&&x.title&&x.description);
  if(!cachedNewsItems.length)throw Error('Aucun article entièrement traduit en français n’est disponible pour le moment.');
  renderNews();
 }catch(error){
  console.warn('Actualités françaises indisponibles',error);
  cachedNewsItems=[];
  box.innerHTML='<div class="notice">Les actualités en français sont en cours de préparation ou de traduction. Aucun article en anglais ne sera affiché. Réessaie après actualisation.</div>';
  const status=$('news-status');if(status)status.textContent='Flux français indisponible · aucun contenu anglais affiché.';
 }
}
function normaliseLeaderGroups(data){
 const groups=[];
 const add=value=>{
  if(Array.isArray(value)){groups.push(...value);return}
  if(value&&typeof value==='object'){
   for(const [key,item] of Object.entries(value)){
    if(item&&typeof item==='object')groups.push({...item,name:item.name||item.displayName||key});
   }
  }
 };
 if(Array.isArray(data))add(data);
 add(data?.leaders);
 add(data?.categories);
 add(data?.statistics?.leaders);
 for(const sport of data?.sports||[])for(const league of sport?.leagues||[]){
  add(league?.leaders);
  add(league?.categories);
 }
 const seen=new Set();
 return groups.map((group,index)=>{
  const leaders=Array.isArray(group?.leaders)?group.leaders:Array.isArray(group?.athletes)?group.athletes:Array.isArray(group?.items)?group.items:[];
  const name=String(group?.displayName||group?.name||group?.abbreviation||('Statistique '+(index+1)));
  const key=name.toLowerCase();
  if(!leaders.length||seen.has(key))return null;
  seen.add(key);
  return {...group,name,displayName:group?.displayName||name,leaders};
 }).filter(Boolean);
}
async function loadLeaders(){
 const box=$('leaders');if(!box)return;const code=$('leaders-league')?.value||'eng.1';
 box.innerHTML='<div class="loading">Chargement des buteurs et passeurs…</div>';
 try{
  const d=await get(API+code+'/leaders?limit=50&region=fr&lang=fr',12000);
  const groups=normaliseLeaderGroups(d);
  const html=groups.map(g=>'<section class="leader-group"><h3>'+safe(g.displayName||g.name||g.abbreviation||'Statistique')+'</h3><ol>'+g.leaders.slice(0,20).map(x=>'<li><b>'+safe(x.athlete?.displayName||x.athlete?.fullName||x.athlete?.shortName||'Joueur non renseigné')+'</b><span class="leader-team">'+crestMarkup(x.team?.displayName||x.athlete?.team?.displayName||'Club',crestUrl(x.team||x.athlete?.team),'leader-crest')+safe(x.team?.displayName||x.athlete?.team?.displayName||'')+'</span><strong>'+safe(x.displayValue??x.value??x.statistics?.[0]?.displayValue??'—')+'</strong></li>').join('')+'</ol></section>').join('');
  if(!html)throw Error('Aucun classement individuel fourni');
  box.innerHTML=html;
 }catch(e){box.innerHTML='<div class="notice">Les statistiques officielles des joueurs ne sont pas accessibles pour cette compétition à cet instant. Aucun buteur ni passeur ne sera inventé.</div>'}
}
function clockSeconds(value){const s=String(value||'').trim();let m=s.match(/(\d+)\s*:\s*(\d{1,2})/);if(m)return Number(m[1])*60+Math.min(59,Number(m[2]));m=s.match(/(\d+)\s*\+\s*(\d+)/);if(m)return (Number(m[1])+Number(m[2]))*60;m=s.match(/(\d+)\s*['′’]/);if(m)return Number(m[1])*60;return 0}
function updateLiveEvent(m,event){const comp=event.competitions?.[0]||{},teams=comp.competitors||[],home=teams.find(x=>x.homeAway==='home')||teams[0],away=teams.find(x=>x.homeAway==='away')||teams[1],st=comp.status?.type||event.status?.type||{},state=st.state;
 const incomingHome=home?.score===undefined||home?.score===null?null:Number(home.score),incomingAway=away?.score===undefined||away?.score===null?null:Number(away.score);
 if(incomingHome!==null&&incomingAway!==null){
  const sameSport=m.scoreConflict?.sportScore?.[0]===incomingHome&&m.scoreConflict?.sportScore?.[1]===incomingAway;
  const sameEspn=m.scoreConflict?.espn?.[0]===incomingHome&&m.scoreConflict?.espn?.[1]===incomingAway;
  if(m.scoreConflict&&sameSport){m.homeScore=incomingHome;m.awayScore=incomingAway;delete m.scoreConflict;}
  else if(!m.scoreConflict){m.homeScore=incomingHome;m.awayScore=incomingAway;}
  else if(!sameEspn)m.scoreConflict={espn:[incomingHome,incomingAway],sportScore:m.scoreConflict.sportScore,updatedAt:Date.now()};
 }
 m.live=state==='in';m.finished=!!st.completed||state==='post';m.status=m.live?'LIVE':m.finished?'FINISHED':'SCHEDULED';m.periodDetail=st.detail||st.shortDetail||'';m.periodNumber=Number(st.period||0);
 const raw=st.displayClock||comp.status?.displayClock||st.shortDetail||'';if(raw&&/\d/.test(String(raw))){m.clockBaseSeconds=clockSeconds(raw);if(m.periodNumber===2&&m.clockBaseSeconds<2700)m.clockBaseSeconds+=2700;if(m.periodNumber===3&&m.clockBaseSeconds<5400)m.clockBaseSeconds+=5400;if(m.periodNumber===4&&m.clockBaseSeconds<6300)m.clockBaseSeconds+=6300;m.clockUpdatedAt=Date.now();}else if(m.live&&(m.clockBaseSeconds===null||m.clockBaseSeconds===undefined)){m.clockUpdatedAt=Date.now();}
 const added=String(st.shortDetail||st.detail||'').match(/(\d{1,3})\s*['′]?\s*\+\s*(\d{1,2})/);m.clockLabel=added?added[1]+'+'+added[2]:'';if(added&&Number(m.clockBaseSeconds||0)<(Number(added[1])+Number(added[2]))*60)m.clockBaseSeconds=(Number(added[1])+Number(added[2]))*60;m.clockRunning=m.live&&!/half.?time|mi-temps|break|suspended/i.test(m.periodDetail);m.date=event.date||m.date;m.raw=event;
}
async function pollLiveScores(force=false){if(!matches.length)return;const apiLiveCheck={changed:false,added:0,count:0};const now=Date.now(),groups=new Map();for(const m of matches){if(String(m.code||'').startsWith('api-football:')||String(m.code||'').startsWith('sportscore:'))continue;const kick=new Date(m.date).getTime();if(!m.code||m.finished||!Number.isFinite(kick)||kick>now+60*60000||kick<now-5*3600000)continue;const day=new Date(m.date).toISOString().slice(0,10).replace(/-/g,'');const key=m.code+'|'+day;if(!groups.has(key))groups.set(key,{code:m.code,day})}
 const requests=[...groups.values()];let cursor=0;const settled=[];const workers=Array.from({length:5},async()=>{while(true){const i=cursor++;if(i>=requests.length)break;const g=requests[i];try{settled[i]={status:'fulfilled',value:await get(API+g.code+'/scoreboard?dates='+g.day+'&limit=100&region=fr&lang=fr',11000)}}catch(error){settled[i]={status:'rejected',reason:error}}}});await Promise.all(workers);const results=settled;
 let changed=false;results.forEach((r,index)=>{if(r.status!=='fulfilled')return;const group=requests[index];for(const event of r.value.events||[]){const comp=event.competitions?.[0]||{},teams=comp.competitors||[],home=teams.find(x=>x.homeAway==='home')||teams[0],away=teams.find(x=>x.homeAway==='away')||teams[1];const m=matches.find(x=>x.id===String(event.id))||matches.find(x=>x.code===group.code&&providerNorm(x.home)===providerNorm(home?.team?.displayName||home?.team?.name)&&providerNorm(x.away)===providerNorm(away?.team?.displayName||away?.team?.name)&&Math.abs(new Date(x.date).getTime()-new Date(event.date).getTime())<5*3600000);if(!m)continue;if(m.id!==String(event.id))m.espnEventId=String(event.id);const before=[m.status,m.homeScore,m.awayScore,m.periodDetail].join('|');updateLiveEvent(m,event);const after=[m.status,m.homeScore,m.awayScore,m.periodDetail].join('|');if(before!==after)changed=true}});
 const sportScore=await loadSportScoreLive(force).catch(error=>{console.warn('SportScore live indisponible',error?.message||error);return null});const crossCheck=mergeSportScoreLive(sportScore);if(crossCheck.changed)changed=true;if(changed){render();renderLive();renderPersonalizedHome();localMatchAlerts()}const active=matches.filter(m=>m.live).length;const el=$('live-indicator');if(el)el.textContent=active?active+' match'+(active>1?'s':'')+' en cours':'Suivi en direct activé';}
async function loadEspnFixtures(todayOnly=false){
 await worldDirectoryReady;
 const today=new Date();today.setUTCHours(0,0,0,0);
 const pastFrom=new Date(today);pastFrom.setUTCDate(pastFrom.getUTCDate()-35);
 const futureTo=new Date(today);futureTo.setUTCDate(futureTo.getUTCDate()+14);
 const dates=[];
 if(todayOnly)dates.push(today.toISOString().slice(0,10).replace(/-/g,''));
 else for(let d=new Date(pastFrom);d<=futureTo;d.setUTCDate(d.getUTCDate()+1))dates.push(d.toISOString().slice(0,10).replace(/-/g,''));
 // ESPN a régressé sur les requêtes de plage avec tiret : une requête par jour est nécessaire.
 const fallbackLeagues=leagues;
 const tasks=fallbackLeagues.flatMap(([code,label])=>dates.map(date=>({code,label,date})));
 const found=[];let cursor=0,failed=0;
 const workers=Array.from({length:12},async()=>{while(true){
  const i=cursor++;if(i>=tasks.length)break;
  const {code,label,date}=tasks[i];
  try{const data=await get(API+code+'/scoreboard?dates='+date+'&limit=1000&region=fr&lang=fr',12000);
   for(const event of data.events||[]){const item=mapEvent(event,code,label);if(item.date&&item.home!=='Équipe inconnue'&&item.away!=='Équipe inconnue')found.push(item)}
  }catch(error){failed++;console.warn('Calendrier ESPN indisponible',code,date,error?.message||error)}
 }});
 await Promise.all(workers);
 if(failed)console.warn('Collecte ESPN partielle :',failed,'requêtes journalières en échec sur',tasks.length);
 return [...new Map(found.map(m=>[String(m.id),m])).values()].sort((x,y)=>new Date(x.date)-new Date(y.date));
}
async function loadPreloadedFixtures(){
 try{
  const d=await get('./matches.json',9000),now=Date.now(),rangeStart=Date.parse(d.range?.from),rangeEnd=Date.parse(d.range?.to),min=Number.isFinite(rangeStart)?rangeStart:now-35*86400000,max=Number.isFinite(rangeEnd)?rangeEnd:now+14*86400000;
  return (d.matches||[]).map(m=>{
   const c=m.competition?.code||'',isEspn=c.startsWith('ESPN-')||m.source==='ESPN',isSportScore=String(c).toLowerCase().startsWith('sportscore:'),isOpenLigaDB=String(c).toLowerCase().startsWith('openligadb:')||String(m.source||'').toLowerCase()==='openligadb',code=c.startsWith('ESPN-')?c.slice(5):(isEspn?'eng.1':isSportScore||isOpenLigaDB?c:'');
   const st=m.status||'SCHEDULED',live=st==='IN_PLAY'||st==='LIVE',finished=st==='FINISHED',national=isNationalCompetition(code);
   return {id:String(m.id).replace(/^espn-/,''),code,source:m.source||(isEspn?'ESPN':''),providers:Array.isArray(m.providers)&&m.providers.length?m.providers:(m.source?[m.source]:(isEspn?['ESPN']:[])),league:m.competition?.name||'Compétition',competition:m.competition?.name||'',home:m.homeTeam?.name||'Équipe domicile',away:m.awayTeam?.name||'Équipe extérieure',homeLogo:national?(teamFlagUrl(m.homeTeam)||m.homeTeam?.logo||m.homeTeam?.crest||''):(m.homeTeam?.logo||m.homeTeam?.crest||''),awayLogo:national?(teamFlagUrl(m.awayTeam)||m.awayTeam?.logo||m.awayTeam?.crest||''):(m.awayTeam?.logo||m.awayTeam?.crest||''),homeNational:national,awayNational:national,homeId:m.homeTeam?.id||null,awayId:m.awayTeam?.id||null,homeScore:(live||finished)?(m.score?.fullTime?.home??null):null,awayScore:(live||finished)?(m.score?.fullTime?.away??null):null,date:m.utcDate,status:live?'LIVE':finished?'FINISHED':'SCHEDULED',live,finished,periodDetail:'',periodNumber:0,clockBaseSeconds:null,clockUpdatedAt:Date.now(),clockRunning:false,venue:'',raw:m};
  }).filter(m=>{const t=Date.parse(m.date);return Number.isFinite(t)&&t>=min&&t<=max&&String(m.raw?.homeTeam?.name||'').trim()&&String(m.raw?.awayTeam?.name||'').trim()}).sort((a,b)=>new Date(a.date)-new Date(b.date));
 }catch(error){console.warn('Calendrier préchargé indisponible',error?.message||error);return []}
}
let historyArchiveLoaded=false,historyArchivePromise=null;
async function loadHistoricalArchive(){
 if(historyArchiveLoaded)return {loaded:true,added:0};
 if(historyArchivePromise)return historyArchivePromise;
 historyArchivePromise=(async()=>{
  try{
   const archive=await get('./history.json',15000),rows=Array.isArray(archive?.matches)?archive.matches:[];
   const now=Date.now(),known=new Set(matches.map(m=>String(m.id))),added=[];
   for(const raw of rows){
    const c=String(raw?.competition?.code||''),isEspn=c.startsWith('ESPN-')||String(raw?.source||'').toLowerCase()==='espn';
    const isSportScore=c.toLowerCase().startsWith('sportscore:')||String(raw?.source||'').toLowerCase()==='sportscore',isOpenLigaDB=c.toLowerCase().startsWith('openligadb:')||String(raw?.source||'').toLowerCase()==='openligadb';
    const code=c.startsWith('ESPN-')?c.slice(5):(isEspn?'eng.1':isSportScore||isOpenLigaDB?c:'');
    const status=String(raw?.status||'').toUpperCase(),finished=status==='FINISHED',national=isNationalCompetition(code);
    const item={
     id:String(raw?.id||'').replace(/^espn-/,''),
     code,source:raw?.source||(isEspn?'ESPN':isSportScore?'SportScore':''),
     providers:Array.isArray(raw?.providers)&&raw.providers.length?raw.providers:[raw?.source||(isEspn?'ESPN':isSportScore?'SportScore':'')],
     league:raw?.competition?.name||'Compétition',competition:raw?.competition?.name||'',
     home:raw?.homeTeam?.name||'',away:raw?.awayTeam?.name||'',
     homeLogo:raw?.homeTeam?.logo||'',awayLogo:raw?.awayTeam?.logo||'',
     homeNational:national,awayNational:national,
     homeId:raw?.homeTeam?.id||null,awayId:raw?.awayTeam?.id||null,
     homeScore:raw?.score?.fullTime?.home??null,awayScore:raw?.score?.fullTime?.away??null,
     date:raw?.utcDate,status:finished?'FINISHED':status,live:false,finished,
     periodDetail:'',periodNumber:0,clockBaseSeconds:null,clockUpdatedAt:now,clockRunning:false,
     venue:'',raw,historyOnly:true,scoreConflict:false
    };
    if(!item.id||known.has(item.id)||!trustedFinishedResult(item,now))continue;
    known.add(item.id);added.push(item);
   }
   if(added.length){matches.push(...added);matches.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));}
   historyArchiveLoaded=true;
   console.info('[GOLD PRONOS] Archive historique chargé : '+added.length+' résultats vérifiés.');
   return {loaded:true,added:added.length,teams:Number(archive?.sources?.teamsWithHistory||0)};
  }catch(error){
   console.warn('[GOLD PRONOS] Archive historique indisponible :',error?.message||error);
   return {loaded:false,added:0,error:String(error?.message||error)};
  }finally{if(!historyArchiveLoaded)historyArchivePromise=null;}
 })();
 return historyArchivePromise;
}
async function refresh(){
 if(busy)return;busy=true;
 if(!matches.length)$('home-matches').innerHTML='<div class="loading">Chargement immédiat du calendrier…</div>';
 try{
  const preloaded=await loadPreloadedFixtures();
  let archiveResult={loaded:false,added:0};
  if(preloaded.length){
   matches=preloaded;render();renderLive();renderPicks();renderVIP();renderPersonalizedHome();
   $('updated').textContent='Calendrier chargé · '+matches.length+' rencontres vérifiées · actualisation des sources…';
   archiveResult=await loadHistoricalArchive();
   if(archiveResult.loaded){
    renderPicks();renderVIP();renderPersonalizedHome();
    $('updated').textContent='Archive historique : '+archiveResult.added+' résultat(s) vérifié(s) ajouté(s) · actualisation des sources…';
   }
  }
  const [freshResult,apiResult]=await Promise.all([
   loadEspnFixtures(true).catch(error=>{console.warn('Calendrier ESPN indisponible',error?.message||error);return []}),
   (API_FOOTBALL_TEMPORARILY_DISABLED?Promise.resolve([]):loadApiFootballFixtures().catch(error=>{console.warn('API-Football indisponible',error?.message||error);return []}))
  ]);
  const fresh=freshResult,apiRows=apiResult;
  if(fresh.length){
   const byId=new Map(matches.map(m=>[String(m.id),m]));
   for(const item of fresh){const existing=byId.get(String(item.id));byId.set(String(item.id),existing?{...existing,...item,providers:[...new Set([...(existing.providers||['ESPN']),...(item.providers||['ESPN'])])]}:item)}
   matches=[...byId.values()].sort((a,b)=>new Date(a.date)-new Date(b.date));
  }
  const extras=mergeApiFootballFixtures(apiRows);matches=[...matches,...extras];
  if(!matches.length)throw Error('Aucun calendrier récent vérifié disponible');
  if(!preloaded.length)archiveResult=await loadHistoricalArchive();
  const nationalHistory=await loadEspnTeamHistory().catch(error=>{console.warn('Historique des équipes indisponible',error?.message||error);return {teams:0,added:0,apiUnconfirmed:null,apiFailed:1}});
  const apiLiveCheck={changed:false,added:0,count:0};
  const sportScore=await loadSportScoreLive().catch(error=>{console.warn('SportScore indisponible, scores ESPN conservés',error?.message||error);return null});
  const sportScoreCheck=mergeSportScoreLive(sportScore);
  render();renderLive();renderPicks();renderVIP();renderPersonalizedHome();localMatchAlerts();
  const providers=['ESPN'];if(sportScoreCheck.confirmed||matches.some(m=>(m.providers||[]).some(p=>String(p).toLowerCase()==='sportscore')))providers.push('SportScore');
  const historyStatus=nationalHistory.apiUnconfirmed===null?'Vérification des historiques indisponible':nationalHistory.apiUnconfirmed>0?'Historique incomplet pour '+nationalHistory.apiUnconfirmed+' équipe(s) · pronostics concernés ignorés':'Historiques suffisants';
  const providerStatus=apiFootballUnavailableReason?'ESPN · API-Football indisponible · mode de secours actif':providers.join(' + ');
  const calendarCount=matches.filter(m=>!m.historyOnly).length;
  const archiveStatus=archiveResult.loaded?'archive historique : '+archiveResult.added+' résultat(s) vérifié(s) ajouté(s)':'archive historique indisponible';
  $('updated').textContent='Données actualisées · '+calendarCount+' rencontres · '+archiveStatus+' · '+providerStatus+' · '+historyStatus+' · '+appDate(new Date(),{dateStyle:'medium',timeStyle:'short'});
 }catch(e){
  console.warn('Actualisation du calendrier incomplète',e?.message||e);
  if(matches.length){render();renderLive();renderPicks();$('updated').textContent='Calendrier préchargé · '+matches.length+' rencontres · sources complémentaires indisponibles'}
  else{matches=[];render();renderLive();renderPicks();$('updated').textContent='Sources temporairement indisponibles';$('home-matches').innerHTML='<div class="notice">Aucun calendrier récent vérifié n’est disponible pour le moment. Réessaie dans quelques instants.</div>'}
 }finally{busy=false}
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+b.dataset.page));if(b.dataset.page==='competitions')loadStandings();if(b.dataset.page==='teams')loadTeams();if(b.dataset.page==='pronos')renderPicks();if(b.dataset.page==='news')loadNews();if(b.dataset.page==='leaders')loadLeaders();if(b.dataset.page==='community')loadCommunity();if(b.dataset.page==='settings')loadSettings();if(b.dataset.page==='vip'){renderVIP();}});
document.querySelectorAll('[data-news-filter]').forEach(b=>b.addEventListener('click',()=>{newsFilter=b.dataset.newsFilter;document.querySelectorAll('[data-news-filter]').forEach(x=>x.classList.toggle('active',x===b));renderNews()}));$('news-refresh')?.addEventListener('click',loadNews); $('search').oninput=render;$('refresh-live')?.addEventListener('click',refresh);$('manual-refresh')?.addEventListener('click',async()=>{const b=$('manual-refresh');if(b.dataset.busy==='1')return;b.dataset.busy='1';b.disabled=true;b.textContent='Actualisation…';let updateFound=false;navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(updateFound)location.reload()},{once:true});try{const reg=await navigator.serviceWorker?.getRegistration();if(reg){reg.addEventListener('updatefound',()=>{updateFound=true;const worker=reg.installing;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='activated'&&navigator.serviceWorker.controller)location.reload()})},{once:true});await reg.update().catch(()=>{});}await refresh();await pollLiveScores(true);await pollOfficialLineups();await refreshOpenMatchDetail();if(!updateFound){b.textContent='✓ Actualisé';setTimeout(()=>{b.textContent='↻ Actualiser';b.disabled=false;delete b.dataset.busy},1800)}}catch(e){console.warn('Actualisation manuelle incomplète',e);b.textContent='Réessayer';b.disabled=false;delete b.dataset.busy}});$('vip-open-pronos')?.addEventListener('click',()=>document.querySelector('[data-page="pronos"]')?.click());$('save-notifications')?.addEventListener('click',saveNotificationPrefs);$('enable-background-push')?.addEventListener('click',enableBackgroundPush);$('settings-save')?.addEventListener('click',saveSettings);$('settings-edit-favorites')?.addEventListener('click',()=>$('account-open').click());$('settings-edit-alerts')?.addEventListener('click',()=>$('account-open').click());$('settings-reset-onboarding')?.addEventListener('click',()=>{localStorage.removeItem(PREF_KEY);showOnboarding(true)});$('date-filter').onchange=render;$('refresh').onclick=refresh;$('close-modal').onclick=()=>{if(window.goldPronosDetailTimer)clearInterval(window.goldPronosDetailTimer);if(window.goldPronosTrackingTimer)clearInterval(window.goldPronosTrackingTimer);$('match-modal').hidden=true};$('match-modal').onclick=e=>{if(e.target===$('match-modal')){if(window.goldPronosDetailTimer)clearInterval(window.goldPronosDetailTimer);if(window.goldPronosTrackingTimer)clearInterval(window.goldPronosTrackingTimer);$('match-modal').hidden=true}};
const teamCatalogLeagues=leagues.filter(([c])=>!['uefa.champions','uefa.europa','uefa.europa.conf','afc.champions','fifa.world','fifa.worldq.uefa','fifa.worldq.conmebol','fifa.worldq.concacaf','fifa.worldq.afc','fifa.worldq.caf','fifa.worldq.ofc','fifa.friendly','fifa.friendly.w','caf.nations','fifa.wwc','uefa.euro','uefa.nations','conmebol.copa','concacaf.gold','afc.asian','fifa.wwc','uefa.u21','fifa.world.u20','fifa.world.u17','fifa.wworld.u17','conmebol.america.femenina'].includes(c));
const nationalTeamCatalog=leagues.filter(([c])=>['fifa.world','fifa.worldq.uefa','fifa.worldq.conmebol','fifa.worldq.concacaf','fifa.worldq.afc','fifa.worldq.caf','fifa.worldq.ofc','fifa.friendly','fifa.friendly.w','caf.nations','uefa.euro','uefa.nations','conmebol.copa','concacaf.gold','afc.asian','fifa.wwc','uefa.u21','fifa.world.u20','fifa.world.u17','fifa.wworld.u17','conmebol.america.femenina'].includes(c));
$('teams-competition').innerHTML=teamCatalogLeagues.map(([c,n])=>'<option value="'+c+'">'+safe(n)+'</option>').join('')+nationalTeamCatalog.map(([c,n])=>'<option value="'+c+'">Sélections nationales · '+safe(n)+'</option>').join('');$('load-teams').onclick=loadTeams;$('teams-competition').onchange=loadTeams;$('competition-search')?.addEventListener('input',renderWorldCompetitionCatalog);worldDirectoryReady=loadApiFootballLeagues().catch(error=>{console.warn('Catalogue mondial indisponible',error?.message||error);const box=$('world-competition-list');if(box)box.innerHTML='<div class="notice">Catalogue mondial temporairement indisponible. Les calendriers ESPN et les matchs déjà reçus restent consultables.</div>'});$('competition-list').innerHTML=standingsLeagues.map(([c,n])=>'<div class="competition-item"><button class="competition" data-code="'+c+'">'+safe(n)+'</button><button class="favorite-competition" type="button" data-fav-comp="'+c+'" data-name="'+safe(n)+'">☆</button></div>').join('');populateStandingsCompetitionOptions();$('standings-search')?.addEventListener('input',()=>{const q=normalizeStandingText($('standings-search').value),select=$('standings-league'),current=select.value,filtered=allStandingsOptions().filter(x=>normalizeStandingText(x.search).includes(q));select.innerHTML=filtered.map(x=>'<option value="'+safe(x.value)+'">'+safe(x.label)+'</option>').join('');if(filtered.some(x=>x.value===current))select.value=current;else if(filtered.length)select.value=filtered[0].value;});$('standings-league').onchange=loadStandings;$('standings-team-search')?.addEventListener('input',()=>{if(lastStandingsGroups.length)renderStandingsGroups(lastStandingsGroups,lastStandingsTitle,lastStandingsSource,lastStandingsAt)});if($('leaders-league'))$('leaders-league').innerHTML=leagues.filter(([code])=>!['caf.nations','uefa.wchampions'].includes(code)).map(([code,name])=>'<option value="'+code+'">'+safe(name)+'</option>').join('');$('competition-list').querySelectorAll('.competition').forEach(b=>b.onclick=()=>{$('standings-league').value=b.dataset.code;loadStandings()});$('competition-list').querySelectorAll('[data-fav-comp]').forEach(b=>b.onclick=()=>toggleFavorite('favorite_competitions','competition_id',b.dataset.favComp,b.dataset.name));$('load-standings').onclick=loadStandings;if($('leaders-league'))$('leaders-league').onchange=loadLeaders;
let promptEvent=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('install').hidden=false});$('install').onclick=async()=>{if(promptEvent){promptEvent.prompt();await promptEvent.userChoice;promptEvent=null}else alert('Menu Chrome ⋮ puis Installer l’application.');};
initOnboarding();$('account-open')?.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-account'));window.scrollTo({top:0,behavior:'smooth'});});if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));refresh().then(()=>pollLiveScores());scheduleRefresh();setInterval(pollLiveScores,15000);setInterval(pollOfficialLineups,45000);setTimeout(pollOfficialLineups,12000);setInterval(()=>{if(matches.some(m=>m.live)){render();renderLive();const box=$('match-detail'),modal=$('match-modal'),m=matches.find(x=>String(x.id)===String(box?.dataset.matchId));if(modal&&!modal.hidden&&m?.live){const head=box.querySelector('.md-head');if(head)head.outerHTML=detailHeader(m)}}},1000);setInterval(localMatchAlerts,60000);setInterval(pollLiveEventAlerts,60000);setTimeout(pollLiveEventAlerts,15000);function initAccountSync(){if(!window.GoldSupabase)return;window.GoldSupabase.auth.onAuthStateChange(()=>setTimeout(loadAccountFeatures,0));window.GoldSupabase.auth.getSession().then(({data})=>{if(data.session)loadAccountFeatures()})}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initAccountSync,{once:true});else initAccountSync();
})();