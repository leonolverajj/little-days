import {icon} from './icons.js?v=2';
import {escapeText as e,btn} from './views.js?v=2';
import {gestation} from './handbook.js?v=2';
import {answerLocally,urgentMatch,urgentAnswer} from './answers.js?v=3';
import {connected,unlock,lock,askOnline,recentHost} from './connection.js?v=3';

let history=[];
let mode='local';
let working=false;
let config;
let ticket=0;
const $=selector=>document.querySelector(selector);
const LIMIT=6;

function examples(data) {
  const questions=[
    ['calendar','When is our next visit?'],
    ['leaf',data.birth?'How old is our baby?':'How big is the baby this week?'],
    ['list','What should we ask at the next visit?'],
    ['cup',data.birth?'How do we get a DC birth certificate?':'What helps with morning sickness?'],
    ['home',data.birth?'When is the first birthday?':'When do we register at Sibley?']
  ];
  return questions.map(([glyph,label])=>`<button type="button" class="suggestion" data-example="${e(label)}"><span class="topic-art">${icon(glyph)}</span><span>${e(label)}</span>${icon('right')}</button>`).join('');
}
const actionLink = item => {
  if (item.href) return `<a class="text-button" href="${e(item.href)}" ${item.href.startsWith('#')?'':'target="_blank" rel="noopener noreferrer"'}>${e(item.label)} ${icon(item.href.startsWith('#')?'arrow':'diagonal')}</a>`;
  return btn(item.label,item.action,item.id,'text-button','arrow');
};
function responseView({answer,question,online},i) {
  const {title,detail,body,items,links,parts,source}=answer;
  const topic=answer.kind==='urgent'?'urgent-reply':'';
  const copy=parts?.map(part=>part.href?`<a class="citation" href="${e(part.href)}" target="_blank" rel="noopener noreferrer">${e(part.text)} ${icon('diagonal')}</a>`:e(part.text)).join('');
  return `<article class="reply ${topic}">
    <div class="asked">${e(question)}</div>
    <div class="answer">
      <div class="tag">${icon(online?'stars':'book')} ${online?'OpenAI':'Handbook'}</div>
      <h2>${e(title)}</h2>
      ${detail?`<p class="answer-detail">${e(detail)}</p>`:''}
      ${body?`<p>${e(body)}</p>`:''}
      ${copy?`<p class="prose">${copy}</p>`:''}
      ${items?.length?`<ul>${items.map(item=>`<li>${e(item)}</li>`).join('')}</ul>`:''}
      <small>${e(source)}</small>
      <div class="answer-links">${(links||[]).map(actionLink).join('')}</div>
      ${!topic?`<button class="save-question" data-save-ask="${i}">${icon('plus')}Save question to checklist</button>`:''}
    </div>
  </article>`;
}
function historyView() {
  return history.length?`${responseView(history[0],0)}
    ${history.length>1?`<details class="past-answers"><summary>Earlier questions (${history.length-1}) ${icon('down')}</summary>${history.slice(1).map((item,i)=>responseView(item,i+1)).join('')}</details>`:''}
    <div class="session-tools"><small>Clears on reload</small><button data-ask="clear" class="text-button">Clear questions</button></div>`:'';
}

function choiceChips() {
  return connected()?`<div class="ask-switch" aria-label="Answer source">
    <button data-ask="local" aria-pressed="${mode==='local'}">${icon('book')}Handbook</button>
    <button data-ask="online" aria-pressed="${mode==='online'}">${icon('stars')}OpenAI</button>
  </div>`:`<div class="tag">${icon('book')}From your handbook</div>`;
}

export function askPage(data) {
  if (!connected()) mode='local';
  const week=!data.birth?gestation(data.due)?.week:null;
  const local=mode==='local';
  return `<div class="page-title ask-title">
    <div><h1>Ask Little Days ${icon('stars')}</h1>
    <p>Find an answer in your plan, weekly guide or clinic notes.</p></div>
    <button class="ask-help" data-action="urgent">${icon('alert')}When to get urgent help</button>
  </div>
  <div class="ask-layout">
    <div class="ask-main">
      <div class="composer">
        ${choiceChips()}
        <form id="ask-form" autocomplete="off">
          <label class="visually-hidden" for="ask-text">Your question</label>
          <textarea id="ask-text" required rows="3" maxlength="500" placeholder="${local?'What’s planned for our next visit?':'Ask a general question without identifying details…'}"></textarea>
          ${!local?`<div class="options">
            ${week>=4 && week<=42?`<label class="check"><input type="checkbox" id="include-week"><span>Include week ${week}</span></label>`:''}
            <label class="check"><input type="checkbox" id="live-search"><span>Search official sites</span></label>
          </div>
          <p class="hint">Sends this question and any selected week through your Worker to OpenAI. Web search can share a query with search providers. API charges apply.</p>`:''}
          <div class="ask-submit">
            <span>${icon(local?'phone':'stars')} ${local?'Only on this device':'One question at a time'}</span>
            <button class="primary" type="submit" ${working?'disabled':''}>${working?'Asking…':local?'Ask':'Ask OpenAI'} ${icon('arrow')}</button>
          </div>
        </form>
        <p class="ask-message" id="ask-message" role="status"></p>
      </div>
      <div id="answers" tabindex="-1" aria-live="polite">${historyView()}</div>
    </div>
    <aside class="ask-side">
      <section class="sheet prompts"><h2>Try a question</h2>${examples(data)}</section>
      <details class="sheet understand">
        <summary>How answers work ${icon('down')}</summary>
        <p>The handbook matches words and dates to your saved plan, weekly guide and clinic topics. It uses this browser and can miss questions or match the wrong topic. Check the source before relying on an answer.</p>
        <p>For personal medical decisions, contact your care team. In an emergency, call local emergency services.</p>
        <p>Up to six recent questions are kept in this tab until you clear or reload it. Saving a question puts it on your checklist.</p>
        ${connected()?btn('Lock OpenAI','lock-ask','','text-button','settings'):btn('Optional OpenAI connection','connect-ask','','text-button','settings')}
      </details>
    </aside>
  </div>`;
}

