/* offline copy for one page only */
var C='faqa-1';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET'||r.headers.has('range'))return;
 var nav=r.mode==='navigate',key=nav?u.origin+u.pathname:r.url;
 if(nav){e.respondWith(caches.open(C).then(function(c){return new Promise(function(ok){var done=0,t=setTimeout(function(){c.match(key).then(function(h){if(h&&!done){done=1;ok(h)}})},4000);
  fetch(r).then(function(p){clearTimeout(t);if(p.ok)c.put(key,p.clone());if(!done){done=1;ok(p)}}).catch(function(){clearTimeout(t);c.match(key).then(function(h){if(!done){done=1;ok(h||Response.error())}})})})}));return}
 if(/arcgisonline|\/webhook\//.test(u.href))return;
 e.respondWith(caches.open(C).then(function(c){return c.match(key).then(function(h){return h||fetch(r)})}))});
