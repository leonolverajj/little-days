import {starter} from './family.js?v=2';

export const storageKey = 'little-days-handbook-v1';
const DAY = 86_400_000;
const pad = n => String(n).padStart(2,'0');
export const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
export const clone = obj => JSON.parse(JSON.stringify(obj));

export function today(date = new Date()) {
  return [date.getFullYear(), pad(date.getMonth()+1), pad(date.getDate())].join('-');
}
export const dayNumber = value => Date.parse(value+'T00:00:00Z') / DAY;
export const shift = (date, days) => new Date((dayNumber(date)+days)*DAY).toISOString().slice(0,10);
export function format(value, options = { month:'long', day:'numeric', year:'numeric' }) {
  return new Date(value+'T12:00:00').toLocaleDateString('en-US',options);
}
export const shortDate = date => format(date,{month:'short',day:'numeric'});
export function addMonths(date, months) {
  const last = new Date(date+'T00:00:00Z');
  const day = last.getUTCDate();
  last.setUTCMonth(last.getUTCMonth()+months+1,0);
  last.setUTCDate(Math.min(last.getUTCDate(),day));
  return last.toISOString().slice(0,10);
}
export function validDate(value) {
  return typeof value === 'string' && /^(19|20)\d\d-\d\d-\d\d$/.test(value)
    && Number.isFinite(dayNumber(value)) && shift(value,0)===value;
}
export function gestation(due, date=today()) {
  if (!due) return null;
  const remaining = dayNumber(due)-dayNumber(date);
  const days = 280-remaining;
  const week = Math.floor(days/7);
  const trimester = week < 14 ? 'First' : week < 28 ? 'Second' : 'Third';
  return {remaining, days, week, extra:days%7, trimester};
}
export const byDate = (a,b) => a.date.localeCompare(b.date)
  || (a.time && b.time ? a.time.localeCompare(b.time) : 0);
export function formatTime(value) {
  if (!value) return '';
  const [hours,minutes] = value.split(':');
  return `${Number(hours)%12 || 12}:${minutes} ${Number(hours)<12?'AM':'PM'}`;
}

const isText = (value,length) => typeof value === 'string' && value.length <= length;
const nonempty = (value,length) => isText(value,length) && !!value.trim();
const validPhoto = value => value === '' || value === './first-look.jpg'
  || (isText(value,950000) && /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(value));
function validList(list, check) {
  return Array.isArray(list) && list.length <= 2500
    && list.every(item => item && nonempty(item.id,100) && check(item))
    && new Set(list.map(item=>item.id)).size === list.length;
}
export function valid(data) {
  return data && data.version === 1 && isText(data.name,50)
    && (data.due==='' || validDate(data.due))
    && (data.birth==='' || (validDate(data.birth) && data.birth<=today()))
    && validList(data.visits, item => validDate(item.date) && nonempty(item.title,120)
      && isText(item.note,4000) && typeof item.reviewed==='boolean'
      && (item.time===undefined || item.time==='' || (typeof item.time==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time))))
    && validList(data.tasks, item => nonempty(item.text,500) && typeof item.done==='boolean')
    && validList(data.entries, item => validDate(item.date) && nonempty(item.title,120)
      && isText(item.body,6000) && validPhoto(item.photo));
}

// Migrate only the original prefilled records. A moved, removed or edited visit stays that way.
export function upgrade(saved, wasPersonalized = true) {
  if (!valid(saved)) throw Error('Choose a valid Little Days backup.');
  if (saved.revision === 2) return saved;
  const state = clone(saved);
  if (!wasPersonalized && !state.due && !state.birth) {
    state.due = starter.due;
    for (const group of ['visits','tasks','entries']) {
      const existing = new Set(state[group].map(item => item.id));
      state[group].push(...clone(starter[group]).filter(item => !existing.has(item.id)));
    }
  }
  const jan = state.visits.find(item=>item.id==='jan');
  if (jan && jan.date==='2027-01-08' && jan.title==='Ultrasound & blood work') {
    const original = jan.note === 'The 10- and 12-week visits were combined around the trip to Italy. Check the time and location in the patient portal.';
    if (original) {
      jan.title='Ultrasound';
      jan.note=starter.visits[0].note;
    }
    jan.reviewed = true;
    jan.source = 'summary';
    if (!state.visits.some(item=>item.id==='jan-ob' || (item.id!=='jan' && item.date===jan.date))) {
      state.visits.splice(state.visits.indexOf(jan)+1,0,clone(starter.visits[1]));
    }
  }
  const feb = state.visits.find(item=>item.id==='feb');
  if (feb && feb.date==='2027-02-05' && feb.title==='16-week prenatal visit') {
    if (feb.note==='The second follow-up was booked at the first visit. Check the appointment time in the portal.') {
      feb.note = starter.visits[2].note;
    }
    feb.reviewed = true;
    feb.source = 'summary';
  }
  const originals = {
    portal:'Check the visit summary in the patient portal.',
    cost:'Ask about coverage and out-of-pocket costs for the screening tests.',
    letter:'Ask the school what translation it needs for the due-date letter.',
    hospital:'Ask the clinic when to register at Sibley Memorial Hospital.'
  };
  for (const task of state.tasks) {
    if (!task.done && task.text===originals[task.id]) {
      task.text=starter.tasks.find(item=>item.id===task.id).text;
    }
  }
  state.revision = 2;
  return state;
}

