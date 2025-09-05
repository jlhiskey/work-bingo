// Intune All Hands Bingo — mobile web app
const PHRASES = [
  "Cloud-first","Synergy","Feature flighting","👏 Applause delay","Zero Trust",
  "Can you see my screen?","AI/ML","Roadmap slide","Customer story",
  "Scales to millions","Hybrid work","Live demo hiccup","Cross-team collaboration","Let’s circle back",
  "Telemetry deep dive","Security & compliance","Leadership shoutout","Preview feature","Next slide, please",
  "Charts with arrows","Unified endpoint management","We’re listening to your feedback","Microsoft Fabric plug","Super excited",
  "Thank you for your partnership","Adoption metrics","Innovation","Outlook/Teams ping noise","Q&A overrun"
];
const FREE = "Free Space";

const gridEl = document.getElementById('grid');
const newBtn = document.getElementById('newBtn');
const shareBtn = document.getElementById('shareBtn');
const toast = document.getElementById('toast');
const winModal = document.getElementById('winModal');
const closeWin = document.getElementById('closeWin');
const reshuffle = document.getElementById('reshuffle');

function sample(arr, n){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];
  }
  return a.slice(0,n);
}

function buildBoard(seed){
  let pool = PHRASES.filter(p=>p!==FREE);
  if(seed){
    let s = [...seed].reduce((acc,c)=>acc + c.charCodeAt(0), 0) || 1;
    const order = [];
    for(let i=0;i<pool.length;i++){ s = (1664525*s + 1013904223) % 4294967296; order.push({v: pool[i], k:s}); }
    pool = order.sort((a,b)=>a.k-b.k).map(o=>o.v);
  }else{
    pool = sample(pool, pool.length);
  }
  const picked = pool.slice(0,24);
  const cards = [...picked.slice(0,12), FREE, ...picked.slice(12)];
  return chunk(cards,5);
}

function chunk(arr,n){ const out=[]; for(let i=0;i<arr.length;i+=n) out.push(arr.slice(i,i+n)); return out; }

function render(board){
  gridEl.innerHTML = '';
  board.flat().forEach((text,idx)=>{
    const div = document.createElement('button');
    div.className = 'cell' + (text===FREE?' free':'');
    div.setAttribute('role','gridcell');
    div.setAttribute('aria-label', text);
    div.dataset.index = idx;
    div.innerHTML = `<span>${escapeHtml(text)}</span><div class="tick">✓</div>`;
    if(text===FREE){ div.classList.add('marked'); }
    div.addEventListener('click', ()=> toggle(idx));
    gridEl.appendChild(div);
  });
}

function escapeHtml(t){ return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function toggle(i){
  const cell = gridEl.children[i];
  cell.classList.toggle('marked');
  if(checkBingo()) celebrate();
}

function getMarks(){
  return Array.from(gridEl.children).map(c=>c.classList.contains('marked'));
}

function checkBingo(){
  const m = getMarks();
  const lines = [];
  for(let r=0;r<5;r++){ lines.push([0,1,2,3,4].map(c=>r*5+c)); }
  for(let c=0;c<5;c++){ lines.push([0,1,2,3,4].map(r=>r*5+c)); }
  lines.push([0,6,12,18,24]);
  lines.push([4,8,12,16,20]);
  return lines.some(line=> line.every(i=>m[i]));
}

function celebrate(){
  winModal.style.display = 'grid';
  fireConfetti(120);
}

function hideWin(){ winModal.style.display = 'none'; }

// Confetti
const cv = document.getElementById('confetti');
const cx = cv.getContext('2d');
let confetti = [];
function fireConfetti(n=100){
  resizeCanvas();
  confetti = Array.from({length:n}).map(()=>({
    x: Math.random()*cv.width,
    y: -10,
    r: 3 + Math.random()*4,
    vx: -1 + Math.random()*2,
    vy: 2 + Math.random()*3,
    rot: Math.random()*Math.PI,
    vr: -0.2 + Math.random()*0.4,
    color: `hsl(${Math.floor(Math.random()*360)},90%,60%)`
  }));
  requestAnimationFrame(tick);
}
function resizeCanvas(){ cv.width = window.innerWidth; cv.height = window.innerHeight; }
window.addEventListener('resize', resizeCanvas);
function tick(){
  cx.clearRect(0,0,cv.width,cv.height);
  confetti.forEach(p=>{
    p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.03;
    cx.save(); cx.translate(p.x,p.y); cx.rotate(p.rot);
    cx.fillStyle=p.color; cx.fillRect(-p.r, -p.r, p.r*2, p.r*2);
    cx.restore();
  });
  confetti = confetti.filter(p=>p.y < cv.height+20);
  if(confetti.length) requestAnimationFrame(tick);
}

function showToast(msg){ const t=document.getElementById('toast'); t.textContent = msg; t.style.display='block'; setTimeout(()=>t.style.display='none', 1600); }

function newBoard(seed){
  const board = buildBoard(seed);
  render(board);
}

document.getElementById('shareBtn').addEventListener('click', async ()=>{
  const url = location.href.split('#')[0];
  try{ await navigator.clipboard.writeText(url); showToast('Copied link!'); }
  catch(e){ showToast('Unable to copy'); }
});

document.getElementById('newBtn').addEventListener('click', ()=>{
  const seed = String(Date.now());
  newBoard();
  history.replaceState({}, '', location.pathname + '#'+seed);
});

document.getElementById('closeWin').addEventListener('click', hideWin);
document.getElementById('reshuffle').addEventListener('click', ()=>{ hideWin(); document.getElementById('newBtn').click(); });

const hashSeed = location.hash.replace('#','');
newBoard(hashSeed || null);
