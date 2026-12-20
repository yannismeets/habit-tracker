'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
function context(storage=new Map(),fail=()=>false){
 const ctx={console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fail(k))throw Error('quota');storage.set(k,v)}},document:{addEventListener:()=>{}},crypto:require('node:crypto').webcrypto,Intl};
 vm.createContext(ctx);vm.runInContext(src.slice(0,src.indexOf("document.addEventListener('submit'")),ctx);vm.runInContext('notify=()=>{};render=()=>{}',ctx);
 return ctx;
}
let count=0;
function test(name,fn){fn();count++;console.log('PASS '+name)}
const run=(ctx,code)=>vm.runInContext(code,ctx);
test('First launch is clean, explicit setup not demo and no saved seed',()=>{
 const storage=new Map(),ctx=context(storage);
 assert.equal(run(ctx,'onboardingPending'),true);assert.equal(run(ctx,'state.habits.length'),0);assert.ok(run(ctx,'onboardingView().includes("Import a backup")'));assert.equal(storage.has('habit-tracker-beta-v0.11'),false);
});
test('Selected starter habits respect suggested settings, no backfilled completions',()=>{
 const storage=new Map(),ctx=context(storage);
 assert.equal(run(ctx,"setupSelection.add('read');setupSelection.add('strength');finishSetup('selected')"),true);
 assert.equal(run(ctx,'onboardingPending'),false);assert.equal(run(ctx,'state.habits.length'),2);assert.equal(run(ctx,"state.habits.find(h=>h.name==='Strength training').schedules[0].weekly"),3);assert.equal(run(ctx,'Object.keys(state.checks).length'),0);
 assert.equal(run(context(storage),'onboardingPending'),false);assert.equal(run(context(storage),'state.habits.length'),2);
});
test('Empty setup and demo are separate explicit paths',()=>{
 let ctx=context();assert.equal(run(ctx,"finishSetup('empty')"),true);assert.equal(run(ctx,'state.habits.length'),0);assert.equal(run(ctx,'onboardingPending'),false);
 ctx=context();assert.equal(run(ctx,"finishSetup('demo')"),true);assert.equal(run(ctx,'state.demo'),true);assert.equal(run(ctx,'state.habits.length'),8);
});
test('Setup failure retains onboarding and original state',()=>{
 const ctx=context(new Map(),k=>k==='habit-tracker-beta-v0.11');assert.equal(run(ctx,"setupSelection.add('read');finishSetup('selected')"),false);assert.equal(run(ctx,'onboardingPending'),true);assert.equal(run(ctx,'state.habits.length'),0);
});
test('Existing stable backup data imports without onboarding and Alpha isolation',()=>{
 const storage=new Map(),ctx=context(storage);run(ctx,"finishSetup('empty');setupSelection.add('read')");
 const original=storage.get('habit-tracker-beta-v0.11');storage.set('habit-tracker-v0.1',original);
 run(ctx,"state.theme='dark';save()");assert.equal(storage.get('habit-tracker-v0.1'),original);
 const data=JSON.parse(original);data.theme='light';storage.set('habit-tracker-beta-v0.11',JSON.stringify(data));
 assert.equal(run(context(storage),'onboardingPending'),false);
});
test('Reorder swaps within active category only, retains IDs, checks, measurements and weekly counts',()=>{
 const ctx=context();run(ctx,`finishSetup('empty');
 function add(name,group,weekly=null){return addHabitWithHistory({name,group,type:'boolean',emoji:'',goal:null,days:ALL,protect:false,start:today(),backfill:false,weekly})}
 let a=add('A','Morning'),b=add('B','General'),c=add('C','Morning'),d=add('D','Morning'),w=add('W','General',3),v=add('V','Morning',3);d.archived=today();setHabitValue(a,today(),1);
 let before=JSON.stringify([state.checks,state.measurements,state.weeklyCounts]);`);
 assert.equal(run(ctx,'moveHabit(a.id,1)'),true);assert.equal(run(ctx,'state.habits.map(h=>h.name).join(",")'),'C,B,A,D,W,V');
 assert.equal(run(ctx,'moveHabit(a.id,1)'),false);assert.equal(run(ctx,'moveHabit(d.id,-1)'),false);assert.equal(run(ctx,'moveHabit(v.id,-1)'),true);
 assert.equal(run(ctx,'state.habits.map(h=>h.name).join(",")'),'C,B,A,D,V,W');
 assert.equal(run(ctx,'JSON.stringify([state.checks,state.measurements,state.weeklyCounts])===before'),true);assert.equal(run(ctx,'validate(JSON.parse(JSON.stringify(state))).habits.length'),6);
});
test('Automatic local recovery captures previous saved data and destructive checkpoint',()=>{
 const storage=new Map(),ctx=context(storage);run(ctx,"setupSelection.add('read');finishSetup('selected')");const raw=storage.get('habit-tracker-beta-v0.11');run(ctx,"state.habits[0].name='Changed';save()");
 const key='habit-tracker-beta-v0.11-local-recovery';assert.equal(JSON.parse(storage.get(key)).raw,raw);
 const changed=storage.get('habit-tracker-beta-v0.11');run(ctx,"state.habits[0].name='Changed again';save()");
 assert.equal(JSON.parse(storage.get(key)).raw,raw);
 const previous=storage.get('habit-tracker-beta-v0.11');run(ctx,'state=fresh();save({checkpoint:true})');
 assert.equal(JSON.parse(storage.get(key)).raw,previous);assert.equal(JSON.parse(storage.get('habit-tracker-beta-v0.11')).habits.length,0);
 assert.equal(run(ctx,'restoreBackup(validate(JSON.parse(recoveryPoint().raw)))'),true);assert.equal(run(ctx,'state.habits[0].name'),'Changed again');
});
test('Recovery quota failure never blocks main save; sample data not copied',()=>{
 const storage=new Map(),ctx=context(storage,k=>k.endsWith('-local-recovery'));run(ctx,"setupSelection.add('read');finishSetup('selected')");assert.equal(run(ctx,"state.theme='dark';save()"),true);assert.equal(JSON.parse(storage.get('habit-tracker-beta-v0.11')).theme,'dark');assert.equal(run(ctx,'recoveryPoint()'),null);
 const demo=context();run(demo,"finishSetup('demo');state.theme='dark';save()");assert.equal(run(demo,'recoveryPoint()'),null);
});
test('Prior local recovery copy safely remains when snapshot too large',()=>{
 const ctx=context();assert.equal(run(ctx,"rememberRecovery('x'.repeat(RECOVERY_MAX_CHARS+1))"),false);
});
console.log(count+' onboarding, reordering and backup cases passed');
