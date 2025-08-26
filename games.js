document.addEventListener('DOMContentLoaded', () => {
  const board = document.getElementById('memory-board');
  if(board){
    initMemory(board);
    const rbtn = document.getElementById('mem-restart');
    if(rbtn) rbtn.onclick = () => initMemory(board);
  }

  const simonStart = document.getElementById('simon-start');
  if(simonStart){
    initSimon();
  }

  const seqDisplay = document.getElementById('sequence-display');
  if(seqDisplay){
    initSequence();
  }
});

function initMemory(board){
  board.innerHTML = '';
  const icons = ['⭐','🍎','🍀','🌟','🔷','⚽','🎵','🚗'];
  const cards = icons.concat(icons).sort(()=>Math.random()-0.5);
  cards.forEach((c,i)=>{
    const d = document.createElement('div');
    d.className = 'card mem-card p-3 text-center';
    d.style.width = '70px';
    d.style.cursor = 'pointer';
    d.dataset.val = c;
    d.innerHTML = '<div class="card-body">?</div>';
    d.onclick = () => {
      if(d.classList.contains('matched')) return;
      d.querySelector('.card-body').textContent = d.dataset.val;
      d.classList.add('flipped');
      const flipped = board.querySelectorAll('.flipped:not(.matched)');
      if(flipped.length === 2){
        setTimeout(()=> {
          if(flipped[0].dataset.val === flipped[1].dataset.val){
            flipped.forEach(x=>{ x.classList.add('matched'); x.classList.remove('flipped'); });
          } else {
            flipped.forEach(x=>{ x.querySelector('.card-body').textContent = '?'; x.classList.remove('flipped'); });
          }
        }, 700);
      }
    };
    board.appendChild(d);
  });
}

function initSimon(){
  const container = document.getElementById('simon-container');
  const buttons = container ? container.querySelectorAll('.simon-btn') : [];
  let sequence = [];
  let playing = false;
  function flashBtn(btn){
    btn.classList.add('active');
    setTimeout(()=>btn.classList.remove('active'),400);
  }
  async function playRound(){
    const nextColor = ['red','green','blue','yellow'][Math.floor(Math.random()*4)];
    sequence.push(nextColor);
    for(const col of sequence){
      const btn = container.querySelector(`[data-color="${col}"]`);
      flashBtn(btn);
      await new Promise(r=>setTimeout(r,600));
    }
    let idx = 0;
    playing = true;
    buttons.forEach(b=>{
      b.disabled = false;
      b.onclick = () => {
        const c = b.dataset.color;
        flashBtn(b);
        if(c === sequence[idx]) {
          idx++;
          if(idx === sequence.length){
            playing = false;
            buttons.forEach(x=>x.disabled=true);
            setTimeout(()=>playRound(),800);
          }
        } else {
          alert('Yanlış! Oyun sona erdi. Skor: ' + (sequence.length-1));
          sequence = [];
          playing = false;
          buttons.forEach(x=>x.disabled=true);
        }
      };
    });
  }
  if(container){
    container.querySelectorAll('.simon-btn').forEach(b => b.disabled = true);
    const startBtn = document.getElementById('simon-start');
    if(startBtn) startBtn.onclick = () => {
      sequence = [];
      playRound();
    };
  }
}

function initSequence(){
  const display = document.getElementById('sequence-display');
  const answerInput = document.getElementById('sequence-answer');
  const checkBtn = document.getElementById('sequence-check');
  const msgEl = document.getElementById('sequence-msg');
  let current = '';
  function newRound(){
    current = String(Math.floor(Math.random() * 9000) + 1000);
    display.textContent = current;
    answerInput.value = '';
    if(msgEl) msgEl.textContent = 'Görüntülendi... 3 saniye sonra gizlenecek.';
    setTimeout(()=> {
      display.textContent = '***';
      if(msgEl) msgEl.textContent = 'Şimdi girin.';
    }, 3000);
  }
  newRound();
  if(checkBtn) checkBtn.onclick = () => {
    const ans = answerInput.value.trim();
    if(ans === current) {
      if(msgEl) msgEl.textContent = 'Doğru! Yeni tur başlıyor.';
      setTimeout(newRound,1000);
    } else {
      if(msgEl) msgEl.textContent = 'Yanlış. Doğru sayı: ' + current + '. Yeni tur başlıyor.';
      setTimeout(newRound,1500);
    }
  };
}
