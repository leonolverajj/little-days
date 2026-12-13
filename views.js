import {icon} from './icons.js?v=2';
import {today,dayNumber,shift,format,shortDate,addMonths,gestation,byDate,formatTime} from './handbook.js?v=2';
import {growth,topics,warnings,upcomingIdeas,afterBirthIdeas} from './preparation.js?v=2';

export const escapeText = value => String(value??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[c]));
const e = escapeText;
export const tabs = {today:['Today','sun'],plan:['Plan','calendar'],journal:['Journal','journal'],guide:['Guide','book']};
export const btn = (label,action,id='',style='secondary',glyph='') =>
  `<button type="button" class="${style}" data-action="${action}" data-id="${e(id)}">${glyph?icon(glyph):''}${e(label)}</button>`;
export const tiny = (label,action,id,glyph,disabled=false) =>
  `<button class="circle small" type="button" aria-label="${e(label)}" title="${e(label)}" data-action="${action}" data-id="${e(id)}" ${disabled?'disabled':''}>${icon(glyph)}</button>`;
const cta = (label,action,id='') =>
  `<button type="button" class="text-button" data-action="${action}" data-id="${e(id)}">${e(label)} ${icon('arrow')}</button>`;
const link = (title,tab) => `<a class="text-button" href="#${tab}">${e(title)} ${icon('arrow')}</a>`;
const sourceLink = (title,url) => `<a class="text-button source" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(title)} ${icon('diagonal')}</a>`;
const section = (title,action='') => `<div class="heading"><h2>${e(title)}</h2>${action}</div>`;
const category = (name,label) => `<span class="tag">${icon(name)}${e(label)}</span>`;
const masthead = (title,detail,aside='') => `<div class="page-title"><div><h1>${e(title)}</h1><p>${e(detail)}</p></div>${aside}</div>`;
const count = (n,unit) => `${n} ${unit}${n===1?'':'s'}`;
const fullDate = day => format(day,{weekday:'long',month:'long',day:'numeric'});
const nextVisits = data => data.visits.filter(item=>item.date>=today()).sort(byDate);
const memories = data => [...data.entries].sort((a,b)=>b.date.localeCompare(a.date));
const babyName = data => data.name.trim() || 'Baby';

function hero(data) {
  const g = gestation(data.due);
  let title = 'Hello, little one', phase='Our family handbook', date='', progress=0, remaining='', cap='';
  if (data.birth) {
    const days = dayNumber(today())-dayNumber(data.birth);
    const age = new Date(today()).getUTCFullYear()-new Date(data.birth).getUTCFullYear();
    const birthday = addMonths(data.birth,age*12);
    const years = birthday <= today() ? age : age-1;
    const from = addMonths(data.birth,years*12);
    const next = addMonths(data.birth,years*12+12);
    phase = babyName(data)+'’s story';
    title = days===0 ? 'Hello, little one' : count(days,'day')+' old';
    date = 'Born '+format(data.birth);
    progress = (dayNumber(today())-dayNumber(from))/(dayNumber(next)-dayNumber(from));
    remaining = count(dayNumber(next)-dayNumber(today()),'day')+' until the next birthday';
    cap = 'Year '+(years+1);
  } else if (g) {
    phase = (babyName(data)!=='Baby'?babyName(data)+' · ':'')+(g.days>=0?g.trimester+' trimester':'Our family handbook');
    title = g.days<0?'Looking ahead':g.remaining===0?'Due date today':g.remaining<0?'Any day now':count(g.week,'week')+', '+count(g.extra,'day');
    date = 'Due '+format(data.due);
    progress = Math.max(0,Math.min(g.days/280,1));
    remaining = g.remaining>0?count(g.remaining,'day')+' to go':g.remaining===0?'Today is the estimated due date':count(-g.remaining,'day')+' past the due date';
    cap = g.remaining>0?Math.round(progress*100)+'%':'';
  }
  return `<section class="hero" aria-labelledby="countdown">
    <div class="night" aria-hidden="true"></div>
    <div class="countdown">
      ${category('stars',phase)}
      <h1 id="countdown">${e(title)}</h1>
      ${date?`<button class="due" data-action="settings">${icon('calendar')}${e(date)}</button>
        <div class="journey">
          <div class="track" aria-hidden="true"><span style="width:${progress*100}%">${icon('star')}</span></div>
          <div class="between"><span>${remaining}</span><span>${cap}</span></div>
        </div>`:btn('Set the due date','settings','','secondary','calendar')}
    </div>
  </section>`;
}

