import { GameItem } from '../types/game';

// Game 1: Thỏ Con Đếm Số Siêu Tốc (Toán Lớp 1)
const MATH_COUNTING_GAME_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Thỏ Con Đếm Số Siêu Tốc</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 50%, #7dd3fc 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      color: #0369a1;
      overflow-x: hidden;
    }
    .game-container {
      background: #ffffff;
      border-radius: 28px;
      box-shadow: 0 20px 40px rgba(2, 132, 199, 0.18), 0 4px 12px rgba(0,0,0,0.05);
      border: 4px solid #38bdf8;
      width: 100%;
      max-width: 640px;
      padding: 24px;
      text-align: center;
      position: relative;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 2px dashed #bae6fd;
    }
    .badge {
      background: #f0f9ff;
      border: 2px solid #7dd3fc;
      border-radius: 999px;
      padding: 6px 16px;
      font-weight: 700;
      font-size: 16px;
      color: #0284c7;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .question-prompt {
      font-size: 22px;
      font-weight: 800;
      color: #0c4a6e;
      margin-bottom: 16px;
    }
    .items-stage {
      background: #f8fafc;
      border: 3px solid #e0f2fe;
      border-radius: 20px;
      min-height: 200px;
      padding: 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 24px;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .count-item {
      font-size: 42px;
      animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
      filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
      transition: transform 0.2s;
      cursor: pointer;
    }
    .count-item:hover {
      transform: scale(1.25) rotate(10deg);
    }
    @keyframes popIn {
      0% { transform: scale(0) rotate(-20deg); opacity: 0; }
      100% { transform: scale(1) rotate(0); opacity: 1; }
    }
    .answers-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
    }
    .btn-choice {
      background: #f0f9ff;
      border: 3px solid #38bdf8;
      border-radius: 18px;
      padding: 16px 0;
      font-size: 28px;
      font-weight: 800;
      color: #0284c7;
      cursor: pointer;
      box-shadow: 0 6px 0 #0284c7;
      transition: all 0.1s ease-in-out;
    }
    .btn-choice:hover {
      background: #e0f2fe;
      transform: translateY(-2px);
      box-shadow: 0 8px 0 #0284c7;
    }
    .btn-choice:active {
      transform: translateY(4px);
      box-shadow: 0 2px 0 #0284c7;
    }
    .btn-choice.correct {
      background: #dcfce7 !important;
      border-color: #22c55e !important;
      color: #15803d !important;
      box-shadow: 0 6px 0 #16a34a !important;
    }
    .btn-choice.wrong {
      background: #fee2e2 !important;
      border-color: #ef4444 !important;
      color: #b91c1c !important;
      box-shadow: 0 6px 0 #dc2626 !important;
      animation: shake 0.4s;
    }
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-8px); }
      40%, 80% { transform: translateX(8px); }
    }
    .footer-feedback {
      margin-top: 18px;
      font-size: 16px;
      font-weight: 700;
      min-height: 24px;
      color: #0369a1;
    }
    .btn-restart {
      background: #f59e0b;
      border: none;
      color: white;
      border-radius: 14px;
      padding: 10px 20px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 0 #d97706;
      margin-top: 12px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn-restart:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #d97706;
    }
  </style>
