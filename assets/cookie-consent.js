/* Umair Builds AI — cookie consent. Analytics only loads after Accept. */
(function(){
  var KEY='uba-cookie-consent';
  function choice(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function save(v){try{localStorage.setItem(KEY,v);}catch(e){}}
  function loadGA(){
    if(window.__ubaGALoaded)return;window.__ubaGALoaded=true;
    window.dataLayer=window.dataLayer||[];
    function gtag(){dataLayer.push(arguments);}
    window.gtag=window.gtag||gtag;
    gtag('consent','update',{analytics_storage:'granted'});
    gtag('js',new Date());gtag('config','G-0ZQ4Z7KLER');
    var s=document.createElement('script');s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id=G-0ZQ4Z7KLER';
    document.head.appendChild(s);
  }
  window.ubaCookieSettings=function(){save('');show(true);};
  function show(force){
    if(document.getElementById('ubaCookie'))return;
    var bar=document.createElement('div');
    bar.id='ubaCookie';bar.setAttribute('role','dialog');
    bar.setAttribute('aria-label','Cookie consent');
    var mob=window.innerWidth<=640;
    bar.style.cssText=mob
      ?'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:#141416;color:#F4F2EE;border:1px solid #333338;border-top:3px solid #FB923C;border-radius:12px;padding:10px 12px;font-family:Archivo,Arial,sans-serif;font-size:12.5px;line-height:1.4;box-shadow:0 18px 50px rgba(0,0,0,.55)'
      :'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:480px;margin:0 auto;background:#141416;color:#F4F2EE;border:1px solid #333338;border-top:3px solid #FB923C;border-radius:14px;padding:14px 16px;font-family:Archivo,Arial,sans-serif;font-size:13.5px;line-height:1.5;box-shadow:0 18px 50px rgba(0,0,0,.55)';
    bar.innerHTML='<strong style="display:block;font-size:'+(mob?'13px':'15px')+';margin-bottom:'+(mob?'2px':'6px')+'">Cookies on this site</strong>'
      +(mob?'Analytics cookies only if you accept. ':'Google Analytics cookies only load if you accept. Essential storage remembers this choice and your theme. ')
      +'<a href="/privacy/" style="color:#FF8A80">Privacy Policy</a>'
      +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">'
      +'<button type="button" id="ubaCookieAccept" style="background:#FB923C;color:#04201E;border:0;border-radius:9px;padding:10px 14px;font-weight:700;font-size:14px;cursor:pointer;min-height:44px;flex:1">Accept analytics</button>'
      +'<button type="button" id="ubaCookieReject" style="background:transparent;color:#F4F2EE;border:1px solid #55555c;border-radius:9px;padding:10px 14px;font-weight:700;font-size:14px;cursor:pointer;min-height:44px;flex:1">Reject</button>'
      +'</div>';
    document.body.appendChild(bar);
    document.getElementById('ubaCookieAccept').addEventListener('click',function(){save('accepted');bar.remove();loadGA();});
    document.getElementById('ubaCookieReject').addEventListener('click',function(){save('rejected');bar.remove();});
  }
  function init(){
    var c=choice();
    if(c==='accepted'){loadGA();}
    else if(c!=='rejected'){show(false);}
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init);}else{init();}
})();
