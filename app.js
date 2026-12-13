import {
  today, format, clone, uid, readState, persist, byDate, storageKey,
  upgrade, exportBackup, photoData, calendar, appointmentDates
} from './handbook.js?v=2';
import {topics, upcomingIdeas, afterBirthIdeas} from './preparation.js?v=2';
import {icon} from './icons.js?v=2';
import {
  escapeText as e, tabs, btn, home, plan, journal, guide, currentWeek, growthPanel, weekDetail, visitDetail, urgentContents
} from './views.js?v=2';

import {askPage,bindAsk,connectionPanel,endSession} from './ask.js?v=3';

tabs.ask=['Ask','message'];
const $ = selector => document.querySelector(selector);
const modal = $('#modal');
const content = $('#content');
const form = $('#form');
const views = {today:home,plan,journal,guide,ask:askPage};
const tab = () => Object.hasOwn(tabs,location.hash.slice(1)) ? location.hash.slice(1) : 'today';
let state = readState();
let lastDay = today();
let selected = currentWeek(state.data);
let toastTimer, activeSubmit, returnTo, saving=false;

function toast(text) {
  clearTimeout(toastTimer);
  $('#notice').textContent = text;
  toastTimer = setTimeout(()=>$('#notice').textContent='',4200);
}
function feedback(text) {
  if (!modal.open) return toast(text);
  $('#feedback').textContent=text;
  $('#feedback').scrollIntoView({block:'nearest'});
}
function render() {
  const active = tab();
  const nav = $('nav');
  if (!nav.childElementCount) {
    nav.innerHTML = Object.entries(tabs).map(([key,[label,glyph]]) =>
      `<a href="#${key}">${icon(glyph)}<span>${label}</span></a>`).join('');
    $('#settings').innerHTML=icon('settings');
    $('#add').innerHTML=icon('plus')+'Add';
    $('#close').innerHTML=icon('close');
  }
  for (const link of nav.children) {
    if (link.hash==='#'+active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  content.innerHTML = (state.warning?`<p role="alert" class="warning">${e(state.warning)}</p>`:'')
    + views[active](state.data,selected);
  document.title=tabs[active][0]+' · Little Days';
}
function update(fn,redraw=true) {
  const next=clone(state.data);
  fn(next);
  state=persist(next,state);
  if (redraw) render();
}
function refreshIfNeeded() {
  if (modal.open || document.hidden) return;
  const day=today();
  const fresh=readState();
  if(day!==lastDay || fresh.raw!==state.raw || fresh.warning!==state.warning) {
    lastDay=day;
    state=fresh;
    selected=currentWeek(state.data);
    render();
  }
}
window.addEventListener('hashchange',()=>{
  if (location.hash==='#content') return;
  if (modal.open) modal.close();
  selected=currentWeek(state.data);
  render();
  window.scrollTo(0,0);
  content.focus({preventScroll:true});
});
window.addEventListener('storage',event=>{
  if (event.key===storageKey || event.key===null) refreshIfNeeded();
});
window.addEventListener('pageshow',refreshIfNeeded);
document.addEventListener('visibilitychange',refreshIfNeeded);
setInterval(()=>{if (lastDay!==today()) refreshIfNeeded();},30000);

function field(name,title,value='',type='text',attrs='') {
  const item=type==='textarea'
    ? `<textarea name="${name}" rows="4" ${attrs}>${e(value)}</textarea>`
    : `<input name="${name}" type="${type}" value="${e(value)}" ${attrs}>`;
  return `<label class="field"><span>${title}</span>${item}</label>`;
}
const dateField=(name,label,day,attrs='required')=>field(name,label,day,'date','min="1900-01-01" '+attrs);
function show(title,fields,saveLabel='',submit=null,extras='') {
  if (!modal.open) returnTo=document.activeElement;
  $('#dialog-title').textContent=title;
  $('#fields').innerHTML=fields;
  $('#feedback').textContent='';
  $('#actions').innerHTML=(saveLabel?`<button class="primary" type="submit">${e(saveLabel)}</button>`:'')+extras;
  activeSubmit=submit;
  if (!modal.open) modal.showModal();
  modal.scrollTop=0;
  $('#close').focus({preventScroll:true});
}
function closeModal() {
  if (!saving) modal.close();
}
modal.addEventListener('cancel',ev=>{if (saving) ev.preventDefault();});
modal.addEventListener('close',()=>{
  if (modal.open) return;
  const focus=returnTo?.isConnected?returnTo:content;
  focus.focus({preventScroll:true});
  activeSubmit=null;
  form.reset();
  $('#fields').replaceChildren();
  refreshIfNeeded();
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if (!activeSubmit || saving) return;
  saving=true;
  const button=event.submitter;
  if (button) button.disabled=true;
  try {
    const result=await activeSubmit(new FormData(form));
    if (result!==false) {
      modal.close();
      toast(result||'Saved in this browser.');
    }
  } catch(error) {feedback(error.message);}
  finally {
    saving=false;
    if (button) button.disabled=false;
  }
});

function quickAdd() {
  const options=[
    ['visit','calendar','Appointment','Add a date to your plan'],
    ['entry','heart','Memory','Write a note or add a photo'],
    ['task','list','Checklist item','Save a task or a question'],
    ['note','file','Visit note','Find dates in a follow-up note']
  ];
  show('Add to Little Days',`<div class="quick-add">${options.map(([action,glyph,label,hint])=>
    `<button type="button" data-action="${action}"><span class="topic-art">${icon(glyph)}</span>
      <span><b>${label}</b><small>${hint}</small></span>${icon('right')}</button>`).join('')}</div>`);
}
function settings() {
  const {name,birth,due}=state.data;
  show('Handbook settings',
    field('name','Baby’s name or nickname',name,'text','maxlength="50"')
    + dateField('due','Estimated due date',due,'max="2099-12-31"')
    + dateField('birth','Birth date (once baby arrives)',birth,`max="${today()}"`)
    + `<p class="hint">The birth date switches the countdown to your baby’s age. It adjusts milestones and keeps appointments in place.</p>
    <div class="backups">
      <h3>Backups &amp; privacy</h3>
      <p class="hint">The published starting page is public. Your edits stay in this browser. Export a backup before changing devices or clearing site data. It includes photos and notes, so keep it private.</p>
      <div class="inline">${btn('Export backup','export','','secondary','download')}${btn('Import backup','import')}</div>
      <details class="help"><summary>${icon('phone')}Add to iPhone Home Screen ${icon('down')}</summary>
        <p class="hint">In Safari, tap Share, then Add to Home Screen. Open the icon to check your entries. If the saved copy opens separately, you can import your backup there.</p>
      </details>
      ${btn('Optional OpenAI connection','connect-ask','','text-button','message')}
    </div>`,
    'Save changes',f=>{
      update(data=>{
        data.name=f.get('name').trim()||'Baby';
        data.due=f.get('due');
        data.birth=f.get('birth');
      },false);
      selected=currentWeek(state.data);
      render();
    });
}
function importBackup() {
  show('Restore a backup',
    `<p>This replaces the notes, dates, photos and tasks in this browser. Export your current handbook first to keep a copy.</p>`
    +field('backup','Little Days backup','','file','accept=".json,application/json" required'),
    'Restore handbook',async f=>{
      const file=f.get('backup');
      if (file.size>10_000_000) throw Error('This file is too large for a Little Days backup.');
      let data;
      try {data=JSON.parse(await file.text());}
      catch {throw Error('Choose a Little Days JSON backup.');}
      const restored=upgrade(data);
      state=persist(restored,state,true);
      selected=currentWeek(state.data);
      render();
      return 'Your handbook has been restored.';
    },btn('Cancel','settings'));
}
function find(group,id) {
  const item=state.data[group].find(item=>item.id===id);
  if (!item) throw Error('That item is no longer here. Refresh the page to see any changes.');
  return item;
}
function saveItem(group,id,changes) {
  update(next=>{
    if (id) {
      const index=next[group].findIndex(item=>item.id===id);
      if (index===-1) throw Error('This item is no longer available.');
      next[group][index]={id,...changes};
    } else {
      const fresh={id:uid(),...changes};
      if (group==='entries') next[group].unshift(fresh);
      else next[group].push(fresh);
    }
  },group!=='tasks' || tab()!=='guide');
}
const groupLabels={visits:['appointment','visit'],entries:['memory','entry'],tasks:['task','task']};
function removeItem(group,id) {
  const item=find(group,id);
  const [label,action]=groupLabels[group];
  show('Remove this '+label+'?',`<p class="prose">“${e(item.text||item.title)}” will be removed from this browser.</p>`,
    'Remove',()=>{
      update(data=>data[group]=data[group].filter(item=>item.id!==id));
      return 'Removed from this browser.';
    },btn('Cancel',action,id));
}
function removeButton(group,id) {
  return id?btn('Remove '+groupLabels[group][0],'remove-'+group,id,'danger'):'';
}
function visitsOn(date) {
  const visits=state.data.visits.filter(item=>item.date===date).sort(byDate);
  show(format(date),visits.map(visitDetail).join('')
    +`<p class="hint">Calendar files include the visit name and date. Use the pencil to enter or change the time shown in your portal.</p>`,
    '',null,btn('Add visit','visit-on',date,'secondary','plus'));
}
function editVisit(id,initial={}) {
  const visit=id?find('visits',id):{date:today(),title:'',note:'',...initial};
  show(id?'Edit appointment':initial.note?'Confirm follow-up':'Add appointment',
    (id&&!visit.reviewed?'<p class="hint">Check the date against the patient portal before confirming.</p>':'')
    +field('title','Visit name',visit.title,'text','required maxlength="120"')
    +`<div class="date-fields">${dateField('date','Date',visit.date)}${field('time','Time (optional)',visit.time,'time')}</div>`
    +field('note','Notes and location',visit.note,'textarea','maxlength="4000"')
    +'<p class="hint">Enter the time in your local time zone. Leave it blank for an all-day calendar entry.</p>',
    id&&visit.reviewed?'Save appointment':'Confirm appointment',f=>{
      const title=f.get('title').trim(),date=f.get('date');
      const item={date,title,note:f.get('note').trim(),time:f.get('time'),reviewed:true};
      if (visit.source==='summary' && title===visit.title && date===visit.date) item.source='summary';
      saveItem('visits',id,item);
    },removeButton('visits',id));
}
function parseNote() {
  show('Review a visit note',
    field('source','Follow-up note','','textarea','required maxlength="4000" placeholder="Next visit on March 15, 2027…"')
    +`<p class="hint">Include a full date like March 15, 2027, 03/15/2027 or 2027-03-15. Your note stays here until you choose what to save.</p>
    <div id="matches"></div>`,
    'Find dates',f=>{
      const note=f.get('source').trim();
      const dates=appointmentDates(note);
      if (!dates.length) throw Error('No full date found. Check the month, day and four-digit year.');
      if (dates.length===1) {
        editVisit('',{date:dates[0],title:'Follow-up visit',note});
      } else {
        $('#feedback').textContent='';
        $('#matches').innerHTML=`<p>Choose a date to review</p><div class="inline">${dates.map(day=>btn(format(day),'pick-date',day)).join('')}</div>`;
        $('#matches button').focus();
      }
      return false;
    });
}

function editEntry(id) {
  const item=id?find('entries',id):{date:today(),title:'',body:'',photo:''};
  show(id?'Edit memory':'Add a memory',
    field('title','Title',item.title,'text','required maxlength="120"')
    +dateField('date','Date',item.date)
    +field('body','What do you want to remember?',item.body,'textarea','maxlength="6000"')
    +field('photo',item.photo?'Replace photo (optional)':'Photo (optional)','','file','accept="image/*"')
    + (item.photo?'<label class="check"><input type="checkbox" name="clearPhoto"><span>Remove current photo</span></label>':'')
    +'<p class="hint">The browser saves a smaller copy of new photos. Keep the originals in your photo library.</p>',
    'Save memory',async f=>{
      const file=f.get('photo');
      const photo=file?.size?await photoData(file):f.has('clearPhoto')?'':item.photo;
      saveItem('entries',id,{date:f.get('date'),title:f.get('title').trim(),body:f.get('body').trim(),photo});
    },removeButton('entries',id));
}
function readEntry(id) {
  const item=find('entries',id);
  show(item.title,`<time>${format(item.date)}</time>
    ${item.photo?`<img class="photo" src="${e(item.photo)}" alt="Keepsake for ${e(item.title)}">`:''}
    <p class="prose">${e(item.body)}</p>`,'',null,btn('Edit memory','entry',id,'primary','edit'));
}
function editTask(id,isQuestion=false,draft='') {
  const topic=isQuestion && id!=='' && topics[Number(id)];
  const task=!isQuestion && id?find('tasks',id):null;
  const initial=draft || task?.text || (isQuestion?topic?.prompt||'At the next visit, which tests are planned and how can I get a cost estimate?':'');
  show(isQuestion?topic?.title||'A question for the care team':task?'Edit task':'Add a task',
    field('text',isQuestion?'Editable message':'Task',initial,'textarea','required maxlength="500"')
    +(isQuestion?'<p class="hint">Copy this into your own message or save it for later. The handbook doesn’t send messages.</p>':''),
    task?'Save task':'Save to checklist',f=>{
      saveItem('tasks',task?.id,{text:f.get('text').trim(),done:task?.done||false});
      return task?'Task updated.':'Added to the family checklist.';
    },isQuestion?btn('Copy message','copy'):removeButton('tasks',id));
}
function filterGuide() {
  const text=$('#search').value.trim().toLowerCase();
  const filter=$('.filters [aria-pressed="true"]').dataset.id;
  let found=0;
  for (const article of document.querySelectorAll('[data-topic]')) {
    const topic=topics[Number(article.dataset.topic)];
    const content=[topic.category,topic.title,topic.body,topic.source,topic.prompt,topic.link?.[0]].join(' ').toLowerCase();
    article.hidden=(filter!=='All' && filter!==topic.category) || !content.includes(text);
    if (!article.hidden) found++;
  }
  $('#no-results').hidden=!!found;
}
function browseWeek(week) {
  if (week<4 || week>40) return;
  const active=document.activeElement?.getAttribute('aria-label');
  selected=week;
  $('#growth').innerHTML=growthPanel(state.data,week);
  const controls=Array.from($('#growth').querySelectorAll('button:not(:disabled)'));
  const target=controls.find(button=>button.getAttribute('aria-label')===active)||$('#growth [data-action="week"]');
  target.focus({preventScroll:true});
}
function explore(week) {
  if (week<4 || week>40) return;
  const previous=modal.open && document.activeElement?.getAttribute('aria-label');
  show('Week by week',weekDetail(state.data,week));
  if (previous) {
    const next=Array.from($('#fields').querySelectorAll('button:not(:disabled)')).find(item=>item.getAttribute('aria-label')===previous);
    (next||$('#week-slider')).focus({preventScroll:true});
  }
}
async function act(action,id,button) {
  switch(action) {
    case 'close': return closeModal();
    case 'add': return quickAdd();
    case 'urgent': return show('When to get urgent help',urgentContents());
    case 'settings': return settings();
    case 'connect-ask': return connectionPanel({show,field});
    case 'lock-ask': return endSession();
    case 'import': return importBackup();
    case 'export':
      await exportBackup(state.data);
      return feedback('Backup prepared. Store it somewhere private.');
    case 'day': return visitsOn(id);
    case 'visit': return editVisit(id);
    case 'visit-on': return editVisit('',{date:id});
    case 'calendar': return calendar(find('visits',id));
    case 'note': return parseNote();
    case 'pick-date': return editVisit('',{date:id,title:'Follow-up visit',note:form.elements.source.value.trim()});
    case 'entry': return editEntry(id);
    case 'read': return readEntry(id);
    case 'task': return editTask(id);
    case 'question': return editTask(id,true);
    case 'remove-visits': return removeItem('visits',id);
    case 'remove-entries': return removeItem('entries',id);
    case 'remove-tasks': return removeItem('tasks',id);
    case 'idea': {
      const ideas=state.data.birth?afterBirthIdeas:upcomingIdeas;
      const text=ideas[Number(id)][1];
      if (!state.data.tasks.some(item=>item.text===text)) {
        saveItem('tasks','',{text,done:false});
        toast('Added to the family checklist.');
      }
      return;
    }
    case 'copy': {
      const field=form.elements.text;
      try {await navigator.clipboard.writeText(field.value);feedback('Message copied.');}
      catch {field.focus();field.select();feedback('Choose Copy to copy the selected message.');}
      return;
    }
    case 'filter':
      for (const option of $('.filters').children) option.setAttribute('aria-pressed',String(option===button));
      return filterGuide();
    case 'browse': return browseWeek(Number(id));
    case 'week': return explore(Number(id));
  }
}

document.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]');
  if (action && !saving) {
    act(action.dataset.action,action.dataset.id||'',action).catch(error=>feedback(error.message));
  }
  const skip=event.target.closest('.skip');
  if (skip) {
    event.preventDefault();
    content.focus();
  }
});
document.addEventListener('input',event=>{
  if (event.target.id==='search') filterGuide();
  if (event.target.name==='source' && $('#matches')) $('#matches').replaceChildren();
  if (event.target.id==='week-slider') {
    // Keep the in-use range in place while a finger is dragging it.
    const input=event.target;
    const container=document.createElement('div');
    container.innerHTML=weekDetail(state.data,Number(input.value));
    for (const target of ['.week-head','.week-date','.illustration','.week-explorer h3','.week-explorer h3 + p','.week-notes','.source']) {
      $('#fields '+target).replaceWith(container.querySelector(target).cloneNode(true));
    }
  }
});
document.addEventListener('change',event=>{
  const input=event.target;
  if (input.name==='photo' && form.elements.clearPhoto) {
    form.elements.clearPhoto.checked=false;
    form.elements.clearPhoto.disabled=!!input.files.length;
  }
  if (input.matches('[data-task]')) {
    const id=input.dataset.task;
    try {
      update(data=>{data.tasks.find(item=>item.id===id).done=input.checked;});
      const next=Array.from(content.querySelectorAll('[data-task]')).find(other=>other.dataset.task===id);
      if (next) next.focus({preventScroll:true});
      else toast('Task completed. Find it in Plan.');
    } catch(error) {input.checked=!input.checked;feedback(error.message);}
  }
});
bindAsk({getData:()=>state.data,render,toast,saveQuestion:text=>editTask('',true,text),openConnection:()=>connectionPanel({show,field})});
render();
