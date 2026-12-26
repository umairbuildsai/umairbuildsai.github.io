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
    bar.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#141416;color:#F4F2EE;border:1px solid #333338;border-top:3px solid #E10600;border-radius:14px;padding:18px 20px;font-family:Archivo,Arial,sans-serif;font-size:14px;line-height:1.55;box-shadow:0 18px 50px rgba(0,0,0,.55)';
    bar.innerHTML='<strong style="display:block;font-size:15px;margin-bottom:6px">Cookies on this site</strong>'
      +'We use Google Analytics cookies to see which pages help visitors. They only load if you accept. Essential storage remembers this choice and your theme. '
      +'<a href="/privacy/" style="color:#FF8A80">Privacy Policy</a>'
      +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">'
      +'<button type="button" id="ubaCookieAccept" style="background:#E10600;color:#fff;border:0;border-radius:9px;padding:11px 22px;font-weight:700;font-size:14px;cursor:pointer;min-height:44px">Accept analytics</button>'
      +'<button type="button" id="ubaCookieReject" style="background:transparent;color:#F4F2EE;border:1px solid #55555c;border-radius:9px;padding:11px 22px;font-weight:700;font-size:14px;cursor:pointer;min-height:44px">Reject</button>'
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
