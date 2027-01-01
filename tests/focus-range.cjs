'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),core=src.slice(0,src.indexOf("document.addEventListener('submit'"));
const key='habit-tracker-v0.1',alphaKey='habit-tracker-v015-alpha1',migrationKey=key+'-pre-v0.15';
let now=+new Date(2027,0,1,10,0,0);
class ClockDate extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
const storage=new Map(),initialDate='2027-01-01';
const habit=(id,type,goal)=>({id,name:id,group:'General',type,emoji:'',created:initialDate,archived:null,schedules:[{from:initialDate,days:[1,2,3,4,5,6,0]}],...(goal?{goals:[{from:initialDate,...goal}]}:{})});
const initial=JSON.stringify({version:7,theme:'system',created:initialDate,failsafeResetFrom:initialDate,habits:[habit('study','duration',{target:60,step:15,unit:'min'}),habit('range-study','range',{min:30,target:60,step:5,unit:'min'}),habit('range-amount','range',{min:1750,target:1850,step:25,unit:'kcal'}),habit('range-hours','range',{min:1,target:3,step:.25,unit:'h'}),habit('avoid','avoidance')],checks:{},measurements:{},weeklyCounts:{}});
const alphaSnapshot=JSON.stringify({...JSON.parse(initial),version:8,theme:'dark'});
storage.set(alphaKey,alphaSnapshot);
storage.set(key,initial);
let failWrites=false;
const context=()=>{const c={Date:ClockDate,console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(failWrites)throw Error('test storage failure');storage.set(k,v)}},document:{addEventListener(){},getElementById:()=>({style:{}})},setTimeout:()=>0,clearTimeout(){}};vm.createContext(c);vm.runInContext(core,c);return c};
let c=context(),n=0;
function run(expr){return vm.runInContext(expr,c)}
function eq(expr,expected){assert.strictEqual(run(expr),expected,expr);n++}
function adv(ms){now+=ms}
eq("KEY",key);eq("state.version",8);eq("state.habits.length",5);eq("state.theme",'system');eq("readBlocked",false);eq("save()",true);
assert.equal(storage.get(migrationKey),initial);n++;
assert.equal(storage.get(alphaKey),alphaSnapshot);n++;
eq("timerUnitMs(state.habits[0],today())",60000);eq("timerUnitMs(state.habits[1],today())",60000);eq("timerUnitMs(state.habits[2],today())",null);eq("timerUnitMs(state.habits[3],today())",3600000);
eq("goalFields('range',{min:1.5,target:3.5,step:0.25,unit:'h'},false).includes('name=\\\"increment\\\" min=\\\"0\\\" max=\\\"1000000000\\\" step=\\\"1\\\" required value=\\\"0.25\\\"')",true);
eq("validGoal('range',{min:1.5,target:3.5,step:0.25,unit:'h'})",true);
eq("(()=>{const html=goalFields('range',{min:1.5,target:3.5,step:0.25,unit:'h'},false);return ['minimum','target','increment'].every(name=>new RegExp('name=\"'+name+'\"[^>]*step=\"1\"').test(html))})()",true);
eq("(()=>{const modal={showModal(){}};const oldGet=document.getElementById;document.getElementById=id=>id==='modal'?modal:{addEventListener(){}};try{openAmount(state.habits[3],today());return /name=\"amount\"[^>]*step=\"1\"/.test(modal.innerHTML)&&modal.innerHTML.includes('novalidate')}finally{document.getElementById=oldGet}})()",true);
eq("validGoal('range',{min:1.125,target:3.875,step:0.001,unit:'h'})",true);
eq("validAmount('range',1.125)",true);
eq("rangeSliderSnap(1749,goalAt(state.habits[2],today()),2200)",1750);
eq("rangeSliderSnap(1851,goalAt(state.habits[2],today()),2200)",1850);
eq("rangeSliderSnap(1888,goalAt(state.habits[2],today()),2200)",1900);
eq("rangeSliderSnap(30,{min:30,target:61,step:7},80)",30);
eq("rangeSliderSnap(-10,{min:30,target:61,step:7},80)",0);
eq("rangeSliderMax({min:1750,target:1850,step:25},1875)>1850",true);
eq("rangeCard(state.habits[1],today()).includes('type=\"range\"')",true);
eq("rangeCard(state.habits[2],today()).includes('Start timer')",false);
eq("rangeCard(state.habits[1],today()).includes('Start timer')",true);
eq("measureCard(state.habits[0],today()).includes('Start timer')",true);
eq("setHabitValue(state.habits[0],today(),10)",true);
eq("timerStart(state.habits[2],today())",false);eq("timerStart(state.habits[0],today())",true);
eq("timerStart(state.habits[1],today())",false);eq("timerElapsed(state.focusTimer)",0);
adv(75000);eq("timerElapsed(state.focusTimer)",75000);eq("timerPause()",true);adv(45000);eq("timerElapsed(state.focusTimer)",75000);
c=context();eq("state.focusTimer.runningSince",null);eq("timerElapsed(state.focusTimer)",75000);eq("timerResume()",true);adv(65000);eq("timerElapsed(state.focusTimer)",140000);
c=context();eq("timerElapsed(state.focusTimer)",140000);eq("timerFinish().amount",2);eq("habitValue(state.habits[0],today())",12);eq("state.focusTimer",undefined);eq("timerFinish()",null);
c=context();eq("habitValue(state.habits[0],today())",12);eq("timerStart(state.habits[1],today())",true);adv(90000);eq("timerFinish().amount",1.5);eq("habitValue(state.habits[1],today())",1.5);
eq("timerStart(state.habits[3],today())",true);adv(1800000);eq("timerFinish().amount",0.5);eq("habitValue(state.habits[3],today())",0.5);
eq("timerStart(state.habits[0],today())",true);adv(60000);eq("timerDiscard()",true);eq("habitValue(state.habits[0],today())",12);
now=+new Date(2027,0,1,23,59,0);eq("timerStart(state.habits[0],today())",true);adv(120000);eq("timerElapsed(state.focusTimer)",60000);eq("timerEnded(state.focusTimer)",true);eq("timerResume()",false);eq("timerFinish().amount",1);eq("habitValue(state.habits[0],'2027-01-01')",13);eq("habitValue(state.habits[0],today())",0);
eq("timerStart(state.habits[0],today())",true);adv(120000);failWrites=true;eq("timerFinish()",null);eq("habitValue(state.habits[0],today())",0);eq("!!state.focusTimer",true);failWrites=false;eq("timerFinish().amount",2);
eq("timerStart(state.habits[0],today())",true);eq("(()=>{const x=JSON.parse(JSON.stringify(state));x.focusTimer.habitId='missing';try{validate(x);return false}catch(e){return true}})()",true);eq("timerDiscard()",true);
assert.equal(storage.get(migrationKey),initial);n++;
assert.equal(storage.get(alphaKey),alphaSnapshot);n++;
// Simulated DOM replacement: summary height changes and native scroll position resets.
eq("(()=>{const h=state.habits[1],d=today();let generation=0,focused=false;const pre={dataset:{habitCard:h.id,habitDate:d},getBoundingClientRect:()=>({top:640-window.scrollY}),contains:()=>true};const button={dataset:{action:'plus:'+h.id+':'+d},disabled:false,focus:()=>{focused=true},hasAttribute:()=>false};const post={dataset:pre.dataset,getBoundingClientRect:()=>({top:695-window.scrollY}),querySelectorAll:()=>[button]};document.activeElement=button;document.querySelectorAll=()=>[generation?post:pre];globalThis.window={scrollY:450,scrollTo(_x,y){this.scrollY=y}};const oldRender=render;render=()=>{generation=1;window.scrollY=0};renderHabitUpdate(h,d);render=oldRender;return window.scrollY===505&&focused})()",true);
console.log('PASS '+n+' focus timer, range fields, scroll position and stable migration checks');
