'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
function getContext(file){return getContextFromSource(fs.readFileSync(file,'utf8'))}
function getContextFromSource(src){const ctx={console,localStorage:{getItem:()=>null,setItem:()=>{}},document:{addEventListener:()=>{}},crypto:require('node:crypto').webcrypto,Intl};vm.createContext(ctx);vm.runInContext(src.slice(0,src.indexOf("document.addEventListener('submit'")),ctx);return ctx}
const baseline=process.env.BASELINE_APP;
const stable=baseline?getContext(baseline):getContextFromSource(require('node:child_process').execFileSync('git',['show','fe3c43aa5da328e9af90a19c7199d45532a862f6:app.js'],{encoding:'utf8'})),alpha=getContext(path.join(__dirname,'../app.js'));
const fixture=vm.runInContext(`
today=()=> '2026-12-16';state=fresh();state.created=shift(today(),-729);state.failsafeResetFrom=state.created;
for(const [i,t] of ['boolean','count','quantity','duration','avoidance','limit'].entries()){
 const h=addHabitWithHistory({name:t,group:GROUPS[i%3],type:t,emoji:'',goal:['boolean','avoidance'].includes(t)?null:defaultGoal(t),days:i%2?ALL:[1,3,5],protect:i%2===0,start:state.created,backfill: ['avoidance','limit'].includes(t)});
 h.id='habit'+i;
 for(const [j,d] of dates(state.created,today()).entries())if(due(h,d)){
 const good=(j+i)%11!==0;setHabitValue(h,d,t==='avoidance'?(good?0:1):t==='limit'?(good?0:goalAt(h,d).target+1):good?(hasGoal(h)?goalAt(h,d).target:1):0);
 }
}
JSON.stringify(state)`,stable);
alpha.fixture=fixture;
vm.runInContext("today=()=> '2026-12-16';state=validate(JSON.parse(fixture))",alpha);
const compute=`JSON.stringify({streaks:state.habits.map(streaks),perfect:perfectStreaks(),days:dates(state.created,today()).map(dayStats),stats:stats(),period:summarizePeriod(progressDates('all')),weekday:weekdaySummary(progressDates('all')),measured:state.habits.filter(hasGoal).map(h=>measureSummary(h,progressDates('all')))})`;
assert.equal(vm.runInContext(compute,alpha),vm.runInContext(compute,stable));
console.log('PASS v0.7 parity over 730 days / all six habit types, schedules, protected days, streaks and statistics');
