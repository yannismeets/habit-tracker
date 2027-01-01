'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');const old=process.env.BASELINE_APP?fs.readFileSync(process.env.BASELINE_APP,'utf8'):require('node:child_process').execFileSync('git',['show','9072e309a9e79ffaaf5ef918c8c4c893711e2ecc:app.js'],{encoding:'utf8'}),beta=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),storage=new Map();const key='habit-tracker-v0.1';
class CalendarDate extends Date {constructor(...a){super(...(a.length?a:[2027,0,1,7,0,0]))}static now(){return +new Date(2027,0,1,7,0,0)}}
function context(src){const c={console,Date:CalendarDate,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},document:{addEventListener:()=>{}},Intl};vm.createContext(c);vm.runInContext(src.slice(0,src.indexOf("document.addEventListener('submit'")),c);return c}
const a=context(old);
vm.runInContext(`
state=fresh();state.created=shift(today(),-729);state.failsafeResetFrom=state.created;
for(const [i,t] of ['boolean','count','quantity','duration','avoidance','limit','range'].entries()){
 const h=addHabitWithHistory({name:t,group:GROUPS[i%3],type:t,emoji:'',goal:['boolean','avoidance'].includes(t)?null:defaultGoal(t),days:i%2?ALL:[1,3,5],protect:i%2===0,start:state.created,backfill:['avoidance','limit'].includes(t)});h.id='habit'+i;
 for(const [j,d] of dates(state.created,today()).entries())if(due(h,d)){const good=(j+i)%11!==0;setHabitValue(h,d,t==='avoidance'?(good?0:1):t==='limit'?(good?0:goalAt(h,d).target+1):good?(hasGoal(h)?goalAt(h,d).target:1):t==='range'?goalAt(h,d).target+1:0)}
}
for(const mode of ['days','times']){const h=addHabitWithHistory({name:mode,group:'General',type:'boolean',emoji:'',goal:null,days:ALL,protect:true,start:state.created,backfill:false,weekly:3,weeklyMode:mode});h.id='weekly-'+mode;for(const [i,d] of dates(state.created,today()).entries())if(i%4!==0)setHabitValue(h,d,mode==='times'?2:1)}
const wake=newWakeHabit('07:30',ALL,true);wake.id='wake-up';recordWake(wake,today(),30,new Date(2027,0,1,7,0,0));save();
`,a);
const metrics="JSON.stringify({streaks:state.habits.map(streaks),perfect:perfectStreaks(),days:dates(state.created,today()).map(dayStats),stats:stats(),weekly:state.habits.filter(isWeekly).map(h=>weekSummary(h,progressDates('all'))),period:summarizePeriod(progressDates('all')),wake:state.habits.find(h=>isWakeSteps(h)).wakeLogs})";
const stableRaw=storage.get(key),b=context(beta);assert.equal(vm.runInContext('state.version',b),8);
const newRaw=vm.runInContext('JSON.stringify(state)',b);assert.deepEqual(JSON.parse(newRaw),{...JSON.parse(stableRaw),version:8});
assert.equal(vm.runInContext(metrics,a),vm.runInContext(metrics,b));assert.equal(vm.runInContext('save()',b),true);assert.equal(storage.get(key),stableRaw);
console.log('PASS 730 days, seven habit types, both weekly modes, completed wake-up, history and statistics preserved in isolated beta');
