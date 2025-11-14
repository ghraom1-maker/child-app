// Snapchat-style local web app
const KEY = 'childapp_snap_v1';

function defaultState(){
  return {
    profile: {name: 'Alex', age: 12},
    stories: [
      {id:1, title:'Aventure', seen:false},
      {id:2, title:'Mon chat', seen:false},
      {id:3, title:'Dessin', seen:false},
      {id:4, title:'Jeu', seen:false}
    ],
    feed: [
      {id:1, author:'Mia', text:'Regarde mon snap !', time: Date.now()-3600*1000},
      {id:2, author:'Lina', text:'Joyeux dessin', time: Date.now()-1800*1000}
    ],
    chats: [
      {from:'Tom', text:'Salut !', time: Date.now()-400000}
    ]
  };
}

function load(){
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : defaultState();
}
function save(s){ localStorage.setItem(KEY, JSON.stringify(s)); }

let state = load();

document.addEventListener('DOMContentLoaded', ()=>{
  renderStories();
  renderFeed();
  setupButtons();
  renderChat();
  fillProfile();
});

function renderStories(){
  const el = document.getElementById('storiesRow');
  el.innerHTML = '';
  state.stories.forEach(s=>{
    const d = document.createElement('div');
    d.className = 'story';
    if(!s.seen) d.style.boxShadow = '0 8px 20px rgba(255,180,0,0.5)';
    d.textContent = s.title;
    d.onclick = ()=>{ openStory(s.id); };
    el.appendChild(d);
  });
}

function openStory(id){
  const s = state.stories.find(x=>x.id===id);
  if(!s) return;
  alert('Story: '+s.title+' (simulation)');
  s.seen = true; save(state); renderStories();
}

function renderFeed(){
  const el = document.getElementById('feed');
  el.innerHTML = '';
  state.feed.slice().reverse().forEach(p=>{
    const item = document.createElement('div'); item.className='feed-item';
    const meta = document.createElement('div'); meta.className='snap-meta';
    const thumb = document.createElement('div'); thumb.className='snap-thumb'; thumb.textContent = p.author[0] || 'A';
    const author = document.createElement('div'); author.innerHTML = '<strong>'+p.author+'</strong> · <small>'+timeAgo(p.time)+'</small>';
    meta.appendChild(thumb); meta.appendChild(author);
    const txt = document.createElement('div'); txt.textContent = p.text;
    item.appendChild(meta); item.appendChild(txt);
    el.appendChild(item);
  });
}

function timeAgo(ts){
  const diff = Math.floor((Date.now()-ts)/1000);
  if(diff < 60) return diff + 's';
  if(diff < 3600) return Math.floor(diff/60) + 'm';
  if(diff < 86400) return Math.floor(diff/3600) + 'h';
  return Math.floor(diff/86400) + 'd';
}

function setupButtons(){
  document.getElementById('btnCamera').onclick = ()=>{ document.getElementById('cameraModal').classList.remove('hidden'); }
  document.getElementById('closeCamera').onclick = ()=>{ document.getElementById('cameraModal').classList.add('hidden'); }
  document.getElementById('takePhoto').onclick = ()=>{ publishSnap(); }
  document.getElementById('btnChat').onclick = ()=>{ document.getElementById('chatModal').classList.remove('hidden'); }
  document.getElementById('closeChat').onclick = ()=>{ document.getElementById('chatModal').classList.add('hidden'); }
  document.getElementById('sendMsg').onclick = ()=>{ sendChat(); }
  document.getElementById('openProfile').onclick = ()=>{ document.getElementById('profileModal').classList.remove('hidden'); }
  document.getElementById('closeProfile').onclick = ()=>{ document.getElementById('profileModal').classList.add('hidden'); }
  document.getElementById('saveProfile').onclick = ()=>{ saveProfile(); }
  document.getElementById('btnHome').onclick = ()=>{ document.getElementById('cameraModal').classList.add('hidden'); document.getElementById('chatModal').classList.add('hidden'); }
}

function publishSnap(){
  const txt = document.getElementById('cameraText').value.trim();
  const author = state.profile.name || 'Alex';
  state.feed.push({id:Date.now(), author, text: txt || 'Snap photo', time: Date.now()});
  save(state); renderFeed();
  document.getElementById('cameraText').value='';
  document.getElementById('cameraModal').classList.add('hidden');
  alert('Snap publié !');
}

function renderChat(){
  const el = document.getElementById('chatWindow');
  el.innerHTML='';
  state.chats.forEach(m=>{
    const b = document.createElement('div'); b.className='chat-bubble'; b.textContent = (m.from? m.from+': ':'') + m.text;
    el.appendChild(b);
  });
  el.scrollTop = el.scrollHeight;
}

function sendChat(){
  const input = document.getElementById('chatInput');
  const txt = input.value.trim();
  if(!txt) return;
  state.chats.push({from: state.profile.name || 'Moi', text: txt, time: Date.now()});
  save(state); renderChat(); input.value='';
}

function fillProfile(){
  document.getElementById('profileName').value = state.profile.name || '';
  document.getElementById('profileAge').value = state.profile.age || 10;
}

function saveProfile(){
  const name = document.getElementById('profileName').value.trim() || 'Alex';
  const age = parseInt(document.getElementById('profileAge').value) || 10;
  state.profile.name = name; state.profile.age = age; save(state);
  document.getElementById('profileModal').classList.add('hidden');
  renderFeed(); renderChat();
  alert('Profil sauvegardé');
}
