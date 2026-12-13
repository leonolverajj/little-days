import {today,format,byDate,formatTime,gestation,shift,appointmentDates,addMonths,dayNumber} from './handbook.js?v=2';
import {topics,growth,warnings} from './preparation.js?v=2';

// Local answers are lookups in the live plan and the written guide. No model or network is involved.
const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const monthPattern=/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/;
const normalize=text=>text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9/ -]+/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim();
const units=(n,title)=>n+' '+title+(n===1?'':'s');
const link=(label,href)=>({label,href});
const button=(label,action,id='')=>({label,action,id});
const plan=link('Open plan','#plan'),guide=link('Read the guide','#guide');
const danger=/\b(bleed(?:ing)?|spotting|faint(?:ed|ing)?|trouble breathing|breathless|shortness of breath|can(?:t|not) breathe|chest pain|vision change\w*|blurry vision|(?:severe|intense|sharp|persistent|bad) (?:\w+ ){0,2}(?:pain|cramp\w*|headache)|pain (?:in|around) (?:my |the )?(?:chest|abdomen)|difficulty breathing|short of breath|heavy cramp\w*|red flags?|emergency room|go to (?:the )?er|fever|leak(?:ing)? fluid|fluid leak|no movement|not moving|isnt moving|less movement|stopped moving|reduced movements?|movements? (?:stopped|chang\w*|slowed)|not feeling (?:the |my )?baby move|decreased movement|emergenc\w*|urgent|warning signs?|danger signs?|can(?:t|not) keep .*down|throwing up .*water)\b/;
export function urgentMatch(input) {return danger.test(normalize(input));}
export function urgentAnswer() {
  return {kind:'urgent',title:warnings.title,body:warnings.text,source:'CDC · Hear Her',
    links:[link('All urgent warning signs',warnings.url)]};
}

function weekAnswer(data,week) {
  const info=growth(week);
  const start=data.due&&shift(data.due,week*7-280);
  if(!info) return {title:'Weekly guide',body:'The illustrated guide covers weeks 4 through 40. Your care team can answer questions about your own measurements.',source:'Weekly guide',links:[guide]};
  const when=start?format(start,{month:'short',day:'numeric'})+' – '+format(shift(start,6),{month:'short',day:'numeric',year:'numeric'}):'';
  const scheduled=start?data.visits.filter(item=>item.date>=start && item.date<=shift(start,6)).sort(byDate):[];
  return {
    week,title:'Week '+week+' · '+info.fruit,source:'NHS weekly guide · General comparison',
    body:'Typical length is about '+info.length+' from '+info.measure+'. '+info.note,
    detail:when,
    items:scheduled.map(item=>format(item.date)+' · '+item.title),
    links:[button('Explore week '+week,'week',week),link('NHS week '+week,info.url)]
  };
}

function schedule(data,list,all=false) {
  const day=list[0]?.date;
  if (!day) return {kind:'schedule',title:'No matching visits',body:'I couldn’t find that appointment in your plan. Check the patient portal for changes or add a visit here.',source:'Plan · Appointments',links:[plan,button('Add visit','visit')]};
  const selected=all?list:list.filter(v=>v.date===day);
  const summary=selected.slice(0,6).map(visit=>[
    all?format(visit.date,{month:'short',day:'numeric',year:'numeric'}):'',
    visit.title,formatTime(visit.time),visit.reviewed?'':'Check date'
  ].filter(Boolean).join(' · '));
  const g=gestation(data.due,day);
  const days=dayNumber(day)-dayNumber(today());
  const until=days>0?'In '+units(days,'day')+' · ':days===0?'Today · ':'';
  const gest=!data.birth&&g&&g.week>=0&&g.week<=42?units(g.week,'week')+(g.extra?' and '+units(g.extra,'day'):'')+' on that date. ':'';
  return {kind:'schedule',date:day,title:all?'Your appointments':format(day,{weekday:'long',month:'long',day:'numeric',year:'numeric'}),
    detail:all?'':until+units(selected.length,'appointment'),items:summary,source:'Plan · Appointments',
    body:(all?'':gest)+(selected.some(v=>!v.time)?'Check the patient portal for the exact times and arrival instructions.':'Check the patient portal for any changes.'),
    links:all?[plan]:[button('Visit details','day',day),plan]};
}

