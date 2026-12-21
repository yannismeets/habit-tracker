'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const sandbox={console,localStorage:{getItem:()=>null,setItem:()=>{}},document:{addEventListener:()=>{}},crypto:require('node:crypto').webcrypto,Intl};
vm.createContext(sandbox);vm.runInContext(src.slice(0,src.indexOf("document.addEventListener('submit'")),sandbox);
vm.runInContext(`
today=()=> '2026-12-16';
let count=0;
function ok(v,message){if(!v)throw Error(message||'Assertion failed')}
function test(name,fn){fn();count++;console.log('PASS '+name)}
function reset(){state=fresh();state.created=today();state.failsafeResetFrom=today()}
function options(t){const f=t.frequency;return {name:t.name,emoji:t.emoji,group:t.group,type:t.type,goal:t.goal,days:f?.days||ALL,protect:false,start:today(),backfill:false,weekly:['weekly','weekly-times'].includes(f?.mode)?f.target:null,weeklyMode:f?.mode==='weekly-times'?'times':'days'}}
test('25 templates including one connected, all six types and six categories',()=>{
 const entries=Object.values(LIBRARY);ok(entries.length===25);ok(entries.filter(t=>t.source).length===1);ok(new Set(entries.map(t=>t.type)).size===6);ok(LIBRARY_CATEGORIES.every(c=>entries.some(t=>t.category===c)));
});
for(const [id,t] of Object.entries(LIBRARY))test('Valid editable template and backup: '+id,()=>{
 reset();ok(validEmoji(t.emoji),id+' emoji');ok(GROUPS.includes(t.group));
 ok(!t.goal||validGoal(t.type,t.goal),id+' goal');
 const opt=options(t),html=frequencyFields(null,!!t.source,t.type,opt.days,t);
 const mode=t.frequency?.mode||'daily';ok(html.includes('value="'+mode+'" selected'),id+' frequency');
 if(t.frequency?.target)ok(html.includes('value="'+t.frequency.target+'">'),id+' frequency target');
 const h=addLibraryHabit(id,opt);ok(h,id+' creation');ok(validate(JSON.parse(JSON.stringify(state))).habits.length===1,id+' round-trip');
 ok(isWeekly(h)===(opt.weekly!==null));ok(isWeeklyTimes(h)===(opt.weeklyMode==='times'));
 if(t.frequency?.mode==='specific')ok(JSON.stringify(schedule(h,today()))===JSON.stringify(t.frequency.days));
});
test('Filter shows matching categories and keeps custom creation',()=>{
 reset();libraryFilter='Fitness';let html=libraryView();ok(html.includes('Strength training'));ok(!html.includes('Study'));ok(!html.includes('Walk 10,000 steps'));ok(html.includes('Create custom habit'));ok(html.includes('3 days/week'));ok(html.includes('3 times/week'));
 libraryFilter='Connected';html=libraryView();ok(html.includes('Walk 10,000 steps'));ok(!html.includes('Strength training'));
 libraryFilter='All';html=libraryView();ok(LIBRARY_CATEGORIES.every(c=>html.includes('<h2>'+c+'</h2>')));
});
test('Manual templates can be customized and duplicated; connected steps remain unique',()=>{
 reset();let t=LIBRARY.strength;let a=addLibraryHabit('strength',{...options(t),name:'My workout',weekly:4});ok(a&&a.name==='My workout'&&weekProgress(a,today()).goal===4);ok(addLibraryHabit('strength',options(t)));let steps=LIBRARY['health-steps'];ok(addLibraryHabit('health-steps',options(steps)));ok(!addLibraryHabit('health-steps',options(steps)));ok(libraryView().includes('disabled>Added'));
});
console.log(count+' library cases passed');
`,sandbox);