export function currentWeek(data) {
  const week = gestation(data.due)?.week;
  return Math.min(40,Math.max(week??4,4));
}
function fruitArt(week) {
  const n=Math.max(0,week-5);
  return `<span class="illustration" aria-hidden="true">
    <span class="fruit ${week===4?'seed':''}" style="background-image:url('./growth-${1+Math.floor(n/12)}.webp');background-position:${n%4*100/3}% ${Math.floor(n%12/4)*50}%"></span>
    ${icon('star')}${icon('star')}${icon('star')}
  </span>`;
}
function weekStepper(week,action) {
  return `<div class="stepper">
    ${tiny('Previous week',action,week-1,'left',week<=4)}
    ${tiny('Next week',action,week+1,'right',week>=40)}
  </div>`;
}
export function growthPanel(data,week) {
  const info=growth(week);
  const selected=week===gestation(data.due)?.week;
  return `<div class="between">
      ${category('leaf',selected?'Baby this week':'Week '+week)}
      ${weekStepper(week,'browse')}
    </div>
    <div class="grow-words" aria-live="polite">
      <h2>About the size of <em>${info.fruit}</em></h2>
      <p>${icon('ruler')}${info.length} · ${info.measure}</p>
    </div>
    ${fruitArt(week)}
    <div class="week-actions">${cta('Explore week '+week,'week',week)}
    ${!selected && growth(gestation(data.due)?.week)?btn('Today','browse',currentWeek(data),'text-button reset'):''}</div>`;
}
export function weekDetail(data,week) {
  const info=growth(week);
  const start=data.due && shift(data.due,week*7-280);
  const when=start?`${shortDate(start)} – ${format(shift(start,6),{month:'short',day:'numeric',year:'numeric'})}`:'Pregnancy week by week';
  const visits=start?data.visits.filter(item=>item.date>=start && item.date<=shift(start,6)).sort(byDate):[];
  return `<div class="week-explorer">
    <div class="week-head"><strong>Week ${week}</strong>${weekStepper(week,'week')}</div>
    <p class="week-date">${when}</p>
    ${fruitArt(week)}
    <h3>About the size of ${info.fruit}</h3>
    <p>Typical length · ${info.length} ${info.measure}</p>
    <input type="range" id="week-slider" min="4" max="40" step="1" value="${week}" aria-label="Pregnancy week">
    <div class="between scale"><span>Week 4</span><span>Week 40</span></div>
  </div>
  <div class="week-notes">
    <p aria-live="polite">${e(info.note)}</p>
    ${visits.length?`<div class="week-visits">${visits.map(visit=>btn(shortDate(visit.date)+' · '+visit.title,'day',visit.date,'text-button','calendar')).join('')}</div>`:''}
  </div>
  <p class="hint">General estimates only. Your care team can explain your scan. From week 20, length includes the legs.</p>
  <div class="between">${sourceLink('NHS · Week '+week,info.url)}${growth(gestation(data.due)?.week)?btn('This week','week',currentWeek(data),'secondary'):''}</div>`;
}

const calendarArt = date => `<time datetime="${date}" class="tearoff">
  <span>${format(date,{month:'short'})}</span><b>${Number(date.slice(-2))}</b></time>`;