export function connectionPanel({show,field}) {
  if (connected()) {
    return show('OpenAI is connected',`<p>The handbook is the default. Select OpenAI in Ask to send a single question. Your journal, visits, photos, name and previous questions aren’t included automatically.</p>
    <p class="hint">The connection locks after 15 minutes without an API request or when you reload this tab.</p>`,'',null,btn('Lock OpenAI','lock-ask','','primary'));
  }
  show('Optional OpenAI connection',
    `<p>Ask works locally without an account. To use OpenAI, connect your own Little Days backend. This sends the access code to that address to check it.</p>`
    +field('endpoint','Your Cloudflare Worker address',recentHost(),'url','required autocomplete="off" placeholder="https://little-days-ask.example.workers.dev"')
    +field('access','Family access code','','password','required autocomplete="off" maxlength="128"')
    +`<p class="hint">Never enter an OpenAI API key here. It belongs in your Worker’s secrets. The separate family code stays in memory for this session. This browser remembers the Worker address.</p>
    <p class="hint">API requests can incur charges. Connecting checks your access without sending a question to OpenAI.</p>`,
    'Connect',async f=>{
      await unlock(f.get('endpoint'),f.get('access'));
      mode='local';
      if(location.hash==='#ask') config.render();
      else location.hash='ask';
      return 'Connected. Choose OpenAI in Ask to send a question.';
    });
}
export function endSession() {
  lock();
  ticket++;
  working=false;
  mode='local';
  history=history.filter(item=>!item.online);
  if($('#modal').open) $('#modal').close();
  if(location.hash==='#ask') config.render();
  config.toast('OpenAI is locked.');
}

async function submitQuestion() {
  const input=$('#ask-text');
  const question=input?.value.trim();
  if(!input||working) return;
  if (!question) {$('#ask-message').textContent='Write a question first.';input.focus();return;}
  const number=++ticket;
  const native=urgentMatch(question);
  const online=mode==='online'&&!native;
  const data=config.getData();
  const checked=$('#include-week')?.checked;
  const week=checked&&!data.birth?gestation(data.due)?.week:null;
  const search=Boolean($('#live-search')?.checked);
  working=true;
  const submit=$('#ask-form [type=submit]');
  const message=$('#ask-message');
  message.textContent=online?'Waiting for a response…':'';
  submit.disabled=true;
  try {
    const answer=online?await askOnline(question,week,search)
      :native?urgentAnswer():answerLocally(data,question,history.find(item=>!item.online)?.answer);
    if (number!==ticket) return;
    history=[{answer,question,online},...history].slice(0,LIMIT);
    if (!$('#answers')) return;
    if ($('#ask-text').value.trim()===question) $('#ask-text').value='';
    message.textContent='';
    $('#answers').innerHTML=historyView();
    $('#ask-text').blur();
    $('#answers').focus({preventScroll:true});
    $('#answers').scrollIntoView({behavior:'instant',block:'nearest'});
    if($('#include-week')) $('#include-week').checked=false;
    if($('#live-search')) $('#live-search').checked=false;
  } catch(error) {
    if (number===ticket && message.isConnected) message.textContent=error.message;
  } finally {
    if (number===ticket) {
      working=false;
      const button=$('#ask-form [type=submit]');
      if(button) {
        button.disabled=false;
        button.innerHTML=(mode==='online'?'Ask OpenAI':'Ask')+' '+icon('arrow');
      }
    }
  }
}

export function bindAsk(env) {
  config=env;
  document.addEventListener('submit',event=>{
    if(event.target.id!=='ask-form') return;
    event.preventDefault();
    submitQuestion();
  });
  document.addEventListener('keydown',event=>{
    if(event.target.id==='ask-text'&&event.key==='Enter'&&!event.isComposing&&!event.shiftKey&&mode==='local') {
      event.preventDefault();
      submitQuestion();
    }
  });
  document.addEventListener('click',event=>{
    const el=event.target.closest('[data-example],[data-ask],[data-save-ask]');
    if (!el||working) return;
    const {example,ask,saveAsk}=el.dataset;
    const input=$('#ask-text');
    if(!input) return;
    if (example) {
      input.value=example;
      if (mode==='local') submitQuestion();
      else input.focus();
    } else if (saveAsk!==undefined) {
      config.saveQuestion(history[Number(saveAsk)].question);
    } else if(ask==='clear') {
      history=[];
      $('#answers').replaceChildren();
      input.value='';
      $('#ask-message').textContent='';
      input.focus({preventScroll:true});
      input.scrollIntoView({block:'center'});
    } else if(ask==='local'||ask==='online') {
      if (ask==='online'&&!connected()) {config.openConnection();return;}
      const draft=input.value;
      mode=ask;
      config.render();
      $('#ask-text').value=draft;
    }
  });
}
