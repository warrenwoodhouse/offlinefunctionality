/* Optional online/offline pill. Add <div id="offline-status"></div> */
(function(){const el=document.getElementById('offline-status');if(!el)return;function render(){el.textContent=navigator.onLine?'Online':'Offline — saved pages still work';el.dataset.online=String(navigator.onLine)}window.addEventListener('online',render);window.addEventListener('offline',render);render()})();