export function readState() {
  try {
    const previous = localStorage.getItem(storageKey);
    if (!previous) return {data:clone(starter),raw:null};
    const data = upgrade(JSON.parse(previous), !!localStorage.getItem('little-days-family-loaded-v1'));
    return {data,raw:previous};
  } catch {
    return {data:clone(starter),raw:null,warning:'Your saved data could not be opened. You’re viewing the original handbook. Try another browser or restore a backup.'};
  }
}
export function persist(next, current, replace = false) {
  if (!valid(next)) throw Error('Check the dates and complete the required fields.');
  const raw = JSON.stringify(next);
  let disk;
  try { disk = localStorage.getItem(storageKey); }
  catch { throw Error('Allow this site to save data in your browser, then try again.'); }
  if (!replace && (current.warning || disk!==current.raw)) {
    throw Error('The saved handbook changed. Refresh the page before editing again.');
  }
  try { localStorage.setItem(storageKey,raw); }
  catch { throw Error('This browser is out of space. Export a backup and try a smaller photo.'); }
  return {data:next,raw};
}

export function download(blob, name) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export async function photoData(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1,1080/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(image.naturalWidth*scale));
    canvas.height = Math.max(1,Math.round(image.naturalHeight*scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    const result = canvas.toDataURL('image/jpeg',.76);
    if (!validPhoto(result)) throw Error();
    return result;
  } catch { throw Error('Try a smaller JPEG or PNG photo.'); }
  finally { URL.revokeObjectURL(url); }
}
export async function exportBackup(data) {
  const backup = clone(data);
  for (const entry of backup.entries) {
    if (entry.photo!=='./first-look.jpg') continue;
    const response = await fetch(entry.photo);
    if (!response.ok) throw Error('The scan could not be included. Try again when connected.');
    entry.photo = await photoData(await response.blob());
  }
  download(new Blob([JSON.stringify(backup)],{type:'application/json'}),`little-days-${today()}.json`);
}

const icsEscape = text => text.replace(/\\/g,'\\\\').replace(/\r?\n|\r/g,'\\n').replace(/[,;]/g,'\\$&');
function fold(text) {
  const parts = [];
  let line = '';
  const encoder = new TextEncoder();
  for (const letter of text) {
    if (encoder.encode(line+letter).length>74) {
      parts.push(line);
      line=' ';
    }
    line+=letter;
  }
  return [...parts,line].join('\r\n');
}
export function calendar(visit) {
  const day = visit.date.replaceAll('-','');
  const stamp = new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const when = visit.time
    ? [`DTSTART:${day}T${visit.time.replace(':','')}00`]
    : ['DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+shift(visit.date,1).replaceAll('-',''),'TRANSP:TRANSPARENT'];
  const text = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Little Days//Calendar//EN',
    'BEGIN:VEVENT','UID:little-days-'+icsEscape(visit.id)+'@leonolverajj.github.io','DTSTAMP:'+stamp,
    ...when,'CLASS:PRIVATE','SUMMARY:'+icsEscape(visit.title),'END:VEVENT','END:VCALENDAR'];
  download(new Blob([text.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}),`little-days-${day}.ics`);
}

// Find full English, US numeric and ISO dates in pasted text. Confirmation is always manual.
const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
export function appointmentDates(text) {
  const pattern = /\b(?:(20\d{2})-(\d{2})-(\d{2})|(\d{1,2})\/(\d{1,2})\/(20\d{2})|(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d{2}))\b/gi;
  const dates = new Set();
  for (const match of text.matchAll(pattern)) {
    const [,y,m,d,usMonth,usDay,usYear,name,num,year] = match;
    const month = m || usMonth || months.indexOf(name.toLowerCase().slice(0,3))+1;
    const date = [y||usYear||year,pad(month),pad(d||usDay||num)].join('-');
    if (validDate(date)) dates.add(date);
  }
  return [...dates];
}

