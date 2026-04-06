/* ── Rock Paper Scissors – Game Logic ── */

const CHOICES = ['rock', 'paper', 'scissors'];

const ICONS = {
  rock:     '🪨',
  paper:    '📄',
  scissors: '✂️',
};

/* Outcome map: outcomes[player][cpu] → 'win' | 'lose' | 'draw' */
const OUTCOMES = {
  rock:     { rock: 'draw', paper: 'lose', scissors: 'win' },
  paper:    { rock: 'win',  paper: 'draw', scissors: 'lose' },
  scissors: { rock: 'lose', paper: 'win',  scissors: 'draw' },
};

const RESULT_LABELS = {
  win:  '🏆 YOU WIN!',
  lose: '💀 YOU LOSE',
  draw: '🤝 DRAW',
};

/* ── State ── */
let scores = { player: 0, cpu: 0 };
let isAnimating = false;

/* ── DOM refs ── */
const playerIcon    = document.getElementById('player-icon');
const cpuIcon       = document.getElementById('cpu-icon');
const playerDisplay = document.getElementById('player-display');
const cpuDisplay    = document.getElementById('cpu-display');
const playerScore   = document.getElementById('player-score');
const cpuScore      = document.getElementById('cpu-score');
const resultMsg     = document.getElementById('result-msg');
const weaponBtns    = document.querySelectorAll('.weapon-btn');
const resetBtn      = document.getElementById('reset-btn');

/* ── Helpers ── */

function cpuPick() {
  return CHOICES[Math.floor(Math.random() * CHOICES.length)];
}

function clearDisplayClasses(...els) {
  els.forEach(el => el.classList.remove('win', 'lose', 'draw', 'reveal'));
}

function clearResultClasses() {
  resultMsg.classList.remove('win', 'lose', 'draw');
}

function bumpScore(el) {
  el.classList.remove('bump');
  void el.offsetWidth; // reflow to restart animation
  el.classList.add('bump');
}

/* ── CPU rolling animation ── */
let rollInterval = null;
const rollEmojis = ['🪨', '📄', '✂️'];

function startCpuRoll() {
  let i = 0;
  cpuIcon.textContent = rollEmojis[0];
  cpuDisplay.classList.add('cpu-rolling');
  rollInterval = setInterval(() => {
    i = (i + 1) % rollEmojis.length;
    cpuIcon.textContent = rollEmojis[i];
  }, 100);
}

function stopCpuRoll(finalEmoji) {
  clearInterval(rollInterval);
  cpuDisplay.classList.remove('cpu-rolling');
  cpuIcon.textContent = finalEmoji;
}

/* ── Player icon slide-in animation ── */
function animatePlayerIcon(emoji) {
  playerIcon.style.transform = 'translateX(-60px)';
  playerIcon.style.opacity = '0';
  playerIcon.textContent = emoji;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      playerIcon.style.transition = 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.25s ease';
      playerIcon.style.transform = 'translateX(0)';
      playerIcon.style.opacity = '1';
    });
  });
}

/* ── Main play function ── */
function play(playerChoice) {
  if (isAnimating) return;
  isAnimating = true;

  /* Reset previous round visuals */
  clearDisplayClasses(playerDisplay, cpuDisplay);
  clearResultClasses();
  resultMsg.textContent = 'CPU thinking...';
  playerIcon.textContent = '❓';
  cpuIcon.textContent = '❓';

  /* Highlight selected weapon */
  weaponBtns.forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.choice === playerChoice);
  });

  /* Animate player icon */
  animatePlayerIcon(ICONS[playerChoice]);

  /* CPU rolling */
  startCpuRoll();

  setTimeout(() => {
    const cpu = cpuPick();
    stopCpuRoll(ICONS[cpu]);

    /* Reveal displays */
    playerDisplay.classList.add('reveal');
    cpuDisplay.classList.add('reveal');

    const outcome = OUTCOMES[playerChoice][cpu];

    /* Delay result display slightly for drama */
    setTimeout(() => {
      /* Apply outcome classes */
      playerDisplay.classList.add(outcome);
      cpuDisplay.classList.add(outcome === 'win' ? 'lose' : outcome === 'lose' ? 'win' : 'draw');

      resultMsg.textContent = RESULT_LABELS[outcome];
      resultMsg.classList.add(outcome);

      /* Update scores */
      if (outcome === 'win') {
        scores.player++;
        playerScore.textContent = scores.player;
        bumpScore(playerScore);
      } else if (outcome === 'lose') {
        scores.cpu++;
        cpuScore.textContent = scores.cpu;
        bumpScore(cpuScore);
      }

      isAnimating = false;
    }, 300);

  }, 900); /* CPU "thinking" duration */
}

/* ── Reset ── */
function resetGame() {
  scores = { player: 0, cpu: 0 };
  playerScore.textContent = '0';
  cpuScore.textContent = '0';
  playerIcon.textContent = '❓';
  cpuIcon.textContent = '❓';
  clearDisplayClasses(playerDisplay, cpuDisplay);
  clearResultClasses();
  resultMsg.textContent = 'Choose your weapon!';
  weaponBtns.forEach(btn => btn.classList.remove('selected'));
  playerIcon.style.transform = '';
  playerIcon.style.opacity = '';
  playerIcon.style.transition = '';
  isAnimating = false;
}

/* ── Event Listeners ── */
weaponBtns.forEach(btn => {
  btn.addEventListener('click', () => play(btn.dataset.choice));
});

resetBtn.addEventListener('click', resetGame);

/* ── Keyboard support ── */
document.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') play('rock');
  if (e.key === 'p' || e.key === 'P') play('paper');
  if (e.key === 's' || e.key === 'S') play('scissors');
});