function nextPanel(data) {
  const list=nextVisits(data);
  const first=list[0];
  if (!first) return `<article class="card next">${category('calendar','Next visit')}<h2>No visits planned</h2><p>Keep your next date and questions together.</p>${cta('Add an appointment','visit')}</article>`;
  const scheduled=list.filter(item=>item.date===first.date);
  const left=dayNumber(first.date)-dayNumber(today());
  const when=left===0?'Today':left===1?'Tomorrow':'In '+left+' days';
  return `<article class="card next">
    <div class="between">${category('calendar','Next visit')}<span class="badge">${when}</span></div>
    <div class="next-main">${calendarArt(first.date)}
      <div><h2>${fullDate(first.date)}</h2>
        <p>${scheduled.slice(0,2).map(item=>e(item.title)).join(' &amp; ')}${scheduled.length>2?' + '+(scheduled.length-2)+' more':''}</p>
        ${first.time?`<small>${icon('clock')}${formatTime(first.time)}</small>`:''}
      </div>
    </div>
    ${cta(scheduled.length>2?'View all visits':scheduled.length===2?'View both visits':'View visit details','day',first.date)}
  </article>`;
}
export function visitDetail(visit) {
  const time = formatTime(visit.time);
  return `<div class="visit-detail">
    <div class="between"><h3>${e(visit.title)}</h3>${tiny('Edit '+visit.title,'visit',visit.id,'edit')}</div>
    <small>${time?time+' · ':''}${visit.source==='summary'?'Visit summary':visit.reviewed?'Reviewed':'To review'}</small>
    <p class="prose">${e(visit.note)}</p>
    ${btn(time?'Add to calendar':'Add as all-day event','calendar',visit.id,'text-button','download')}
  </div>`;
}

function memoryPanel(data) {
  const entry=memories(data)[0];
  return `<article class="card memory ${entry?.photo?'has-photo':''}">
    ${category('heart','From the journal')}
    <h2>${e(entry?.title||'A note to our baby')}</h2>
    <p>${entry?format(entry.date):'Save a first, a feeling or a favorite photo.'}</p>
    ${entry?.photo?`<button class="print" data-action="read" data-id="${e(entry.id)}" aria-label="View photo for ${e(entry.title)}"><img loading="lazy" alt="" src="${e(entry.photo)}"></button>`:''}
    ${cta(entry?'Open memory':'Write a memory',entry?'read':'entry',entry?.id)}
  </article>`;
}
function tasksList(items,editable=false) {
  return items.map(task=>`<div class="task-row">
    <label class="check">
      <input type="checkbox" data-task="${e(task.id)}" ${task.done?'checked':''}>
      <span>${e(task.text)}</span>
    </label>
    ${editable?tiny('Edit task · '+task.text,'task',task.id,'edit'):''}
  </div>`).join('')||`<p class="empty">${editable?'Add a question or a task for later.':'All caught up for now.'}</p>`;
}
function shortList(data) {
  const todo=data.tasks.filter(task=>!task.done);
  return `<article class="card short-list">
    <div class="between">${category('list','Your checklist')}${link('View plan','plan')}</div>
    ${tasksList(todo.slice(0,2))}
    ${!todo.length?btn('Add a task','task','','text-button','plus'):''}
  </article>`;
}
export function home(data,week) {
  const g=gestation(data.due);
  return `${hero(data)}
    <div class="dashboard">
      ${data.birth || !growth(g?.week)?memoryPanel(data):`<article class="card growth" id="growth">${growthPanel(data,week)}</article>`}
      ${nextPanel(data)}
      ${data.birth || !growth(g?.week)?'':memoryPanel(data)}
      ${shortList(data)}
    </div>
    <a href="#guide" class="ribbon">${icon('book')}<div><h2>${data.birth?'Family paperwork':'Your pregnancy guide'}</h2>
      <span>${data.birth?'Find birth registration information and local resources.':'Look up clinic advice and prepare questions for your next visit.'}</span></div>${icon('arrow')}</a>`;
}

