(() => {
  'use strict';
  const KEY = 'bani_cfg';
  const DEFAULT = {v:7,c:'#D7263D',c2:'#1C1C22',c3:'#FFB020',bg:'#FFFFFF'};
  const presets = [
    {name:'قرمز کلاسیک',c:'#D7263D',c2:'#1C1C22',c3:'#FFB020',bg:'#FFFFFF'},
    {name:'آبی اقیانوسی',c:'#1E5EFF',c2:'#0B1F3A',c3:'#00C2A8',bg:'#F4F8FF'},
    {name:'سبز طبیعت',c:'#12805C',c2:'#14342B',c3:'#F2B705',bg:'#F6FBF8'},
    {name:'تیره و طلایی',c:'#C9A227',c2:'#0E0E10',c3:'#E85D75',bg:'#141416'},
    {name:'بنفش مدرن',c:'#7048E8',c2:'#241B4B',c3:'#FF7AB6',bg:'#FBF9FF'},
    {name:'نارنجی گرم',c:'#E8590C',c2:'#14213D',c3:'#2EC4B6',bg:'#FFF8F1'}
  ];
  const valid = v => /^#[0-9a-f]{6}$/i.test(String(v||''));
  function get(){try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return {...DEFAULT,...(x&&typeof x==='object'?x:{})}}catch{return {...DEFAULT}}}
  function hue(hex){const n=parseInt(hex.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,m=Math.max(r,g,b),d=m-Math.min(r,g,b);if(!d)return 0;const h=m===r?((g-b)/d)%6:m===g?(b-r)/d+2:(r-g)/d+4;return (h*60+360)%360}
  function lum(hex){const n=parseInt(hex.slice(1),16),a=[(n>>16)/255,(n>>8&255)/255,(n&255)/255].map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
  function apply(cfg=get()){
    const s=document.documentElement.style, dark=lum(cfg.bg)<.4;
    s.setProperty('--r',cfg.c);s.setProperty('--lh',Math.round(hue(cfg.c)-28)+'deg');s.setProperty('--r2',cfg.c2);s.setProperty('--r3',cfg.c3);s.setProperty('--bg',cfg.bg);s.setProperty('--ink',dark?'#f4f4f6':'#1c1c22');
    s.setProperty('--r2t',lum(cfg.c2)>.4?'#1c1c22':'#ffffff');s.setProperty('--r3t',lum(cfg.c3)>.4?'#1c1c22':'#ffffff');s.setProperty('--rt',lum(cfg.c)>.4?'#1c1c22':'#ffffff');s.setProperty('--line',`color-mix(in srgb,${dark?'#f4f4f6':'#1c1c22'} 14%,${cfg.bg})`);s.setProperty('--soft',`color-mix(in srgb,${cfg.c} 8%,${cfg.bg})`);
    s.setProperty('--ai-bg',valid(cfg.aiC)?cfg.aiC:cfg.c);s.setProperty('--ai-text',valid(cfg.aiText)?cfg.aiText:(lum(cfg.c)>.4?'#1c1c22':'#ffffff'));s.setProperty('--ai-head',valid(cfg.aiHead)?cfg.aiHead:cfg.c2);s.setProperty('--ai-head-text',lum(valid(cfg.aiHead)?cfg.aiHead:cfg.c2)>.4?'#1c1c22':'#ffffff');
  }
  function update(patch){const old=get(),next={...old,...patch,v:7};for(const k of ['c','c2','c3','bg'])if(!valid(next[k]))next[k]=DEFAULT[k];try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}apply(next);window.dispatchEvent(new CustomEvent('bani-theme-updated',{detail:next}));window.dispatchEvent(new CustomEvent('bani-theme-change',{detail:next}));return next}
  function setPreset(i){const p=presets[i];if(p)update(p)}
  function reset(){update(DEFAULT)}
  window.BaniTheme={get,apply,update,setPreset,reset,presets};
  apply();
  window.addEventListener('storage',e=>{if(e.key===KEY){apply();window.dispatchEvent(new CustomEvent('bani-theme-updated',{detail:get()}));window.dispatchEvent(new CustomEvent('bani-theme-change',{detail:get()}))}});
  function addStorePicker(){if(location.hash==='#admin'||location.pathname==='/admin'||location.pathname==='/admin.html'||location.pathname.startsWith('/admin/')||document.getElementById('baniStoreTheme'))return;const wrap=document.createElement('aside');wrap.id='baniStoreTheme';wrap.innerHTML=`<button type="button" id="baniThemeToggle" aria-expanded="false">🎨 تغییر تم</button><section id="baniThemeBox" hidden><b>تغییر ظاهر فروشگاه</b><div class="bani-theme-presets">${presets.map((p,i)=>`<button type="button" data-theme-preset="${i}" title="${p.name}" aria-label="${p.name}" style="background:linear-gradient(135deg,${p.c},${p.c2},${p.c3})"></button>`).join('')}</div><div class="bani-theme-fields">${[['c','رنگ اصلی'],['c2','رنگ سربرگ'],['c3','رنگ تأکیدی'],['bg','پس‌زمینه']].map(([k,n])=>`<label>${n}<input type="color" data-theme-color="${k}" value="${get()[k]}"></label>`).join('')}</div><small>این تنظیمات در پنل مدیریت نیز اعمال می‌شود.</small></section>`;
    const style=document.createElement('style');style.textContent='#baniStoreTheme{position:fixed;z-index:9998;left:14px;bottom:18px;font:13px Tahoma,Arial,sans-serif;color:var(--ink)}#baniThemeToggle{border:0;border-radius:24px;padding:11px 15px;background:var(--r);color:var(--rt);font:inherit;font-weight:bold;box-shadow:0 4px 18px #0003;cursor:pointer}#baniThemeBox{width:min(280px,calc(100vw - 28px));margin-bottom:8px;padding:13px;border:1px solid var(--line);border-radius:13px;background:var(--bg);color:var(--ink);box-shadow:0 8px 30px #0003}#baniThemeBox[hidden]{display:none}.bani-theme-presets{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:12px 0}.bani-theme-presets button{height:28px;border:1px solid #8888;border-radius:7px;cursor:pointer}.bani-theme-fields{display:grid;gap:8px}.bani-theme-fields label{display:flex;align-items:center;justify-content:space-between}.bani-theme-fields input{width:42px;height:28px;border:0;background:transparent}#baniThemeBox small{display:block;margin-top:10px;line-height:1.8}';document.head.appendChild(style);document.body.appendChild(wrap);
    const box=wrap.querySelector('#baniThemeBox');wrap.querySelector('#baniThemeToggle').addEventListener('click',()=>{box.hidden=!box.hidden;wrap.querySelector('#baniThemeToggle').setAttribute('aria-expanded',String(!box.hidden))});wrap.addEventListener('click',e=>{const p=e.target.closest('[data-theme-preset]');if(p)setPreset(Number(p.dataset.themePreset))});wrap.addEventListener('input',e=>{const k=e.target.dataset.themeColor;if(k)update({[k]:e.target.value})});window.addEventListener('bani-theme-updated',()=>{wrap.querySelectorAll('[data-theme-color]').forEach(i=>i.value=get()[i.dataset.themeColor])});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addStorePicker,{once:true});else addStorePicker();
})();