// For dates without a year, match an actual appointment before guessing which year was meant.
function mentionedDate(raw,query,list) {
  const exact=appointmentDates(raw)[0];
  if (exact) return {date:exact};
  if (/\btomorrow\b/.test(query)) return {date:shift(today(),1)};
  if (/\btoday\b/.test(query)) return {date:today()};
  let month=monthPattern.exec(query);
  let day;
  if (month) {
    const after=query.slice(month.index+month[0].length).match(/^ *(\d{1,2})(?:th|st|nd|rd)?\b/);
    const before=query.slice(0,month.index).match(/(\d{1,2})(?:th|st|nd|rd)?(?: of)? $/);
    day=after?.[1]||before?.[1];
    month=months.indexOf(month[1].slice(0,3))+1;
    if (month===5&&!day&&/^(may i|may we)\b/.test(query)) return {};
  } else {
    const us=query.match(/\b(\d{1,2})\/(\d{1,2})\b/);
    if (!us) return {};
    [,month,day]=us;
  }
  const year=query.match(/\b(20\d\d)\b/)?.[1];
  const dates=list.map(v=>v.date).filter(d=>Number(d.slice(5,7))===Number(month) && (!day||Number(d.slice(-2))===Number(day)) && (!year||d.startsWith(year)));
  const date=dates.find(d=>d>=today())||dates.at(-1);
  return {date:day?date:null,dates,mentioned:true};
}

