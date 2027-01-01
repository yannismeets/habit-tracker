'use strict';
// Stable-release regression: use Git history in a checkout, or BASELINE_APP for a source export.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const stable=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),previous=process.env.BASELINE_APP?fs.readFileSync(process.env.BASELINE_APP,'utf8'):require('node:child_process').execFileSync('git',['show','9072e309a9e79ffaaf5ef918c8c4c893711e2ecc:app.js'],{encoding:'utf8'}),alpha=fs.readFileSync(path.join(__dirname,'../beta/v013-alpha2/app.js'),'utf8');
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
storage.set(key+'-pre-v0.13','previous v0.13 migration backup');
storage.set(key+'-pre-v0.14','previous v0.14 migration backup');
let next=context(stable);
assert.equal(run(next,'onboardingPending'),false);const upgraded=JSON.stringify({...JSON.parse(fixture),version:8});assert.equal(run(next,'JSON.stringify(state)'),upgraded);assert.equal(storage.get(key+'-pre-v0.15'),fixture);
const stats=`JSON.stringify({streaks:state.habits.map(streaks),perfect:perfectStreaks(),days:dates(state.created,today()).map(dayStats),stats:stats(),weekly:state.habits.filter(isWeekly).map(h=>weekSummary(h,progressDates('all'))),period:summarizePeriod(progressDates('all'))})`;
assert.equal(run(next,stats),run(old,stats));assert.equal(run(next,'save()'),true);assert.equal(storage.get(key),upgraded);assert.equal(storage.get(key+'-pre-v0.8'),'original migration backup');
assert.equal(storage.get(key+'-pre-v0.13'),'previous v0.13 migration backup');
assert.equal(storage.get(key+'-pre-v0.14'),'previous v0.14 migration backup');
console.log('PASS Stable upgrade retains 730 days, all six previous habit types, both weekly modes, streaks and statistics; only schema version changes');
const freshStore=new Map(),fresh=context(stable,freshStore);assert.equal(run(fresh,'onboardingPending'),true);assert.equal(run(fresh,'state.habits.length'),0);
let alphaStore=new Map([[key,fixture]]),trial=context(alpha,alphaStore);assert.equal(run(trial,'onboardingPending'),true);assert.equal(run(trial,"finishSetup('empty')"),true);assert.equal(alphaStore.get(key),fixture);
console.log('PASS New stable install onboards without sample data; v0.13 Alpha 2 is isolated');
const legacy=JSON.parse(fixture);legacy.version=3;legacy.habits=legacy.habits.filter(h=>!h.id.startsWith('weekly-'));for(const checks of Object.values(legacy.checks))for(let i=checks.length-1;i>=0;i--)if(checks[i].startsWith('weekly-'))checks.splice(i,1);delete legacy.weeklyCounts;
const raw=JSON.stringify(legacy),legacyStore=new Map([[key,raw],[key+'-pre-v0.6','legacy migration']]);let migrated=context(stable,legacyStore);assert.equal(run(migrated,'state.version'),8);assert.equal(legacyStore.get(key+'-pre-v0.15'),raw);assert.equal(legacyStore.get(key+'-pre-v0.6'),'legacy migration');
console.log('PASS Legacy schema-3 migration retains protected original and prior v0.6 backup');
const broken=new Map([[key,'invalid-json']]);let bad=context(stable,broken);assert.equal(run(bad,'readBlocked'),true);assert.equal(run(bad,'save()'),false);assert.equal(broken.get(key),'invalid-json');
console.log('PASS Corrupt saved data never overwritten');
// The old key is retained and both zero and missing Range values survive reloading.
assert.equal(run(next,"KEY"),key);
assert.equal(run(next,`const range=addHabitWithHistory({name:'Reading time',group:'General',type:'range',emoji:'',goal:{min:0,target:60,step:5,unit:'min'},days:ALL,protect:false,start:shift(today(),-2),backfill:false});setHabitValue(range,shift(today(),-1),0)&&setHabitValue(range,today(),45)&&save()`),true);
const reloaded=context(stable);
assert.equal(run(reloaded,"habitType(state.habits.at(-1))"),'range');
assert.equal(run(reloaded,"recordedValue(state.habits.at(-1),shift(today(),-2))"),null);
assert.equal(run(reloaded,"recordedValue(state.habits.at(-1),shift(today(),-1))"),0);
assert.equal(run(reloaded,"habitValue(state.habits.at(-1),today())"),45);
assert.equal(run(reloaded,"completed(state.habits.at(-1),shift(today(),-1))"),true);
assert.equal(run(reloaded,"completed(state.habits.at(-1),today())"),false);
assert.equal(storage.get(key+'-pre-v0.15'),fixture);
console.log('PASS Stable Range reload preserves missing values, explicit zero, prior day completion and migration backup');
const oldAlpha=new Map([[key+'-pre-v0.8','older backup'],[key,fixture]]);
oldAlpha.set('habit-tracker-beta-v0.13',JSON.stringify({ ...JSON.parse(fixture),version:7,theme:'dark'}));
const withAlpha=context(stable,oldAlpha);
assert.notEqual(run(withAlpha,'state.theme'),'dark');
assert.equal(JSON.parse(oldAlpha.get('habit-tracker-beta-v0.13')).theme,'dark');
console.log('PASS Stable never reads isolated Alpha data');
assert.equal(run(next,"shift('2026-03-29',1)"),'2026-03-30');assert.equal(run(next,"shift('2026-10-25',1)"),'2026-10-26');assert.equal(run(next,"shift('2026-12-31',1)"),'2027-01-01');assert.equal(run(next,"dates('2028-02-28','2028-03-01').join(',')"),'2028-02-28,2028-02-29,2028-03-01');
console.log('PASS Local calendar arithmetic in '+Intl.DateTimeFormat().resolvedOptions().timeZone);

const extendedStore=new Map([[key,fixture],[key+'-pre-v0.14','protected v0.14 backup']]);
const extendedOld=context(previous,extendedStore);
assert.equal(run(extendedOld,`
 const rangeHabit=addHabitWithHistory({name:'Range history',group:'General',type:'range',emoji:'',goal:{min:1,target:3,step:0.25,unit:'h'},days:ALL,protect:false,start:state.created,backfill:false});
 for(const [i,d] of dates(state.created,today()).entries())if(i%3!==0)setHabitValue(rangeHabit,d,i%2?1.5:3.25);
 const wakeHabit=newWakeHabit('07:30',ALL,true);if(!recordWake(wakeHabit,today(),30,new Date(2026,11,20,7,0,0)))throw Error('Wake-up fixture was not recorded');save()
`),true);
const extendedRaw=extendedStore.get(key);
const extendedNew=context(stable,extendedStore);
assert.deepEqual(JSON.parse(run(extendedNew,'JSON.stringify(state)')),{...JSON.parse(extendedRaw),version:8});
assert.equal(run(extendedNew,stats),run(extendedOld,stats));
assert.equal(run(extendedNew,'save()'),true);
assert.equal(extendedStore.get(key+'-pre-v0.15'),extendedRaw);
assert.equal(extendedStore.get(key+'-pre-v0.14'),'protected v0.14 backup');
console.log('PASS Range measurement history and verified wake-up survive the v0.14 migration with all statistics unchanged');
