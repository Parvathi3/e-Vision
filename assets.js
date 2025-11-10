
// Common helper JS for modals, CSV export, and storage
(function(){
  window.app = window.app || {};
  // mark loaded for CSS entrance animations
  if(document.readyState === 'complete' || document.readyState === 'interactive'){
    setTimeout(()=> document.body.classList.add('loaded'), 0);
  } else {
    window.addEventListener('DOMContentLoaded', ()=> document.body.classList.add('loaded'));
  }

  // Mobile nav toggle
  window.addEventListener('DOMContentLoaded', ()=>{
    const toggle = document.getElementById('menuToggle');
    const nav = document.querySelector('.header .nav');
    if(toggle && nav){
      toggle.addEventListener('click', ()=>{
        nav.classList.toggle('open');
      });
    }
  });
  function q(s, el=document){return el.querySelector(s)}
  function qa(s, el=document){return Array.from(el.querySelectorAll(s))}
  function showModal(title, message, okText='OK', okCb=null){
    let mb = q('#modalBackdrop'); mb.style.display='flex';
    q('#modalTitle').textContent = title;
    q('#modalMsg').textContent = message;
    const ok = q('#modalOk'); ok.textContent = okText;
    function cleanup(){
      ok.removeEventListener('click', onOk);
      q('#modalClose').removeEventListener('click', onClose);
      mb.style.display='none';
    }
    function onOk(){ if (okCb) okCb(); cleanup(); }
    function onClose(){ cleanup(); }
    ok.addEventListener('click', onOk);
    q('#modalClose').addEventListener('click', onClose);
  }
  app.showModal = showModal;

  // API base for auto-SMS backend (configure if different host/port)
  app.apiBase = window.APP_API_BASE || 'http://localhost:5050';

  // Notify via backend (Twilio). Returns true on success, false on failure
  app.notifySms = async function(to, message){
    try{
      const res = await fetch(app.apiBase + '/notify', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ to, message })
      });
      if(!res.ok) return false;
      const data = await res.json();
      return Boolean(data && data.ok);
    }catch(e){
      return false;
    }
  };

  // Email notification helper
  app.notifyEmail = async function(to, subject, message){
    try{
      const res = await fetch(app.apiBase + '/email', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ to, subject, message })
      });
      if(!res.ok) return false;
      const data = await res.json();
      return Boolean(data && data.ok);
    }catch(e){
      return false;
    }
  };

  // CSV export helper
  app.exportCsv = function(filename, headers, rows){
    const lines = [headers.join(',')].concat(rows.map(r=> headers.map(h=>`"${String(r[h]||'').replace(/"/g,'""')}"`).join(',')));
    const blob = new Blob([lines.join('\n')], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  // storage helpers
  app.store = {
    get(k, fallback){ try{ const v=localStorage.getItem(k); return v? JSON.parse(v): fallback }catch{return fallback} },
    set(k,v){ localStorage.setItem(k, JSON.stringify(v)) }
  };

  // Compute request stats from localStorage
  app.getRequestStats = function(){
    const list = app.store.get('ewm_requests', []) || [];
    const total = list.length;
    let solved = 0;
    let pending = 0;
    for(const r of list){
      if((r.status||'').toLowerCase() === 'acknowledged') solved += 1; else pending += 1;
    }
    return { total, pending, solved };
  };

  //asking password
   //const password = "Admin@123"//Password
  //const userInput = prompt("Enter Admin Password:");

  //if(userInput !== password){
    //alert("Access Denied!");
    //Window.location.href="index.html";

  //}
//!-->
let completedOrders = 0;

function updateDashboard() {
  // 🔹 Now look at #services instead of #orders
  const ordersTaken = document.querySelectorAll("#services tbody tr").length;
  const ordersCame = ordersTaken + completedOrders;

  document.getElementById("ordersCame").innerText = ordersCame;
  document.getElementById("ordersTaken").innerText = ordersTaken;
  document.getElementById("ordersCompleted").innerText = completedOrders;

  const max = Math.max(1, ordersCame);
  document.getElementById("barCame").style.width = (ordersCame / max * 100) + "%";
  document.getElementById("barCame").innerText = ordersCame;

  document.getElementById("barTaken").style.width = (ordersTaken / max * 100) + "%";
  document.getElementById("barTaken").innerText = ordersTaken;

  document.getElementById("barCompleted").style.width = (completedOrders / max * 100) + "%";
  document.getElementById("barCompleted").innerText = completedOrders;
}

function clearOrders() {
  const tbody = document.querySelector("#services tbody");
  const cleared = tbody.querySelectorAll("tr").length;
  completedOrders += cleared;
  tbody.innerHTML = "";
  updateDashboard();
}


})();