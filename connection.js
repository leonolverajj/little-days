// A family session lives in memory only. Neither the access code nor an OpenAI key belongs in browser storage.
const savedHostKey='little-days-ask-endpoint-v1';
let connection,expires,activeRequest;
export function lock() {
  activeRequest?.abort();
  activeRequest=null;
  clearTimeout(expires);
  connection=null;
}
export function connected() {return Boolean(connection);}
export function recentHost() {
  try {return localStorage.getItem(savedHostKey)||'';} catch {return '';}
}
function remember(connection) {
  clearTimeout(expires);
  expires=setTimeout(lock,15*60*1000);
  try {localStorage.setItem(savedHostKey,connection.origin);} catch {}
}
function verifyAddress(url) {
  const address=url.trim().replace(/\/$/,'');
  if (!/^https:\/\/little-days-ask\.[a-z0-9-]+\.workers\.dev$/.test(address)) {
    throw Error('Enter the HTTPS address of your own little-days-ask Worker, without a path.');
  }
  return address;
}
async function send(session,route,data) {
  if(activeRequest) throw Error('A request is already in progress.');
  const control=new AbortController();
  activeRequest=control;
  const timer=setTimeout(()=>control.abort(),45000);
  try {
    const response=await fetch(session.origin+'/'+route,{
      method:'POST',redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
      signal:control.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.code},
      body:JSON.stringify(data)
    });
    if (response.status===401 || response.status===403) {
      lock();
      throw Error('The family access code was rejected. Check it with the owner of the Worker.');
    }
    if (response.status===429) throw Error('The question or search limit has been reached. Try again later, or use the handbook.');
    if (!response.ok) throw Error('The private connection is unavailable. You can still ask the handbook.');
    return await response.json();
  } catch(error) {
    if(error.name==='AbortError') throw Error('The request was interrupted. The service may already have received it.');
    if(error instanceof TypeError || error instanceof SyntaxError) throw Error('Couldn’t connect. Check the Worker address and try again.');
    throw error;
  } finally {
    clearTimeout(timer);
    if(activeRequest===control) activeRequest=null;
  }
}
export async function unlock(url,code) {
  const origin=verifyAddress(url);
  if (/^sk-/i.test(code)) throw Error('Never enter an OpenAI API key here. Use the separate family access code.');
  if (!/^[a-zA-Z0-9_-]{24,128}$/.test(code)) throw Error('Use the separate family access code set up on your Worker.');
  const session={origin,code};
  const result=await send(session,'connect',{});
  if (result.service!=='Little Days' || result.ready!==true) throw Error('This Worker is not ready for Little Days.');
  connection=session;
  remember(session);
}
const allowed=['dc.gov','hopkinsmedicine.org','cdc.gov','nih.gov','acog.org','nhs.uk','fda.gov','healthcare.gov'];
export function trustedURL(value) {
  try {
    const url=new URL(value);
    if (url.protocol!=='https:'||url.username||url.password||url.port) return '';
    return allowed.some(host=>url.hostname===host || url.hostname.endsWith('.'+host))?url.href:'';
  } catch {return '';}
}
export async function askOnline(question,week,search) {
  if(!connection) throw Error('Your connection has locked. Reconnect in Settings or use the handbook.');
  const result=await send(connection,'ask',{question,week,search});
  if (!connection) throw Error('Your connection has locked.');
  remember(connection);
  if(result.unverified) return {title:'No verified source found',body:'The search didn’t return a link from the selected official sites. Try a more specific question or check the Guide.',source:'OpenAI · Official site search',links:[{label:'Browse guide',href:'#guide'}]};
  if (!Array.isArray(result.parts) || !result.parts.length || result.parts.length>90) throw Error('The answer couldn’t be displayed.');
  const parts=result.parts.map(part=>{
    if(typeof part?.text!=='string') throw Error('The answer couldn’t be displayed.');
    return {text:part.text.slice(0,8000),href:trustedURL(part.href)};
  });
  if(search&&!parts.some(part=>part.href)) throw Error('The answer did not include a verified official source.');
  return {title:search?'From official sites':'OpenAI response',source:'AI-generated · Check with your care team',parts};
}