function dateGroups(visits) {
  const groups = new Map();
  for (const item of visits) {
    if (!groups.has(item.date)) groups.set(item.date,[]);
    groups.get(item.date).push(item);
  }
  return [...groups].map(([date,list])=>`<div class="visit-group">
      <div class="date-head">${calendarArt(date)}<div>
        <h3>${format(date,{weekday:'short',month:'short',day:'numeric'})}</h3>
        <small>${date.slice(0,4)} · ${count(list.length,'appointment')}</small>
      </div>${tiny('View '+format(date),'day',date,'right')}</div>
      ${list.map(item=>`<button class="visit-button" data-action="visit" data-id="${e(item.id)}">
        <span><b>${e(item.title)}</b>
        <small>${item.time?formatTime(item.time)+' · ':''}${item.reviewed?item.source==='summary'?'Visit summary':'Reviewed':'Check date'}</small></span>${icon('edit')}
      </button>`).join('')}
    </div>`).join('');
}
function milestones(data) {
  const base = data.birth||data.due;
  const dates = [[0,data.birth?'Birth day':'Estimated arrival'],[1,'One month together'],[6,'Half a year'],[12,'First birthday'],[24,'Second birthday']];
  return `<section class="sheet milestones">
    ${section('Milestones',btn('Edit dates','settings','','text-button','settings'))}
    ${base?`<p class="hint">${data.birth?'Based on the birth date.':'These dates will adjust when you add the birth date.'} Booked visits stay in place.</p>
      <ol class="timeline">${dates.map(([month,title])=>`<li><span>${title}</span><time>${format(addMonths(base,month))}</time></li>`).join('')}</ol>`:
      '<p>Set the due date or birth date to see milestones.</p>'}
    </section>`;
}
function planning(data) {
  const anchor=data.birth||data.due;
  if (!anchor) return '';
  const list=data.birth?afterBirthIdeas:upcomingIdeas;
  return `<section class="sheet">
    ${section('Looking ahead')}
    <p class="hint">Suggested dates for planning. Check deadlines with the office.</p>
    ${list.map(([offset,text],i)=>{
      const saved=data.tasks.find(item=>item.text===text);
      return `<div class="idea"><small>${format(shift(anchor,offset))}</small><p>${e(text)}</p>
        ${saved?`<span class="text-button saved">${icon('check')}${saved.done?'Completed':'On your checklist'}</span>`:btn('Add to checklist','idea',i,'text-button','plus')}</div>`;
    }).join('')}
  </section>`;
}
export function plan(data) {
  const past=data.visits.filter(item=>item.date<today()).sort((a,b)=>b.date.localeCompare(a.date)||byDate(a,b));
  const completed=data.tasks.filter(item=>item.done).length;
  return `${masthead('Family plan','Appointments, questions and dates to remember.',btn('Add visit','visit','','primary','plus'))}
    <div class="columns">
      <div class="stack">
        <section class="sheet">
          ${section('Appointments')}
          <p class="hint">Check the patient portal for times and any changes.</p>
          ${dateGroups(nextVisits(data))||'<p class="empty">There are no upcoming appointments.</p>'}
          ${past.length?`<details class="past"><summary>Past visits (${past.length}) ${icon('down')}</summary>${dateGroups(past)}</details>`:''}
          ${btn('Review a visit note','note','','secondary','file')}
        </section>
        ${milestones(data)}
      </div>
      <div class="stack">
        <section class="sheet">
          ${section('Family checklist',btn('Add task','task','','text-button','plus'))}
          <p class="hint">${completed} of ${data.tasks.length} complete</p>
          ${tasksList(data.tasks,true)}
        </section>
        ${planning(data)}
      </div>
    </div>`;
}