const topicPatterns=[
  /\b(nause\w*|morning sickness|queasy|vomit\w*|throw(?:ing)? up|feel(?:ing)? sick|crackers)\b/,
  /\b(folic|folate|vitamin\w*|supplement\w*)\b/,
  /\b(caffeine|coffee|tea|food\w*|sushi|eggs?|fish|cheese|meat|alcohol|diet|eat\w*|nutrition|unpasteuri\w*)\b/,
  /\b(exercis\w*|pilates|walk\w*|fatigue|tired\w*|mask\w*|infection\w*|physical activity|workout\w*)\b/,
  /\b(fly\w*|flights?|plane|airplane|travel\w*|compression|socks?|trip|seat ?belt)\b/,
  /\b(blood ?work|blood tests?|lab\w*|ultrasound|scan|check in|fasting)\b/,
  /\b(nipt|cell free|cf ?dna|chromosom\w*|genetic\w*|carrier\w*|dna|screening|fetal sex|gender)\b/,
  /\b(visit schedule|prenatal visits|anatomy scan|anatomy ultrasound|glucose|later visits|prenatal schedule|diabetes screening)\b/,
  /\b(cost\w*|price\w*|billing|insur\w*|estimate\w*|lab fees?|coverage|deductible|out of pocket|billing codes?|pay for)\b/,
  /\b(letter\w*|school|translat\w*|certified translation|proof of pregnancy)\b/,
  /\b(sibley|hospital|registr\w*|register\w*|pre ?register\w*|delivery room|pre ?admission|birth plan)\b/,
  /\b(birth (?:certificate\w*|registration|record\w*)|dc health|vital records?|certified copy)\b/
];
function guideAnswer(query) {
  const i=[11,9,8,7,6,0,1,2,3,4,5,10].find(index=>topicPatterns[index].test(query));
  if (i===undefined) return;
  const topic=topics[i];
  return {kind:'guide',topic:i,title:topic.title,source:topic.source,body:topic.body,
    links:[button('Prepare a question','question',i),...(topic.link?[link(...topic.link)]:[guide])]};
}
function tasksAnswer(data) {
  const tasks=data.tasks.filter(t=>!t.done);
  return {title:tasks.length?units(tasks.length,'item')+' on your checklist':'Your checklist is clear',
    source:'Plan · Family checklist',items:tasks.slice(0,6).map(task=>task.text),
    body:tasks.length>6?'Open Plan to see the rest.':tasks.length?'Here are your outstanding tasks and questions.':'Add a question for the next visit whenever it comes to mind.',
    links:[plan,button('Add task','task')]};
}
function journalAnswer(data,query) {
  const entries=[...data.entries].sort((a,b)=>b.date.localeCompare(a.date));
  const first=/\b(first|heartbeat|earliest)\b/.test(query);
  const entry=first?entries.find(item=>item.id==='first')||entries.at(-1):entries[0];
  return {title:entry?.title||'Your journal',source:'Journal · '+(first?'First memory':'Latest memory'),
    body:entry?format(entry.date)+' · Open this memory to read the note and see any photo.':'You haven’t saved a memory yet.',
    links:entry?[button('Open memory','read',entry.id)]:[button('Add memory','entry')]};
}
export function answerLocally(data,raw,previous={}) {
  const q=normalize(raw);
  if(urgentMatch(q)) return urgentAnswer();
  if(/\b(diagnos\w*|abnormal|positive test|negative test|my (?:lab |test |blood )?results?|my blood pressure|prescri\w*|what dose|dosage|side effects?|safe to take|can i take)\b/.test(q)) {
    return {kind:'miss',title:'A question for your care team',body:'I couldn’t find a personal medical assessment in this handbook. Contact your care team for test interpretation, symptoms or medication decisions. Get immediate medical help for urgent symptoms.',source:'Handbook · Limits of local answers',links:[button('Urgent warning signs','urgent'),guide]};
  }
  const all=[...data.visits].sort(byDate);
  const upcoming=all.filter(v=>v.date>=today());
  const g=gestation(data.due);
  const requested=mentionedDate(raw,q,all);
  const prep=/\b(what should (?:i|we) (?:ask|bring)|questions? (?:for|to ask)|check ?list|things? to do|to ?dos?|tasks?|what do (?:i|we) need to do|still to do|left to do|prepare for (?:my |our |the )?(?:next )?(?:visit|appointment))\b/.test(q);
  if (prep && !requested.date) return tasksAnswer(data);
  if (/\b(journal|memor(?:y|ies)|keepsake\w*|heartbeat|first look|first (?:scan|photo|ultrasound)|pictures?)\b/.test(q)) return journalAnswer(data,q);
  if (/\b(birthday|milestones?|six months|first year)\b/.test(q)) {
    const base=data.birth||data.due;
    if(base) return {title:'Family milestones',body:data.birth?'Based on the birth date.':'These are estimates until you add the birth date.',source:'Plan · Milestones',
      items:[['One month',1],['Six months',6],['First birthday',12],['Second birthday',24]].map(([label,n])=>label+' · '+format(addMonths(base,n))),links:[plan]};
  }
  if (data.birth && /\b(how old|age|when was .+born|when did .+arrive)\b/.test(q)) return {
    title:units(dayNumber(today())-dayNumber(data.birth),'day')+' old',body:'Born '+format(data.birth)+'.',source:'Handbook · Birth date',links:[plan]};
  if (/\b(due date|whens? .*?due|when (?:is|are|am).*\bdue\b|when will .*arrive|how many days (?:are )?(?:left|to go|until|till)|days? (?:to go|left)|estimated arrival|edd)\b/.test(q) && !/\b(letter|school|proof|translation|appointment|visit|ultrasound)\b/.test(q) && g) {
    return {title:'Estimated due date · '+format(data.due),source:'Handbook · Due date',
      body:data.birth?'The recorded birth date is '+format(data.birth)+'.':g.remaining===0?'The due date is today.':g.remaining>0?units(g.remaining,'day')+' until the estimated due date.':units(-g.remaining,'day')+' since the estimated due date.',links:[plan]};
  }
  const next=/\b(next|upcoming|following|after|soon|future|scheduled|booked|when is|when are|when do|whens|how long until|next time)\b/.test(q);
  const visit=/\b(visits?|appointments?|appts?|check ?ups?|schedule|follow ?ups?|calendar|scans?|ultrasounds?|doctor|ob|booked)\b/.test(q);
  const howFar=/\b(how far|how many weeks|which week|what week|what trimester|which trimester|trimester am i|weeks pregnant|gestation\w*|how pregnant)\b/.test(q);
  const explicit=q.match(/\b(?:week|wk)\s*(\d{1,2})\b|\b(\d{1,2})\s*(?:weeks?|wks?)\b/);
  const numbered=explicit && Number(explicit[1]||explicit[2]);
  const atNext=next&&visit&&howFar;
  if (g && !data.birth && howFar && !numbered) {
    const day=requested.date||(atNext?upcoming[0]?.date:today());
    if(atNext&&!day) return schedule(data,[]);
    if(!day || (requested.mentioned&&!requested.date)) return {title:'Which day?',body:'Include a full date with the year, or ask about your next appointment.',source:'Handbook · Due date',links:[plan]};
    const age=gestation(data.due,day);
    if (age.days>=0 && age.week<=43) return {
      week:age.week,title:units(age.week,'week')+', '+units(age.extra,'day'),detail:age.trimester+' trimester · '+format(day),
      body:'Calculated from your estimated due date of '+format(data.due)+'.',source:'Handbook · Due date',
      links:growth(age.week)?[button('Explore week '+age.week,'week',age.week)]:[plan]};
  }
  if(previous.kind==='schedule' && /\b(after that|afterwards|next one|following one|the one after)\b/.test(q)) return schedule(data,all.filter(v=>v.date>previous.date));
  if(requested.date) return schedule(data,all.filter(v=>v.date===requested.date));
  if(requested.mentioned&&(!requested.date || visit)) return schedule(data,all.filter(v=>requested.dates.includes(v.date)),true);
  if(visit&&numbered && g && !/\b(size|growing|growth|big|develop)\b/.test(q)) return schedule(data,all.filter(v=>gestation(data.due,v.date).week===numbered));
  if(/\b(past|previous|last)\b/.test(q)&&visit) return schedule(data,all.filter(v=>v.date<today()).reverse());
  if(/\b(all|list|upcoming|show|future)\b/.test(q)&&/\b(visits|appointments|calendar|schedule)\b/.test(q)) return schedule(data,upcoming,true);
  if((visit&&next&&!/\b(register|registration|genetic|insurance|cost|anatomy|test|labs|blood work|screen)\b/.test(q)) || /^(next visit|visits?|appointments?|next|schedule|calendar)$/.test(q)){
    const list=/\b(scan|ultrasound)\b/.test(q)?upcoming.filter(v=>/scan|ultrasound/i.test(v.title)):upcoming;
    return schedule(data,list);
  }
  if(/\b(what time|where|when)\b/.test(q)&&previous.kind==='schedule'&&!visit&&!requested.date&&q.split(' ').length<=6) return schedule(data,all.filter(v=>v.date===previous.date));
  const growthWords=/\b(size|how (?:big|large|small)|how long is (?:our |my |the )?(?:baby|fetus|embryo)|grow\w*|develop\w*|fruit|raspberry|baby this week|week by week|baby like|look like|what is happening this week|whats happening this week)\b/.test(q);
  const nextWeek=/\b(next|following) week\b/.test(q);
  const lastWeek=/\b(last|previous) week\b/.test(q);
  const prompt=guideAnswer(q);
  if(prompt&&!growthWords&&!nextWeek&&!lastWeek) return prompt;
  if(numbered||nextWeek||lastWeek||growthWords||q==='this week'){
    const anchor=previous.week??g?.week;
    const week=numbered??(nextWeek?anchor+1:lastWeek?anchor-1:g?.week);
    if(!data.birth||numbered) return weekAnswer(data,week);
  }
  if (prompt) return prompt;
  if (visit && !/\b(symptom|dose|test|medication|safe|risk|abnormal)\b/.test(q)) return schedule(data,upcoming);
  if (/\b(export|backup|restore|sync|device|icloud|phone|home screen)\b/.test(q)) return {
    title:'Keeping your entries',body:'Edits live in this browser. In Settings, export a backup to a private location. On the other device, import that backup to replace the copy there.',source:'Little Days · Settings',links:[button('Open settings','settings')]};
  return {kind:'miss',title:'I couldn’t find that in the handbook',
    body:'Try a specific topic like “When is our next visit?”, “Week 12” or “Travel”. You can save a question to ask your care team. For urgent symptoms, get medical help right away.',
    source:'Local handbook',links:[guide,button('Urgent warning signs','urgent')]};
}
