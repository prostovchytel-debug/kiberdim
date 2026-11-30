import {DRIVE_API_KEY} from './drive-player-config.js';
import {refreshVideoPolicy,acceptVideoPolicy} from './video-policy.js';
const links=[
 ['Статистика API','https://console.cloud.google.com/apis/api/drive.googleapis.com/metrics?project=kiberdim'],
 ['Квоти та ліміти','https://console.cloud.google.com/apis/api/drive.googleapis.com/quotas?project=kiberdim'],
 ['Політики сповіщень','https://console.cloud.google.com/monitoring/alerting?project=kiberdim'],
 ['API-ключі та обмеження','https://console.cloud.google.com/apis/credentials?project=kiberdim'],
 ['Платіжний акаунт','https://console.cloud.google.com/billing?project=kiberdim']
];
export function securityMarkup(){return `<section class="panel kd-security" aria-labelledby="kd-security-title"><span class="eyebrow">АДМІНІСТРУВАННЯ</span><h2 id="kd-security-title">Безпека та моніторинг</h2><p class="small">Централізоване керування відеомодулем КіберДому.</p><div id="kd-video-admin" aria-live="polite"><p class="small">Завантаження налаштувань…</p></div><div class="kd-security-links"><h3>Google Cloud · KiberDim</h3><p class="small">Квоти, витрати та стан політик перевіряються в Google Cloud. Дані не зчитуються автоматично.</p>${links.map(([name,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} <span aria-hidden="true">↗</span></a>`).join('')}</div><p class="small kd-security-note"><b>Важливо:</b> аварійне вимкнення змінює поведінку КіберДому, але не відкликає браузерний API-ключ. У разі зловживання відкличте або вимкніть ключ у Google Cloud. Відеофайли залишаються на Google Drive.</p></section>`;}
export function securityStatus(value,configured){
 if(!value)return {label:'Стан невідомий',detail:'Не вдалося прочитати налаштування. Плеєр використовує резервний режим.',tone:'unknown'};
 if(!value.enabled)return {label:'Вимкнено',detail:'Використовується стандартний переглядач Google Drive.',tone:'off'};
 if(!configured)return {label:'Ключ не налаштовано',detail:'Власний плеєр дозволений, але в цій збірці немає ключа.',tone:'unknown'};
 return {label:'Увімкнено',detail:'Ключ присутній у збірці. Це не підтверджує працездатність Google API чи конкретного відео.',tone:'on'};
}
export async function mountSecurity(api,toast){
 const box=document.getElementById('kd-video-admin');if(!box)return;
 let value=null,busy=true;
 const configured=/^[-\w]{20,200}$/.test(DRIVE_API_KEY);
 const paint=()=>{
  if(!box.isConnected)return;
  const info=securityStatus(value,configured),date=value?.updatedAt?new Date(value.updatedAt):null;
  box.innerHTML=`<div class="kd-security-status"><div><strong>КіберДім Player</strong><p class="small">${info.detail}</p></div><span class="kd-security-state ${info.tone}">${info.label}</span></div><dl class="kd-security-facts"><div><dt>Конфігурація ключа</dt><dd>${configured?'Присутній у збірці':'Відсутній'}</dd></div><div><dt>Резервний переглядач</dt><dd>Завжди доступний як варіант</dd></div><div><dt>Остання зміна</dt><dd>${date&&Number.isFinite(date.getTime())?date.toLocaleString('uk-UA'):'—'}</dd></div></dl><div class="kd-security-actions"><button type="button" data-video-admin="toggle" class="${value?.enabled?'outline danger':'primary'}" ${busy||!value?'disabled':''}>${value?.enabled?'Аварійно вимкнути плеєр':'Увімкнути плеєр'}</button><button type="button" data-video-admin="refresh" class="outline" ${busy?'disabled':''}>Оновити стан</button></div><p class="small">Зміни застосовуються при відкритті матеріалу, перед запуском відео та при періодичній перевірці відкритої сторінки (приблизно щохвилини, якщо браузер не призупинив її).</p>`;
 };
 box.onclick=async e=>{
  const button=e.target.closest('[data-video-admin]');if(!button||busy)return;
  if(button.dataset.videoAdmin==='toggle'&&(!value||!confirm(value.enabled?'Вимкнути КіберДім Player для всіх користувачів? Відео залишаться доступними через Google Drive за наявності дозволів.':'Знову дозволити КіберДім Player для всіх користувачів?')))return;
  busy=true;paint();
  try{if(button.dataset.videoAdmin==='toggle'){value=acceptVideoPolicy(await api('videoSettingsUpdate',{enabled:!value.enabled}));toast(value.enabled?'Власний плеєр увімкнено.':'Власний плеєр вимкнено для всіх.');}else value=await refreshVideoPolicy(api);}
  catch(err){toast(err.message);value=await refreshVideoPolicy(api);}
  finally{busy=false;paint();}
 };
 value=await refreshVideoPolicy(api);busy=false;paint();
}