</head>
<body>
  <div class="game-container">
    <div class="header-bar">
      <div class="badge">⭐ Điểm: <span id="scoreDisplay">0</span></div>
      <div class="badge">🔥 Chuỗi: <span id="streakDisplay">0</span></div>
      <div class="badge">⏱️ Ván: <span id="roundDisplay">1/10</span></div>
    </div>

    <div class="question-prompt" id="promptText">Bé hãy đếm xem có bao nhiêu củ cà rốt nhé? 🥕</div>

    <div class="items-stage" id="stage"></div>

    <div class="answers-grid" id="choicesGrid"></div>

    <div class="footer-feedback" id="feedback">Bấm vào số đúng ở bên dưới!</div>

    <button class="btn-restart" id="restartBtn" onclick="initGame()" style="display:none;">🔄 Chơi lại từ đầu</button>
  </div>

  <script>
    // Audio synthesis using Web Audio API
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;
    function playBeep(freq, type = 'sine', duration = 0.15) {
      try {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch(e) {}
    }

    function soundCorrect() {
      playBeep(523.25, 'triangle', 0.1);
      setTimeout(() => playBeep(659.25, 'triangle', 0.15), 100);
      setTimeout(() => playBeep(783.99, 'triangle', 0.25), 200);
    }
    function soundWrong() {
      playBeep(220, 'sawtooth', 0.2);
      setTimeout(() => playBeep(180, 'sawtooth', 0.25), 120);
    }

    const EMOJIS = [
      { icon: '🥕', name: 'củ cà rốt' },
      { icon: '🍎', name: 'quả táo đỏ' },
      { icon: '⭐', name: 'ngôi sao vàng' },
      { icon: '🎈', name: 'quả bóng bay' },
      { icon: '🐣', name: 'chú gà con' },
      { icon: '🍓', name: 'quả dâu tây' }
    ];

    let currentRound = 1;
    const maxRounds = 10;
    let score = 0;
    let streak = 0;
    let targetCount = 0;
    let canAnswer = true;

    function nextQuestion() {
      if (currentRound > maxRounds) {
        endGame();
        return;
      }
      canAnswer = true;
      document.getElementById('restartBtn').style.display = 'none';
      document.getElementById('roundDisplay').textContent = currentRound + '/' + maxRounds;
      document.getElementById('scoreDisplay').textContent = score;
      document.getElementById('streakDisplay').textContent = streak;

      // Random emoji
      const selected = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
      // Random count between 1 and 10
      targetCount = Math.floor(Math.random() * 10) + 1;

      document.getElementById('promptText').innerHTML = 'Bé hãy đếm xem có bao nhiêu ' + selected.name + ' nhé? ' + selected.icon;
      document.getElementById('feedback').textContent = 'Nhấp vào số con đếm được:';
      document.getElementById('feedback').style.color = '#0369a1';

      // Render Stage
      const stage = document.getElementById('stage');
      stage.innerHTML = '';
      for (let i = 0; i < targetCount; i++) {
        const span = document.createElement('span');
        span.className = 'count-item';
        span.textContent = selected.icon;
        span.style.animationDelay = (i * 0.05) + 's';
        span.onclick = () => {
          playBeep(440 + i * 40, 'sine', 0.1);
          span.style.transform = 'scale(1.3) rotate(15deg)';
          setTimeout(() => span.style.transform = '', 200);
        };
        stage.appendChild(span);
      }

      // Generate 4 options (including targetCount)
      const options = [targetCount];
      while (options.length < 4) {
        let r = Math.floor(Math.random() * 10) + 1;
        if (!options.includes(r)) options.push(r);
      }
      options.sort(() => Math.random() - 0.5);

      const grid = document.getElementById('choicesGrid');
      grid.innerHTML = '';
      options.forEach(num => {
        const btn = document.createElement('button');
        btn.className = 'btn-choice';
        btn.textContent = num;
        btn.onclick = () => handleChoice(btn, num);
        grid.appendChild(btn);
      });
    }

    function handleChoice(btn, choice) {
      if (!canAnswer) return;
      canAnswer = false;

      if (choice === targetCount) {
        soundCorrect();
        btn.classList.add('correct');
        score += 10 + streak * 2;
        streak++;
        document.getElementById('feedback').textContent = '🎉 Giỏi quá! Bé đếm chính xác rồi!';
        document.getElementById('feedback').style.color = '#16a34a';
      } else {
        soundWrong();
        btn.classList.add('wrong');
        streak = 0;
        document.getElementById('feedback').textContent = 'Chưa đúng rồi, có tất cả ' + targetCount + ' cơ! Cố lên nhé!';
        document.getElementById('feedback').style.color = '#dc2626';
      }

      document.getElementById('scoreDisplay').textContent = score;
      document.getElementById('streakDisplay').textContent = streak;

      setTimeout(() => {
        currentRound++;
        nextQuestion();
      }, 1400);
    }

    function endGame() {
      document.getElementById('stage').innerHTML = '<div style="font-size: 54px; margin: 10px;">🏆🎖️</div><h2 style="font-size:26px; color:#0c4a6e; margin-bottom:8px;">Hoàn thành xuất sắc!</h2><p style="font-size:18px; color:#0369a1;">Tổng điểm của bé là: <strong>' + score + ' điểm</strong></p>';
      document.getElementById('promptText').textContent = 'Bé thật là tài năng!';
      document.getElementById('choicesGrid').innerHTML = '';
      document.getElementById('feedback').textContent = 'Thầy cô và bố mẹ khen ngợi bé!';
      document.getElementById('restartBtn').style.display = 'inline-flex';
      soundCorrect();
    }

    function initGame() {
      score = 0;
      streak = 0;
      currentRound = 1;
      nextQuestion();
    }

    window.onload = initGame;
  </script>
</body>
</html>`;

// Game 2: Phi Thuyền Bắn Chữ 10 Ngón (Tin học Lớp 3-5)
const INFORMATICS_TYPING_GAME_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Phi Thuyền Bắn Chữ 10 Ngón</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: radial-gradient(circle at 50% 30%, #1e1b4b 0%, #0f172a 70%, #020617 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 12px;
      color: #f8fafc;
      overflow: hidden;
    }
    .game-box {
      width: 100%;
      max-width: 720px;
      background: rgba(15, 23, 42, 0.85);
      border: 3px solid #6366f1;
      box-shadow: 0 0 30px rgba(99, 102, 241, 0.35);
      border-radius: 24px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      position: relative;
    }
    .top-stats {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 16px;
      background: rgba(30, 41, 59, 0.6);
      border-radius: 14px;
      margin-bottom: 12px;
      font-weight: 700;
      font-size: 15px;
      color: #cbd5e1;
    }
    .stat-val {
      color: #38bdf8;
      font-size: 18px;
    }
    #gameCanvas {
      width: 100%;
      height: 380px;
      background: #090d16;
      border-radius: 16px;
      border: 2px solid #334155;
      display: block;
    }
    .keyboard-hint {
      display: flex;
      justify-content: center;
      gap: 6px;
      margin-top: 12px;
      flex-wrap: wrap;
    }
    .key-btn {
      background: #1e293b;
      border: 2px solid #475569;
      color: #e2e8f0;
      font-weight: 800;
      font-size: 14px;
      padding: 6px 10px;
      border-radius: 8px;
      min-width: 32px;
      text-align: center;
      transition: all 0.1s;
    }
    .key-btn.active {
      background: #6366f1;
      border-color: #818cf8;
      color: #ffffff;
      transform: translateY(-2px);
      box-shadow: 0 0 10px #6366f1;
    }
    .mobile-input-bar {
      margin-top: 12px;
      display: flex;
      gap: 8px;
    }
    .typing-input {
      flex: 1;
      background: #0f172a;
      border: 2px solid #6366f1;
      border-radius: 12px;
      padding: 10px 16px;
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
      outline: none;
      text-align: center;
      text-transform: uppercase;
    }
    .typing-input:focus {
      border-color: #38bdf8;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.5);
    }
    .overlay-screen {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.95);
      border-radius: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 10;
      text-align: center;
      padding: 24px;
    }
    .btn-start {
      background: linear-gradient(135deg, #4f46e5, #06b6d4);
      border: none;
      color: white;
      font-size: 20px;
      font-weight: 800;
      padding: 14px 36px;
      border-radius: 16px;
      cursor: pointer;
      margin-top: 16px;
      box-shadow: 0 6px 20px rgba(6, 182, 212, 0.4);
      transition: transform 0.1s;
    }
    .btn-start:hover { transform: scale(1.05); }
    .btn-start:active { transform: scale(0.96); }
  </style>
</head>
<body>
  <div class="game-box">
    <div class="top-stats">
      <div>🚀 Điểm: <span class="stat-val" id="scoreText">0</span></div>
      <div>💥 Bắn trúng: <span class="stat-val" id="hitText">0</span></div>
      <div>❤️ Khiên tàu: <span class="stat-val" id="lifeText">❤️❤️❤️</span></div>
    </div>

    <canvas id="gameCanvas" width="700" height="400"></canvas>

    <div class="keyboard-hint" id="keyboardRow">
      <!-- Virtual keys -->
    </div>

    <div class="mobile-input-bar">
      <input type="text" id="virtualInput" class="typing-input" placeholder="Gõ phím hoặc chạm chữ trên bàn phím máy tính" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
    </div>

    <div class="overlay-screen" id="startScreen">
      <div style="font-size: 56px; margin-bottom: 8px;">🛸✨</div>
      <h1 style="font-size: 26px; color: #38bdf8; margin-bottom: 8px;">PHI THUYỀN BẮN CHỮ 10 NGÓN</h1>
      <p style="color: #94a3b8; max-width: 440px; font-size: 15px; line-height: 1.5;">
        Các thiên thạch chữ cái đang bay về phía Trái Đất! Em hãy quan sát và <strong>gõ phím chữ cái tương ứng</strong> trên bàn phím để phi thuyền phóng laser phá huỷ thiên thạch nhé.
      </p>
      <button class="btn-start" onclick="startGame()">Bắt đầu chơi ngay</button>
    </div>
  </div>

  <script>
    // Audio via Web Audio API
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let actx = null;
    function playLaser() {
      try {
        if (!actx) actx = new AudioContext();
        if (actx.state === 'suspended') actx.resume();
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, actx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, actx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, actx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, actx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(actx.destination);
        osc.start();
        osc.stop(actx.currentTime + 0.15);
      } catch(e) {}
    }
    function playExplode() {
      try {
        if (!actx) actx = new AudioContext();
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, actx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, actx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.3, actx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, actx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(actx.destination);
        osc.start();
        osc.stop(actx.currentTime + 0.25);
      } catch(e) {}
    }

    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    const KEYS = ['A','S','D','F','G','H','J','K','L','Q','W','E','R','T','Y','U','I','O','P'];
    const keyContainer = document.getElementById('keyboardRow');
    KEYS.forEach(k => {
      const d = document.createElement('div');
      d.className = 'key-btn';
      d.id = 'key-' + k;
      d.textContent = k;
      keyContainer.appendChild(d);
    });

    let stars = [];
    for(let i=0; i<60; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 1.5 + 0.5
      });
    }

    let enemies = [];
    let lasers = [];
    let particles = [];
    let score = 0;
    let hitCount = 0;
    let lives = 3;
    let isRunning = false;
    let spawnTimer = 0;

    const ship = {
      x: canvas.width / 2,
      y: canvas.height - 40,
      targetX: canvas.width / 2
    };

    function startGame() {
      document.getElementById('startScreen').style.display = 'none';
      score = 0;
      hitCount = 0;
      lives = 3;
      enemies = [];
      lasers = [];
      particles = [];
      isRunning = true;
      updateStats();
      const input = document.getElementById('virtualInput');
      input.value = '';
      input.focus();
      requestAnimationFrame(gameLoop);
    }

    function updateStats() {
      document.getElementById('scoreText').textContent = score;
      document.getElementById('hitText').textContent = hitCount;
      let hearts = '';
      for (let i = 0; i < lives; i++) hearts += '❤️';
      document.getElementById('lifeText').textContent = hearts || '💀';
    }

    function spawnEnemy() {
      const char = KEYS[Math.floor(Math.random() * KEYS.length)];
      enemies.push({
        char: char,
        x: Math.random() * (canvas.width - 100) + 50,
        y: -30,
        speed: 1.2 + Math.min(score / 200, 2),
        size: 26,
        color: '#f43f5e'
      });
    }

    function fireAtChar(char) {
      char = char.toUpperCase();
      // Highlight virtual key
      const keyEl = document.getElementById('key-' + char);
      if (keyEl) {
        keyEl.classList.add('active');
        setTimeout(() => keyEl.classList.remove('active'), 150);
      }

      // Find lowest matching enemy
      let matchIdx = -1;
      let maxY = -999;
      for (let i = 0; i < enemies.length; i++) {
        if (enemies[i].char === char && enemies[i].y > maxY) {
          maxY = enemies[i].y;
          matchIdx = i;
        }
      }

      if (matchIdx !== -1) {
        const target = enemies[matchIdx];
        ship.targetX = target.x;
        lasers.push({
          startX: ship.x,
          startY: ship.y - 20,
          endX: target.x,
          endY: target.y,
          life: 8
        });
        playLaser();

        // Explosion particles
        for(let p = 0; p < 12; p++) {
          particles.push({
            x: target.x,
            y: target.y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 20,
            color: '#38bdf8'
          });
        }
        playExplode();

        enemies.splice(matchIdx, 1);
        score += 10;
        hitCount++;
        updateStats();
      }
    }

    window.addEventListener('keydown', (e) => {
      if (!isRunning) return;
      const k = e.key.toUpperCase();
      if (KEYS.includes(k)) {
        fireAtChar(k);
      }
    });

    document.getElementById('virtualInput').addEventListener('input', (e) => {
      const val = e.target.value.trim().toUpperCase();
      if (val.length > 0) {
        const lastChar = val[val.length - 1];
        if (KEYS.includes(lastChar)) {
          fireAtChar(lastChar);
        }
      }
      e.target.value = '';
    });

    function gameLoop() {
      if (!isRunning) return;

      // Update background stars
      stars.forEach(s => {
        s.y += s.speed;
        if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }
      });

      // Smooth ship movement
      ship.x += (ship.targetX - ship.x) * 0.15;

      // Spawning
      spawnTimer++;
      if (spawnTimer > Math.max(35, 80 - Math.floor(score / 50))) {
        spawnEnemy();
        spawnTimer = 0;
      }

      // Update enemies
      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        en.y += en.speed;
        if (en.y > canvas.height - 30) {
          enemies.splice(i, 1);
          lives--;
          updateStats();
          if (lives <= 0) {
            endGame();
            return;
          }
        }
      }

      // Render
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      ctx.fillStyle = '#94a3b8';
      stars.forEach(s => {
        ctx.fillRect(s.x, s.y, s.size, s.size);
      });

      // Draw Lasers
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        ctx.beginPath();
        ctx.moveTo(l.startX, l.startY);
        ctx.lineTo(l.endX, l.endY);
        ctx.stroke();
        l.life--;
        if (l.life <= 0) lasers.splice(i, 1);
      }

      // Draw Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 3, 3);
        if (p.life <= 0) particles.splice(i, 1);
      }

      // Draw Enemies (Meteors)
      enemies.forEach(en => {
        // Meteor rock
        ctx.beginPath();
        ctx.arc(en.x, en.y, en.size, 0, Math.PI * 2);
        ctx.fillStyle = '#b91c1c';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#f87171';
        ctx.stroke();

        // Letter inside
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(en.char, en.x, en.y);
      });

      // Draw Spaceship
      ctx.save();
      ctx.translate(ship.x, ship.y);
      // Spaceship body
      ctx.fillStyle = '#6366f1';
      ctx.beginPath();
      ctx.moveTo(0, -25);
      ctx.lineTo(20, 15);
      ctx.lineTo(0, 5);
      ctx.lineTo(-20, 15);
      ctx.closePath();
      ctx.fill();

      // Wing glow
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cockpit
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -5, 6, 0, Math.PI * 2);
      ctx.fill();

      // Thruster flame
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-6, 8);
      ctx.lineTo(0, 20 + Math.random() * 8);
      ctx.lineTo(6, 8);
      ctx.fill();
      ctx.restore();

      requestAnimationFrame(gameLoop);
    }

    function endGame() {
      isRunning = false;
      const screen = document.getElementById('startScreen');
      screen.style.display = 'flex';
      screen.innerHTML = \`
        <div style="font-size: 56px; margin-bottom: 8px;">💥🛰️</div>
        <h1 style="font-size: 26px; color: #f43f5e; margin-bottom: 8px;">KẾT THÚC VÁN CHƠI</h1>
        <p style="color: #cbd5e1; font-size: 16px; margin-bottom: 12px;">
          Em đã bắn trúng <strong>\${hitCount}</strong> thiên thạch và đạt <strong>\${score} điểm</strong>!
        </p>
        <button class="btn-start" onclick="startGame()">Chơi lại ngay</button>
      \`;
    }
  </script>
</body>
</html>`;

// Game 3: Đố Vui Nối Từ Tiếng Việt (Tiếng Việt Lớp 2-4)
const VIETNAMESE_WORDS_GAME_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Đố Vui Nối Từ Tiếng Việt</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 50%, #fecaca 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      color: #991b1b;
    }
    .game-card {
      background: #ffffff;
      border-radius: 28px;
      box-shadow: 0 16px 36px rgba(220, 38, 38, 0.15);
      border: 4px solid #f87171;
      width: 100%;
      max-width: 600px;
      padding: 24px;
      text-align: center;
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      margin-bottom: 16px;
      border-bottom: 2px dashed #fca5a5;
      padding-bottom: 12px;
    }
    .badge {
      background: #fff1f2;
      border: 2px solid #fda4af;
      padding: 6px 14px;
      border-radius: 999px;
      font-weight: 700;
      color: #e11d48;
    }
    .question-title {
      font-size: 20px;
      font-weight: 800;
      color: #881337;
      margin-bottom: 12px;
    }
    .clue-box {
      background: #fff5f5;
      border: 3px solid #fecdd3;
      border-radius: 20px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .root-word {
      font-size: 36px;
      font-weight: 900;
      color: #e11d48;
      letter-spacing: 1px;
      display: inline-block;
      border-bottom: 4px solid #fb7185;
      padding-bottom: 4px;
    }
    .options-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .btn-opt {
      background: #ffffff;
      border: 3px solid #fda4af;
      border-radius: 16px;
      padding: 16px;
      font-size: 20px;
      font-weight: 700;
      color: #9f1239;
      cursor: pointer;
      box-shadow: 0 5px 0 #f43f5e;
      transition: all 0.15s;
    }
    .btn-opt:hover {
      background: #fff1f2;
      transform: translateY(-2px);
    }
    .btn-opt:active {
      transform: translateY(3px);
      box-shadow: 0 2px 0 #f43f5e;
    }
    .btn-opt.correct {
      background: #dcfce7 !important;
      border-color: #22c55e !important;
      color: #15803d !important;
      box-shadow: 0 5px 0 #16a34a !important;
    }
    .btn-opt.wrong {
      background: #fee2e2 !important;
      border-color: #ef4444 !important;
      color: #b91c1c !important;
      box-shadow: 0 5px 0 #dc2626 !important;
    }
    .msg-feedback {
      margin-top: 16px;
      font-size: 16px;
      font-weight: 700;
      min-height: 24px;
    }
  </style>
</head>
<body>
  <div class="game-card">
    <div class="top-bar">
      <div class="badge">🌸 Điểm: <span id="scoreText">0</span></div>
      <div class="badge">📖 Câu: <span id="roundText">1/8</span></div>
    </div>

    <div class="question-title">Từ nào dưới đây ghép với từ sau để tạo thành từ có nghĩa?</div>

    <div class="clue-box">
      <div class="root-word" id="rootWord">HỌC ...</div>
      <p style="margin-top:8px; font-size:14px; color:#be123c;" id="meaningHint">(Gợi ý: Chỉ việc tiếp thu kiến thức và thực hành)</p>
    </div>

    <div class="options-grid" id="optGrid"></div>

    <div class="msg-feedback" id="feedback">Chọn đáp án đúng nhất nhé!</div>
  </div>

  <script>
    const questions = [
      { root: 'HỌC ...', hint: 'Chỉ việc trau dồi kiến thức và rèn luyện kỹ năng', correct: 'HÀNH', choices: ['HÀNH', 'BÀN', 'CÂY', 'NẮNG'] },
      { root: 'CHĂM ...', hint: 'Phẩm chất siêng năng của học sinh ngoan', correct: 'CHỈ', choices: ['CHỈ', 'ĐÁ', 'MÂY', 'GIÓ'] },
      { root: 'TỔ ...', hint: 'Quê hương đất nước thân yêu của chúng ta', correct: 'QUỐC', choices: ['QUỐC', 'TRỜI', 'NÚI', 'CỬA'] },
      { root: 'CÔ ...', hint: 'Người mẹ thứ hai ân cần dạy dỗ em ở lớp', correct: 'GIÁO', choices: ['GIÁO', 'BẠN', 'SÁCH', 'MỰC'] },
      { root: 'ĐOÀN ...', hint: 'Cùng nhau gắn bó, thương yêu đùm bọc lẫn nhau', correct: 'KẾT', choices: ['KẾT', 'CHIA', 'BƯỚC', 'CHẠY'] },
      { root: 'LỄ ...', hint: 'Tính cách biết chào hỏi, kính trọng thầy cô người lớn', correct: 'PHÉP', choices: ['PHÉP', 'ĐỒNG', 'BÚT', 'THƯỚC'] },
      { root: 'KÍNH ...', hint: 'Tỏ lòng biết ơn và quý trọng ông bà, cha mẹ', correct: 'YÊU', choices: ['YÊU', 'GHÉT', 'CƯỜI', 'QUÊN'] },
      { root: 'TRƯỜNG ...', hint: 'Nơi có thầy cô, bè bạn và phấn trắng bảng đen', correct: 'HỌC', choices: ['HỌC', 'SÔNG', 'VƯỜN', 'HOA'] }
    ];

    let currentQ = 0;
    let score = 0;
    let lock = false;

    function renderQuestion() {
      if (currentQ >= questions.length) {
        document.querySelector('.game-card').innerHTML = \`
          <div style="font-size: 56px; margin-bottom:12px;">🌟🥇</div>
          <h2 style="font-size: 26px; color:#991b1b; margin-bottom:8px;">Hoan Hô Bé Thông Thái!</h2>
          <p style="font-size: 18px; color:#b91c1c; margin-bottom: 20px;">Bé đã hoàn thành xuất sắc và đạt \${score} điểm Tiếng Việt!</p>
          <button onclick="location.reload()" style="background:#e11d48; color:white; border:none; padding:12px 28px; border-radius:14px; font-size:18px; font-weight:700; cursor:pointer;">Chơi Lại</button>
        \`;
        return;
      }

      lock = false;
      const q = questions[currentQ];
      document.getElementById('rootWord').textContent = q.root;
      document.getElementById('meaningHint').textContent = '(' + q.hint + ')';
      document.getElementById('roundText').textContent = (currentQ + 1) + '/' + questions.length;
      document.getElementById('scoreText').textContent = score;
      document.getElementById('feedback').textContent = 'Chọn đáp án đúng nhất nhé!';
      document.getElementById('feedback').style.color = '#991b1b';

      const grid = document.getElementById('optGrid');
      grid.innerHTML = '';
      q.choices.forEach(c => {
        const btn = document.createElement('button');
        btn.className = 'btn-opt';
        btn.textContent = c;
        btn.onclick = () => selectOpt(btn, c, q.correct);
        grid.appendChild(btn);
      });
    }

    function selectOpt(btn, chosen, correct) {
      if (lock) return;
      lock = true;

      if (chosen === correct) {
        btn.classList.add('correct');
        score += 15;
        document.getElementById('feedback').textContent = '🎉 Chính xác! Bạn thật giỏi từ ngữ!';
        document.getElementById('feedback').style.color = '#15803d';
      } else {
        btn.classList.add('wrong');
        document.getElementById('feedback').textContent = 'Tiếc quá! Đáp án đúng là: ' + correct;
        document.getElementById('feedback').style.color = '#b91c1c';
      }

      document.getElementById('scoreText').textContent = score;
      setTimeout(() => {
        currentQ++;
        renderQuestion();
      }, 1300);
    }

    window.onload = renderQuestion;
  </script>
</body>
</html>`;

// Game 4: Phân Loại Rác Xanh Bảo Vệ Môi Trường (Tự nhiên & Xã hội Lớp 1-3)
const NATURE_RECYCLING_GAME_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Bé Phân Loại Rác Bảo Vệ Môi Trường</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      color: #065f46;
    }
    .game-box {
      background: #ffffff;
      border-radius: 28px;
      box-shadow: 0 16px 36px rgba(5, 150, 105, 0.15);
      border: 4px solid #34d399;
      width: 100%;
      max-width: 680px;
      padding: 24px;
      text-align: center;
    }
    .stats {
      display: flex;
      justify-content: space-between;
      margin-bottom: 16px;
      padding-bottom: 10px;
      border-bottom: 2px dashed #a7f3d0;
    }
    .badge {
      background: #f0fdf4;
      border: 2px solid #86efac;
      border-radius: 999px;
      padding: 6px 16px;
      font-weight: 700;
      color: #16a34a;
    }
    .current-item-card {
      background: #f8fafc;
      border: 3px solid #cbd5e1;
      border-radius: 20px;
      padding: 20px;
      margin-bottom: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .item-emoji {
      font-size: 54px;
      animation: floatItem 2s ease-in-out infinite alternate;
    }
    @keyframes floatItem {
      0% { transform: translateY(0); }
      100% { transform: translateY(-8px); }
    }
    .item-name {
      font-size: 24px;
      font-weight: 800;
      color: #0f172a;
    }
    .bins-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    .bin-btn {
      border: 3px solid transparent;
      border-radius: 20px;
      padding: 16px 8px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      transition: all 0.15s ease;
    }
    .bin-btn:hover {
      transform: translateY(-4px);
    }
    .bin-btn:active {
      transform: translateY(2px);
    }
    .bin-organic {
      background: #fef3c7;
      border-color: #f59e0b;
      color: #b45309;
      box-shadow: 0 5px 0 #d97706;
    }
    .bin-recycle {
      background: #e0f2fe;
      border-color: #0284c7;
      color: #0369a1;
      box-shadow: 0 5px 0 #0284c7;
    }
    .bin-inorganic {
      background: #fee2e2;
      border-color: #ef4444;
      color: #b91c1c;
      box-shadow: 0 5px 0 #dc2626;
    }
    .feedback {
      margin-top: 20px;
      font-size: 16px;
      font-weight: 700;
      min-height: 24px;
    }
  </style>
</head>
<body>
  <div class="game-box">
    <div class="stats">
      <div class="badge">🌱 Điểm: <span id="scoreVal">0</span></div>
      <div class="badge">🌍 Vòng: <span id="roundVal">1/10</span></div>
    </div>

    <h2 style="font-size: 20px; color:#065f46; margin-bottom: 12px;">Em hãy bỏ món rác này vào đúng thùng nhé:</h2>

    <div class="current-item-card">
      <div class="item-emoji" id="itemEmoji">🍌</div>
      <div class="item-name" id="itemName">Vỏ Chuối</div>
    </div>

    <div class="bins-row">
      <button class="bin-btn bin-organic" onclick="handleSort('organic')">
        <span style="font-size:32px;">🍂</span>
        <span>Rác Hữu Cơ</span>
        <small style="font-size:11px; font-weight:normal;">(Thức ăn thừa, rau củ)</small>
      </button>

      <button class="bin-btn bin-recycle" onclick="handleSort('recycle')">
        <span style="font-size:32px;">♻️</span>
        <span>Rác Tái Chế</span>
        <small style="font-size:11px; font-weight:normal;">(Chai nhựa, giấy, lon)</small>
      </button>

      <button class="bin-btn bin-inorganic" onclick="handleSort('inorganic')">
        <span style="font-size:32px;">🗑️</span>
        <span>Rác Còn Lại</span>
        <small style="font-size:11px; font-weight:normal;">(Túi nilon, pin, sành sứ)</small>
      </button>
    </div>

    <div class="feedback" id="feedbackMsg">Hãy chọn 1 trong 3 thùng rác bên trên!</div>
  </div>

  <script>
    const TRASH_ITEMS = [
      { name: 'Vỏ chuối', icon: '🍌', type: 'organic', desc: 'Rác hữu cơ dễ phân hủy' },
      { name: 'Chai nhựa rỗng', icon: '🧴', type: 'recycle', desc: 'Nhựa tái chế được' },
      { name: 'Lá cây rụng', icon: '🍂', type: 'organic', desc: 'Chất hữu cơ tạo phân bón' },
      { name: 'Hộp sữa giấy', icon: '🧃', type: 'recycle', desc: 'Giấy có thể tái chế' },
      { name: 'Pin cũ hỏng', icon: '🔋', type: 'inorganic', desc: 'Rác nguy hại cần xử lý riêng' },
      { name: 'Cọng rau thừa', icon: '🥬', type: 'organic', desc: 'Rác hữu cơ nhà bếp' },
      { name: 'Lon nước ngọt', icon: '🥤', type: 'recycle', desc: 'Kim loại nhôm tái chế' },
      { name: 'Túi nilon rách', icon: '🛍️', type: 'inorganic', desc: 'Rác khó phân huỷ' },
      { name: 'Mảnh gốm sứ vỡ', icon: '🏺', type: 'inorganic', desc: 'Rác vô cơ còn lại' },
      { name: 'Tờ báo cũ', icon: '📰', type: 'recycle', desc: 'Giấy báo tái chế' }
    ];

    let currentIdx = 0;
    let score = 0;
    let canChoose = true;

    function renderCurrent() {
      if (currentIdx >= TRASH_ITEMS.length) {
        document.querySelector('.game-box').innerHTML = \`
          <div style="font-size: 56px; margin-bottom:12px;">🌳🏅</div>
          <h2 style="font-size:26px; color:#065f46; margin-bottom:8px;">Bé Là Hiệp Sĩ Môi Trường!</h2>
          <p style="font-size:18px; color:#047857; margin-bottom:20px;">Bé đã phân loại rác rất xuất sắc với \${score} điểm!</p>
          <button onclick="location.reload()" style="background:#10b981; color:white; border:none; padding:12px 28px; border-radius:14px; font-size:18px; font-weight:700; cursor:pointer;">Chơi Lại</button>
        \`;
        return;
      }
      canChoose = true;
      const item = TRASH_ITEMS[currentIdx];
      document.getElementById('itemEmoji').textContent = item.icon;
      document.getElementById('itemName').textContent = item.name;
      document.getElementById('roundVal').textContent = (currentIdx + 1) + '/' + TRASH_ITEMS.length;
      document.getElementById('scoreVal').textContent = score;
      document.getElementById('feedbackMsg').textContent = 'Hãy chọn thùng rác phù hợp!';
      document.getElementById('feedbackMsg').style.color = '#065f46';
    }

    function handleSort(type) {
      if (!canChoose) return;
      canChoose = false;
      const item = TRASH_ITEMS[currentIdx];
      if (item.type === type) {
        score += 10;
        document.getElementById('feedbackMsg').textContent = '🎉 Giỏi lắm! ' + item.desc;
        document.getElementById('feedbackMsg').style.color = '#15803d';
      } else {
        document.getElementById('feedbackMsg').textContent = 'Chưa đúng rồi! ' + item.name + ' là: ' + item.desc;
        document.getElementById('feedbackMsg').style.color = '#b91c1c';
      }
      document.getElementById('scoreVal').textContent = score;
      setTimeout(() => {
        currentIdx++;
        renderCurrent();
      }, 1400);
    }

    window.onload = renderCurrent;
  </script>
</body>
</html>`;

export const INITIAL_GAMES: GameItem[] = [
  {
    id: 'game-math-counting-1',
    title: 'Thỏ Con Đếm Số Siêu Tốc',
    subject: 'Toán',
    grade: 'Lớp 1',
    description: 'Trò chơi rèn luyện kỹ năng đếm nhanh các đồ vật, hoa quả và con vật dễ thương từ 1 đến 10 với âm thanh và chuỗi combo điểm vui nhộn.',
    instructions: '1. Quan sát số lượng đồ vật hiển thị trên màn hình cỏ xanh.\n2. Chọn số tương ứng ở 4 ô bên dưới.\n3. Nhấp trực tiếp vào củ cà rốt hay con vật để phát âm thanh đếm.',
    htmlCode: MATH_COUNTING_GAME_HTML,
    playCount: 128,
    isFavorite: true,
    author: 'Cô Mai Hương (Tiểu học Chu Văn An)',
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 3,
    isBuiltIn: true
  },
  {
    id: 'game-informatics-typing-1',
    title: 'Phi Thuyền Bắn Chữ 10 Ngón',
    subject: 'Tin học',
    grade: 'Lớp 4',
    description: 'Trò chơi bắn thiên thạch rèn kỹ năng gõ phím 10 ngón cơ bản trên hàng phím cơ sở và mở rộng, giúp học sinh tiểu học thao tác bàn phím chuẩn xác.',
    instructions: '1. Nhìn chữ cái hiển thị trên thiên thạch đang bay xuống.\n2. Dùng đúng ngón tay gõ phím tương ứng trên bàn phím máy tính.\n3. Phi thuyền sẽ bắn tia laser nổ tung thiên thạch!',
    htmlCode: INFORMATICS_TYPING_GAME_HTML,
    playCount: 215,
    isFavorite: true,
    author: 'Thầy Tuấn Anh (Tổ Tin học)',
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
    isBuiltIn: true
  },
  {
    id: 'game-vietnamese-matching-1',
    title: 'Đố Vui Nối Từ Tiếng Việt',
    subject: 'Tiếng Việt',
    grade: 'Lớp 3',
    description: 'Trò chơi thử thách vốn từ vựng phong phú, ghép các từ đơn thành từ ghép ý nghĩa về trường lớp, thầy cô và đạo đức học đường.',
    instructions: '1. Đọc từ gốc và gợi ý ý nghĩa.\n2. Chọn 1 trong 4 từ được đưa ra để tạo thành từ ghép chính xác.\n3. Tích luỹ điểm số qua 8 câu hỏi thú vị.',
    htmlCode: VIETNAMESE_WORDS_GAME_HTML,
    playCount: 94,
    isFavorite: false,
    author: 'Cô Lan Phương (Tổ Khối 3)',
    createdAt: Date.now() - 86400000 * 1,
    updatedAt: Date.now() - 86400000 * 1,
    isBuiltIn: true
  },
  {
    id: 'game-nature-recycle-1',
    title: 'Hiệp Sĩ Phân Loại Rác Xanh',
    subject: 'Tự nhiên & Xã hội',
    grade: 'Lớp 2',
    description: 'Trò chơi tương tác thực hành phân loại rác thải vào 3 thùng: Rác hữu cơ, Rác tái chế và Rác còn lại, giáo dục ý thức bảo vệ môi trường.',
    instructions: '1. Xem đồ vật rác thải xuất hiện ở giữa.\n2. Bấm vào 1 trong 3 thùng rác tương ứng.\n3. Đọc lời giải thích để học thêm kiến thức bảo vệ môi trường.',
    htmlCode: NATURE_RECYCLING_GAME_HTML,
    playCount: 162,
    isFavorite: false,
    author: 'Cô Hồng Nhung (Khối 2)',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true
  }
];

export const SAMPLE_GAME_TEMPLATE = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Trò Chơi Học Tập Mới</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      background: #f0fdf4;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      color: #166534;
    }
    .box {
      background: white;
      padding: 30px;
      border-radius: 20px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      text-align: center;
      max-width: 500px;
      border: 3px solid #86efac;
    }
    button {
      background: #22c55e;
      color: white;
      border: none;
      padding: 12px 24px;
      font-size: 18px;
      border-radius: 12px;
      cursor: pointer;
      font-weight: bold;
      margin-top: 15px;
    }
    button:hover { background: #16a34a; }
  </style>
</head>
<body>
  <div class="box">
    <h1>🌟 Chúc Mừng Bé!</h1>
    <p>Đây là mẫu trò chơi HTML5 cơ bản. Thầy cô có thể thay đổi nội dung câu hỏi và giao diện theo ý muốn.</p>
    <button onclick="alert('Bé đã trả lời rất xuất sắc!')">Bấm để nhận thưởng 🎁</button>
  </div>
</body>
</html>`;
