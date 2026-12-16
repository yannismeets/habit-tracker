'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const sandbox={console,localStorage:{getItem:()=>null,setItem:()=>{}},setTimeout:()=>0,clearTimeout:()=>{},document:{addEventListener:()=>{}},crypto:require('node:crypto').webcrypto,Intl};
vm.createContext(sandbox);
vm.runInContext(src.slice(0,src.indexOf("document.addEventListener('submit'")),sandbox);
const tests=vm.runInContext(`
today=()=> '2026-12-16';
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS '+name)}
function eq(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify(a)+' !== '+JSON.stringify(b))}
function ok(v){if(!v)throw Error('Assertion failed')}
function throws(f){let did=false;try{f()}catch{did=true}ok(did)}
function setup(){today=()=> '2026-12-16';state=fresh();state.created='2026-11-16';state.failsafeResetFrom=state.created}
function add(name,days=ALL,weekly=null,start='2026-11-16',type='boolean',protect=false,goal=null,backfill=false){return addHabitWithHistory({name,group:'General',type,emoji:'',goal,days,protect,start,backfill,weekly})}
function mark(h,ds){for(const d of ds)ok(setHabitValue(h,d,hasGoal(h)?goalAt(h,d).target:1))}
test('Daily and fixed weekdays count only scheduled dates',()=>{setup();const d=add('Daily'),f=add('MWF',[1,3,5]);eq(dayStats('2026-12-15').total,1);eq(dayStats(today()).total,2);ok(!setHabitValue(f,'2026-12-15',1));mark(d,[today()]);mark(f,[today()]);ok(dayStats(today()).perfect)});
test('Rest days preserve fixed-weekday streak',()=>{setup();const f=add('MWF',[1,3,5],null,'2026-12-11');mark(f,['2026-12-11','2026-12-14']);eq(streaks(f).current,2)});
test('Weekly habits do not affect Perfect Days, daily stats or reminders',()=>{setup();const d=add('Daily',ALL,null,today()),w=add('Weekly',ALL,3,today());mark(d,[today()]);eq(dayStats(today()),{total:1,n:1,perfect:true});eq(summarizePeriod([today()]).total,1);eq(streaks().current,1);eq(weekdaySummary([today()])[2].total,1);ok(!dailyDue(w,today()))});
test('One successful day is one weekly repetition',()=>{setup();let w=add('Weekly',ALL,3,today());mark(w,[today(),today()]);eq(weekProgress(w,today()).done,1);eq(weekProgress(w,today()).goal,3);eq(streaks(w).current,0)});
test('Weekly goal reached, correction recalculates streak',()=>{setup();let w=add('Weekly',ALL,3,'2026-12-14');mark(w,['2026-12-14','2026-12-15',today()]);eq(streaks(w).current,1);ok(setHabitValue(w,today(),0));eq(streaks(w).current,0)});
test('Weekly streak counts weeks, not days',()=>{setup();let w=add('Weekly',ALL,3,'2026-12-07');mark(w,['2026-12-07','2026-12-09','2026-12-11','2026-12-14','2026-12-15',today()]);eq(streaks(w).current,2);eq(streaks(w).best,2)});
test('An open incomplete week does not break streak',()=>{setup();let w=add('Weekly',ALL,3,'2026-12-07');mark(w,['2026-12-07','2026-12-09','2026-12-11']);eq(streaks(w).current,1)});
test('Miss after Sunday breaks unprotected streak',()=>{setup();let w=add('Weekly',ALL,3,'2026-11-30');mark(w,['2026-11-30','2026-12-02','2026-12-04']);eq(streaks(w).current,0);eq(streaks(w).best,1)});
test('Weekly failsafe protects once and does not add completion',()=>{setup();let w=add('Weekly',ALL,3,'2026-11-30','boolean',true);mark(w,['2026-11-30','2026-12-02','2026-12-04']);eq(streaks(w).protectedDates,['2026-12-13']);eq(streaks(w).current,1);let p=weekSummary(w,dates('2026-11-30','2026-12-15'));eq([p.n,p.total,p.protectedCount],[1,2,1])});
test('Two consecutive missed weeks break despite failsafe',()=>{setup();let w=add('Weekly',ALL,3,'2026-11-23','boolean',true);mark(w,['2026-11-23','2026-11-25','2026-11-27']);eq(streaks(w).protectedDates,['2026-12-06']);eq(streaks(w).current,0)});
test('Partial first week uses available days',()=>{setup();let w=add('Weekly',ALL,7,'2026-12-12');eq(weekProgress(w,'2026-12-12').goal,2);mark(w,['2026-12-12','2026-12-13']);eq(streaks(w).current,1)});
test('Archive preserves previous full weeks; partial last cap',()=>{setup();let w=add('Weekly',ALL,5,'2026-12-07');mark(w,dates('2026-12-07','2026-12-11'));archiveHabit(w,'2026-12-16');eq(weekProgress(w,today()).goal,2);ok(weekProgress(w,today()).closed);eq(weekProgress(w,'2026-12-07').goal,5);eq(due(w,today()),false)});
test('Change weekly target begins next Monday and preserves history',()=>{setup();let w=add('Weekly',ALL,3,'2026-12-07');setFrequency(w,ALL,5);eq(scheduleEntry(w,today()).weekly,3);eq(scheduleEntry(w,'2026-12-21').weekly,5);eq(validate(JSON.parse(JSON.stringify(state))).habits[0].schedules[1].weekly,5)});
test('Daily schedule change starts tomorrow',()=>{setup();let h=add('Daily');setFrequency(h,[1,3,5],null);eq(schedule(h,today()).length,7);eq(schedule(h,'2026-12-17'),[1,3,5]);ok(!due(h,'2026-12-17'))});
test('Measured weekly habit requires daily target, not multiple repeats',()=>{setup();let w=add('Run',ALL,3,today(),'duration',false,{target:20,step:5,unit:'min'});ok(setHabitValue(w,today(),15));eq(weekProgress(w,today()).done,0);ok(setHabitValue(w,today(),60));eq(weekProgress(w,today()).done,1)});
test('Weekly not allowed for avoidance, limit, or Health steps',()=>{setup();eq(add('Avoid',ALL,3,today(),'avoidance'),null);eq(add('Limit',ALL,3,today(),'limit',false,{target:20,step:5,unit:'min'}),null);eq(addLibraryHabit('health-steps',{name:'Steps',group:'General',type:'quantity',goal:{target:10000,step:1000,unit:'steps'},days:ALL,weekly:3,start:today()}),null)});
test('Migration preserves existing v3 data and streak',()=>{setup();let h=add('Legacy',ALL,null,'2026-12-14');mark(h,['2026-12-14','2026-12-15']);let before=streaks(h);let old=JSON.parse(JSON.stringify(state));old.version=3;state=validate(old);eq(state.version,4);eq(streaks(state.habits[0]),before);ok(!isWeekly(state.habits[0]))});
test('Round-trip weekly backup preserves checks, targets and metrics',()=>{setup();let h=add('Weekly',ALL,3,'2026-12-14');mark(h,['2026-12-14','2026-12-15',today()]);setFrequency(h,ALL,4);let before=weekProgress(h,today());state=validate(JSON.parse(JSON.stringify(state)));eq(weekProgress(state.habits[0],today()),before);eq(scheduleEntry(state.habits[0],'2026-12-21').weekly,4)});
test('Reject invalid weekly backups and mixed-schedule family',()=>{setup();let h=add('Weekly',ALL,3,today());let copy=()=>JSON.parse(JSON.stringify(state));let bad=copy();bad.habits[0].schedules[0].weekly=8;throws(()=>validate(bad));bad=copy();bad.version=3;throws(()=>validate(bad));bad=copy();bad.habits[0].schedules.push({from:'2026-12-17',days:ALL});throws(()=>validate(bad))});
test('Weekly markup and history use distinct weekly section',()=>{setup();let d=add('Daily',ALL,null,today()),w=add('Run',ALL,3,today());ok(!groupList(today()).includes('Run'));ok(weeklyList(today()).includes('0 / 3 days this week'));ok(weeklyList(today()).includes('Run'));ok(todayView().includes('Weekly habits'));ok(progressView().includes('Weekly goals'));ok(weeklyDetailView(w).includes('Weeks completed'))});
test('CSV marks weekly frequency and includes measured history',()=>{setup();let w=add('Weekly',ALL,3,today());mark(w,[today()]);ok(csv().includes('weekly_days_target'));ok(csv().includes('"weekly","3"'))});
test('Frequency picker reveals correct options',()=>{setup();ok(frequencyFields(null,false,'boolean',ALL).includes('Days per week'));ok(!frequencyFields(null,true,'quantity',ALL).includes('<option value="weekly"'));ok(!frequencyFields(null,false,'avoidance',ALL).includes('<option value="weekly"'));let w=add('Weekly',ALL,3,today());ok(!frequencyFields(w,false,'boolean',ALL).includes('<option value="daily"'))});
passed
`,sandbox);
console.log(tests+' automated cases passed');
