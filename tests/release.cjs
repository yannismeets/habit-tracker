'use strict';
// Stable-release regression: use Git history in a checkout, or BASELINE_APP for a source export.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const stable=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),previous=process.env.BASELINE_APP?fs.readFileSync(process.env.BASELINE_APP,'utf8'):require('node:child_process').execFileSync('git',['show','f8db505a247d20eb093fa5c96cd6e6bf89355721:app.js'],{encoding:'utf8'}),alpha=fs.readFileSync(path.join(__dirname,'../beta/v012-alpha1/app.js'),'utf8');
const storage=new Map(),key='habit-tracker-v0.1';
class CalendarDate extends Date {constructor(...a){super(...(a.length?a:[2026,11,20,12,0,0]))}static now(){return +new Date(2026,11,20,12,0,0)}}
function context(src,map=storage){const c={console,Date:CalendarDate,localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},document:{addEventListener:()=>{}},crypto:require('node:crypto').webcrypto,Intl};vm.createContext(c);vm.runInContext(src.slice(0,src.indexOf("document.addEventListener('submit'")),c);return c}
function run(c,s){return vm.runInContext(s,c)}
const old=context(previous);
const fixture=run(old,`state=fresh();state.created=shift(today(),-729);state.failsafeResetFrom=state.created;
for(const [i,t] of ['boolean','count','quantity','duration','avoidance','limit'].entries()){
 const h=addHabitWithHistory({name:t,group:GROUPS[i%3],type:t,emoji:'',goal:['boolean','avoidance'].includes(t)?null:defaultGoal(t),days:i%2?ALL:[1,3,5],protect:i%2===0,start:state.created,backfill:['avoidance','limit'].includes(t)});
 h.id='habit'+i;
 for(const [j,d] of dates(state.created,today()).entries())if(due(h,d)){
 const good=(j+i)%11!==0;setHabitValue(h,d,t==='avoidance'?(good?0:1):t==='limit'?(good?0:goalAt(h,d).target+1):good?(hasGoal(h)?goalAt(h,d).target:1):0);
 }
}
for(const mode of ['days','times']){
 const h=addHabitWithHistory({name:mode,group:'General',type:'boolean',emoji:'',goal:null,days:ALL,protect:true,start:state.created,backfill:false,weekly:3,weeklyMode:mode});h.id='weekly-'+mode;
 for(const [i,d] of dates(state.created,today()).entries())if(i%4!==0)setHabitValue(h,d,mode==='times'?2:1);
}
save();JSON.stringify(state)`);
storage.set(key+'-pre-v0.8','original migration backup');
let next=context(stable);
assert.equal(run(next,'onboardingPending'),false);assert.equal(run(next,'JSON.stringify(state)'),fixture);
const stats=`JSON.stringify({streaks:state.habits.map(streaks),perfect:perfectStreaks(),days:dates(state.created,today()).map(dayStats),stats:stats(),weekly:state.habits.filter(isWeekly).map(h=>weekSummary(h,progressDates('all'))),period:summarizePeriod(progressDates('all'))})`;
assert.equal(run(next,stats),run(old,stats));assert.equal(run(next,'save()'),true);assert.equal(storage.get(key),fixture);assert.equal(storage.get(key+'-pre-v0.8'),'original migration backup');
console.log('PASS Stable upgrade retains 730 days, all six habit types, both weekly modes, streaks and statistics byte-for-byte');
const freshStore=new Map(),fresh=context(stable,freshStore);assert.equal(run(fresh,'onboardingPending'),true);assert.equal(run(fresh,'state.habits.length'),0);
let alphaStore=new Map([[key,fixture]]),trial=context(alpha,alphaStore);assert.equal(run(trial,'onboardingPending'),true);assert.equal(run(trial,"finishSetup('empty')"),true);assert.equal(alphaStore.get(key),fixture);
console.log('PASS New stable install onboards without sample data; v0.12 Alpha is isolated');
const legacy=JSON.parse(fixture);legacy.version=3;legacy.habits=legacy.habits.filter(h=>!h.id.startsWith('weekly-'));for(const checks of Object.values(legacy.checks))for(let i=checks.length-1;i>=0;i--)if(checks[i].startsWith('weekly-'))checks.splice(i,1);delete legacy.weeklyCounts;
const raw=JSON.stringify(legacy),legacyStore=new Map([[key,raw],[key+'-pre-v0.6','legacy migration']]);let migrated=context(stable,legacyStore);assert.equal(run(migrated,'state.version'),5);assert.equal(legacyStore.get(key+'-pre-v0.8'),raw);assert.equal(legacyStore.get(key+'-pre-v0.6'),'legacy migration');
console.log('PASS Legacy schema-3 migration retains protected original and prior v0.6 backup');
const broken=new Map([[key,'invalid-json']]);let bad=context(stable,broken);assert.equal(run(bad,'readBlocked'),true);assert.equal(run(bad,'save()'),false);assert.equal(broken.get(key),'invalid-json');
console.log('PASS Corrupt saved data never overwritten');
assert.equal(run(next,"shift('2026-03-29',1)"),'2026-03-30');assert.equal(run(next,"shift('2026-10-25',1)"),'2026-10-26');assert.equal(run(next,"shift('2026-12-31',1)"),'2027-01-01');assert.equal(run(next,"dates('2028-02-28','2028-03-01').join(',')"),'2028-02-28,2028-02-29,2028-03-01');
console.log('PASS Local calendar arithmetic in '+Intl.DateTimeFormat().resolvedOptions().timeZone);