export function journal(data) {
  return `${masthead('Our journal',data.entries.length+(data.entries.length===1?' memory':' memories')+' · '+babyName(data)+'’s story',btn('Add memory','entry','','primary','plus'))}
    <div class="album">${memories(data).map(entry=>`<article class="sheet journal-entry">
      ${entry.photo?`<button class="album-photo" data-action="read" data-id="${e(entry.id)}"><img loading="lazy" src="${e(entry.photo)}" alt="Open photo for ${e(entry.title)}"></button>`:`<div class="no-photo">${icon('heart')}</div>`}
      <div class="between"><time>${format(entry.date)}</time>${tiny('Edit memory · '+entry.title,'entry',entry.id,'edit')}</div>
      <h2>${e(entry.title)}</h2>
      <p class="prose">${e(entry.body)}</p>
      ${cta('Open memory','read',entry.id)}
    </article>`).join('')}
    <button class="new-page" data-action="entry">${icon('plus')}<strong>${data.entries.length?'The next page':'Start the journal'}</strong><span>Write a note or save a photo.</span></button>
    </div>`;
}
const packetItems = [
  ['Prenatal visits','See page 3 of the clinic guide for the visit schedule and ask which dates apply to you.'],
  ['Screening and billing','Look for Genetic Screening in the guide and the separate lab estimate leaflet.'],
  ['Daily care','See Nutrition and Exercise in Pregnancy, Medication Safety, Recommended Vaccinations and Common Discomforts.'],
  ['Preparing for birth','Look for Labor & Delivery, Induction of Labor and the Birth Preparation Checklist.']
];
export function urgentContents() {
  return `<p>${e(warnings.text)}</p>${sourceLink('CDC · All warning signs',warnings.url)}`;
}
export function guide(data) {
  const first=nextVisits(data)[0];
  const categories=['All',...new Set(topics.map(topic=>topic.category))];
  return `${masthead('Family guide','Advice from your clinic, local resources and questions to take along.',btn('Draft a question','question','','primary','message'))}
    <button type="button" class="urgent-link" data-action="urgent">${icon('alert')} ${warnings.title} ${icon('right')}</button>
    <div class="columns guide">
      <section class="sheet">
        <label class="search">${icon('search')}<input id="search" type="search" aria-label="Search the guide" placeholder="Search topics or questions" autocomplete="off"></label>
        <div class="filters" aria-label="Guide categories">${categories.map((category,i)=>`<button data-action="filter" data-id="${category}" aria-pressed="${i===0}">${category}</button>`).join('')}</div>
        <p class="empty" id="no-results" role="status" hidden>No matches. Try a different topic or category.</p>
        ${topics.map((topic,i)=>`<details class="topic" data-topic="${i}">
          <summary><span class="topic-art">${icon(topic.icon)}</span><span>${e(topic.title)}</span>${icon('down')}</summary>
          <div class="article">
            <p>${e(topic.body)}</p>
            <small>${e(topic.source)}</small>
            ${topic.link?sourceLink(...topic.link):''}
            <div class="prompt"><p>${e(topic.prompt)}</p>${btn('Prepare message','question',i,'text-button','message')}</div>
          </div>
        </details>`).join('')}
      </section>
      <aside class="stack">
        <section class="sheet urgent">
          <h2>${icon('alert')}${warnings.title}</h2>
          ${urgentContents()}
        </section>
        ${first?`<section class="sheet guide-visit">
          ${category('calendar','Your next visit')}<h2>${fullDate(first.date)}</h2>
          <p>${nextVisits(data).filter(item=>item.date===first.date).map(item=>e(item.title)).join(' &amp; ')}</p>
          ${cta('View appointments','day',first.date)}
        </section>`:''}
        <section class="sheet">
          ${section('After a visit')}
          <p>Paste a follow-up note to find appointment dates. You can review the details before saving.</p>
          ${btn('Review a visit note','note','','secondary','file')}
        </section>
        <details class="sheet packet"><summary>Clinic packet index ${icon('down')}</summary>
          ${packetItems.map(([title,text])=>`<h3>${e(title)}</h3><p>${e(text)}</p>`).join('')}
        </details>
        <p class="hint">Use your own care team for personal advice, test results and changes to the visit plan.</p>
      </aside>
    </div>`;
}
