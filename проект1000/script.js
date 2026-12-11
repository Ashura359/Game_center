// ==================== ЗВУКОВОЙ ДВИЖОК (Web Audio API) ====================
const Sound = (() => {
    let ctx = null;
    let enabled = true;
  
    function getCtx() {
      if (!ctx) {
        try {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
          enabled = false;
          return null;
        }
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
  
    function tone(freq, duration = 0.1, type = 'sine', volume = 0.15, delay = 0) {
      if (!enabled) return;
      const c = getCtx();
      if (!c) return;
  
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(c.destination);
  
      const start = c.currentTime + delay;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  
      osc.start(start);
      osc.stop(start + duration + 0.05);
    }
  
    function slide(freqStart, freqEnd, duration = 0.3, type = 'sawtooth', volume = 0.2) {
      if (!enabled) return;
      const c = getCtx();
      if (!c) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, c.currentTime + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      gain.gain.setValueAtTime(volume, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
      osc.start();
      osc.stop(c.currentTime + duration + 0.05);
    }
  
    function noise(duration = 0.2, volume = 0.3, filterFreq = 1000) {
      if (!enabled) return;
      const c = getCtx();
      if (!c) return;
  
      const bufferSize = c.sampleRate * duration;
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
  
      const source = c.createBufferSource();
      source.buffer = buffer;
  
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
  
      const gain = c.createGain();
      gain.gain.setValueAtTime(volume, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  
      source.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
  
      source.start();
      source.stop(c.currentTime + duration);
    }
  
    return {
      toggle() {
        enabled = !enabled;
        if (enabled) this.click();
        return enabled;
      },
      isEnabled() { return enabled; },
  
      click()       { tone(600, 0.05, 'square', 0.08); },
      correct()     { tone(523, 0.08, 'sine', 0.15); tone(784, 0.15, 'sine', 0.15, 0.08); },
      wrong()       { tone(300, 0.1, 'sawtooth', 0.15); tone(200, 0.2, 'sawtooth', 0.15, 0.1); },
      win()         { tone(523, 0.1, 'sine', 0.15); tone(659, 0.1, 'sine', 0.15, 0.1); tone(784, 0.25, 'sine', 0.15, 0.2); },
      lose()        { slide(400, 100, 0.5, 'sawtooth', 0.2); },
      step()        { tone(220, 0.04, 'square', 0.06); },
      eat()         { tone(880, 0.06, 'square', 0.12); tone(1100, 0.06, 'square', 0.12, 0.05); },
      jump()        { slide(400, 700, 0.15, 'square', 0.12); },
      shoot()       { noise(0.15, 0.3, 2000); },
      explosion()   { noise(0.4, 0.4, 800); slide(200, 40, 0.4, 'sawtooth', 0.2); },
      splash()      { noise(0.15, 0.15, 600); },
      hit()         { noise(0.1, 0.25, 1500); tone(150, 0.1, 'square', 0.15); },
      miss()        { tone(400, 0.1, 'sine', 0.1); },
      sunk()        { noise(0.3, 0.3, 500); tone(120, 0.3, 'sawtooth', 0.2); },
      tick()        { tone(1000, 0.03, 'square', 0.06); },
      flip()        { tone(800, 0.05, 'sine', 0.08); },
      move()        { tone(500, 0.06, 'sine', 0.1); },
      capture()     { noise(0.08, 0.15, 1000); tone(300, 0.08, 'square', 0.12); },
      check()       { tone(660, 0.1, 'square', 0.15); tone(880, 0.15, 'square', 0.15, 0.1); },
      draw()        { tone(440, 0.15, 'sine', 0.12); tone(440, 0.15, 'sine', 0.12, 0.2); }
    };
  })();
  
  function toggleSound() {
    const enabled = Sound.toggle();
    const btn = document.getElementById('sound-toggle');
    if (btn) {
      btn.textContent = enabled ? '🔊' : '🔇';
      btn.classList.toggle('muted', !enabled);
    }
  }
  
  // ==================== УПРАВЛЕНИЕ МЕНЮ ====================
  let currentGame = null;
  
  function startGame(game) {
    Sound.click();
    document.getElementById('menu').style.display = 'none';
    document.querySelectorAll('.game-area').forEach(el => el.classList.remove('active'));
    document.getElementById('game-' + game).classList.add('active');
    currentGame = game;
  
    if (game === 'guess') resetGuess();
    if (game === 'tictactoe') resetTTT();
    if (game === 'hangman') resetHangman();
    if (game === 'rps') resetRPS();
    if (game === 'snake') resetSnake();
    if (game === 'chess') resetChess();
    if (game === 'roulette') resetRoulette();
    if (game === 'wordgame') resetWordgame();
    if (game === 'flappy') resetFlappy();
    if (game === 'math') resetMath();
    if (game === 'battleship') resetBattleship();
    if (game === 'cities') resetCities();
  }
  
  function backToMenu() {
    Sound.click();
    stopSnake();
    stopFlappy();
    document.querySelectorAll('.game-area').forEach(el => el.classList.remove('active'));
    document.getElementById('menu').style.display = 'grid';
    currentGame = null;
  }
  
  // ==================== ИГРА 1: УГАДАЙ ЧИСЛО ====================
  let secretNumber, attempts;
  
  function resetGuess() {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    attempts = 0;
    document.getElementById('guess-result').textContent = '';
    document.getElementById('guess-input').value = '';
    document.getElementById('guess-info').textContent =
      'Я загадал число от 1 до 100. Попробуй угадать!';
  }
  
  function checkGuess() {
    const input = document.getElementById('guess-input');
    const guess = parseInt(input.value);
    const result = document.getElementById('guess-result');
  
    if (isNaN(guess) || guess < 1 || guess > 100) {
      Sound.wrong();
      result.textContent = '⚠️ Введи число от 1 до 100';
      return;
    }
  
    attempts++;
  
    if (guess === secretNumber) {
      Sound.win();
      result.textContent = `🎉 Угадал! Число было ${secretNumber}. Попыток: ${attempts}`;
      document.getElementById('guess-info').textContent = 'Ты победил!';
    } else if (guess < secretNumber) {
      Sound.click();
      result.textContent = `📈 Больше! (попытка ${attempts})`;
    } else {
      Sound.click();
      result.textContent = `📉 Меньше! (попытка ${attempts})`;
    }
    input.value = '';
    input.focus();
  }
  
  document.getElementById('guess-input').addEventListener('keypress', e => {
    if (e.key === 'Enter') checkGuess();
  });
  
  // ==================== ИГРА 2: КРЕСТИКИ-НОЛИКИ ====================
  let board, currentPlayer, gameActive;
  
  function resetTTT() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    document.getElementById('ttt-status').textContent = 'Ход игрока X';
    renderBoard();
  }
  
  function renderBoard() {
    const boardEl = document.getElementById('ttt-board');
    boardEl.innerHTML = '';
    board.forEach((cell, i) => {
      const div = document.createElement('div');
      div.className = 'cell';
      if (cell === 'X') div.classList.add('x');
      if (cell === 'O') div.classList.add('o');
      div.textContent = cell;
      div.onclick = () => makeMove(i);
      boardEl.appendChild(div);
    });
  }
  
  function makeMove(i) {
    if (board[i] !== '' || !gameActive) return;
  
    Sound.move();
    board[i] = currentPlayer;
    renderBoard();
  
    const winner = checkWinner();
    if (winner) {
      Sound.win();
      document.getElementById('ttt-status').textContent = `🏆 Победил ${winner}!`;
      gameActive = false;
      return;
    }
    if (!board.includes('')) {
      Sound.draw();
      document.getElementById('ttt-status').textContent = '🤝 Ничья!';
      gameActive = false;
      return;
    }
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    document.getElementById('ttt-status').textContent = `Ход игрока ${currentPlayer}`;
  }
  
  function checkWinner() {
    const wins = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (const [a,b,c] of wins) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  }
  
  // ==================== ИГРА 3: ВИСЕЛИЦА ====================
  const words = ['КОТ', 'СОБАКА', 'МАШИНА', 'ПРОГРАММА', 'ЯБЛОКО', 'КОМПЬЮТЕР', 'КНИГА', 'СОЛНЦЕ'];
  let hangWord, hangGuessed, hangMistakes;
  const hangMaxMistakes = 6;
  
  function resetHangman() {
    hangWord = words[Math.floor(Math.random() * words.length)];
    hangGuessed = new Set();
    hangMistakes = 0;
    updateHangman();
    renderLetters();
  }
  
  function renderLetters() {
    const lettersEl = document.getElementById('hang-letters');
    lettersEl.innerHTML = '';
    const alphabet = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
    for (const letter of alphabet) {
      const btn = document.createElement('button');
      btn.textContent = letter;
      if (hangGuessed.has(letter)) {
        btn.disabled = true;
        btn.classList.add(hangWord.includes(letter) ? 'correct' : 'wrong');
      }
      btn.onclick = () => guessLetter(letter);
      lettersEl.appendChild(btn);
    }
  }
  
  function guessLetter(letter) {
    if (hangGuessed.has(letter) || hangMistakes >= hangMaxMistakes) return;
    hangGuessed.add(letter);
    if (!hangWord.includes(letter)) {
      hangMistakes++;
      Sound.wrong();
    } else {
      Sound.correct();
    }
    updateHangman();
    renderLetters();
  
    const display = hangWord.split('').map(l => hangGuessed.has(l) ? l : '_').join('');
    if (!display.includes('_')) Sound.win();
    else if (hangMistakes >= hangMaxMistakes) Sound.lose();
  }
  
  function updateHangman() {
    const display = hangWord.split('').map(l => hangGuessed.has(l) ? l : '_').join(' ');
    document.getElementById('hang-word').textContent = display;
    document.getElementById('hang-info').textContent =
      `Ошибок: ${hangMistakes} / ${hangMaxMistakes}`;
  
    if (hangMistakes >= hangMaxMistakes) {
      document.getElementById('hang-info').textContent =
        `💀 Проиграл! Слово было: ${hangWord}`;
    } else if (!display.includes('_')) {
      document.getElementById('hang-info').textContent = `🎉 Победа! Слово: ${hangWord}`;
    }
  }
  
  // ==================== ИГРА 4: КАМЕНЬ-НОЖНИЦЫ-БУМАГА ====================
  let rpsScore = { win: 0, lose: 0, draw: 0 };
  const rpsEmoji = { rock: '✊', scissors: '✌️', paper: '✋' };
  const rpsNames = { rock: 'Камень', scissors: 'Ножницы', paper: 'Бумага' };
  
  function resetRPS() {
    rpsScore = { win: 0, lose: 0, draw: 0 };
    updateRPSScore();
    document.getElementById('rps-result').textContent = 'Выбери свой ход!';
  }
  
  function updateRPSScore() {
    document.getElementById('rps-score').textContent =
      `Счёт — Ты: ${rpsScore.win} | Компьютер: ${rpsScore.lose} | Ничьи: ${rpsScore.draw}`;
  }
  
  function playRPS(player) {
    const choices = ['rock', 'scissors', 'paper'];
    const computer = choices[Math.floor(Math.random() * 3)];
    const result = document.getElementById('rps-result');
  
    let outcome;
    if (player === computer) {
      outcome = '🤝 Ничья!';
      rpsScore.draw++;
      Sound.draw();
    } else if (
      (player === 'rock' && computer === 'scissors') ||
      (player === 'scissors' && computer === 'paper') ||
      (player === 'paper' && computer === 'rock')
    ) {
      outcome = '🎉 Ты выиграл!';
      rpsScore.win++;
      Sound.win();
    } else {
      outcome = '😢 Ты проиграл!';
      rpsScore.lose++;
      Sound.lose();
    }
  
    result.innerHTML = `
      Ты: ${rpsEmoji[player]} ${rpsNames[player]}<br>
      Компьютер: ${rpsEmoji[computer]} ${rpsNames[computer]}<br>
      <strong style="font-size:26px">${outcome}</strong>
    `;
    updateRPSScore();
  }
  
  // ==================== ИГРА 5: ЗМЕЙКА ====================
  const snakeCanvas = document.getElementById('snake-canvas');
  const snakeCtx = snakeCanvas.getContext('2d');
  const snakeCellSize = 20;
  const snakeCols = snakeCanvas.width / snakeCellSize;
  const snakeRows = snakeCanvas.height / snakeCellSize;
  
  let snake, snakeDir, snakeNextDir, snakeFood, snakeScore, snakeBest = 0;
  let snakeRunning = false, snakePaused = false, snakeTimer = null;
  
  function resetSnake() {
    stopSnake();
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    snakeDir = { x: 1, y: 0 };
    snakeNextDir = { x: 1, y: 0 };
    snakeScore = 0;
    snakeRunning = false;
    snakePaused = false;
    placeSnakeFood();
    updateSnakeInfo();
    drawSnake();
  }
  
  function placeSnakeFood() {
    do {
      snakeFood = {
        x: Math.floor(Math.random() * snakeCols),
        y: Math.floor(Math.random() * snakeRows)
      };
    } while (snake.some(s => s.x === snakeFood.x && s.y === snakeFood.y));
  }
  
  function updateSnakeInfo() {
    document.getElementById('snake-info').textContent =
      `Счёт: ${snakeScore} | Рекорд: ${snakeBest}`;
  }
  
  function drawSnake() {
    snakeCtx.fillStyle = '#111';
    snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
  
    snakeCtx.strokeStyle = '#1a1a2a';
    for (let i = 0; i <= snakeCols; i++) {
      snakeCtx.beginPath();
      snakeCtx.moveTo(i * snakeCellSize, 0);
      snakeCtx.lineTo(i * snakeCellSize, snakeCanvas.height);
      snakeCtx.stroke();
    }
    for (let i = 0; i <= snakeRows; i++) {
      snakeCtx.beginPath();
      snakeCtx.moveTo(0, i * snakeCellSize);
      snakeCtx.lineTo(snakeCanvas.width, i * snakeCellSize);
      snakeCtx.stroke();
    }
  
    snakeCtx.fillStyle = '#fc5c65';
    snakeCtx.beginPath();
    snakeCtx.arc(
      snakeFood.x * snakeCellSize + snakeCellSize / 2,
      snakeFood.y * snakeCellSize + snakeCellSize / 2,
      snakeCellSize / 2 - 2, 0, Math.PI * 2
    );
    snakeCtx.fill();
  
    snake.forEach((seg, i) => {
      snakeCtx.fillStyle = i === 0 ? '#48dbfb' : '#0abde3';
      snakeCtx.fillRect(
        seg.x * snakeCellSize + 1,
        seg.y * snakeCellSize + 1,
        snakeCellSize - 2,
        snakeCellSize - 2
      );
    });
  
    if (snakePaused) {
      snakeCtx.fillStyle = 'rgba(0,0,0,0.6)';
      snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
      snakeCtx.fillStyle = '#fff';
      snakeCtx.font = 'bold 32px Arial';
      snakeCtx.textAlign = 'center';
      snakeCtx.fillText('ПАУЗА', snakeCanvas.width / 2, snakeCanvas.height / 2);
    }
  }
  
  function snakeTick() {
    if (!snakeRunning || snakePaused) return;
  
    snakeDir = snakeNextDir;
    const head = { x: snake[0].x + snakeDir.x, y: snake[0].y + snakeDir.y };
  
    if (head.x < 0 || head.x >= snakeCols || head.y < 0 || head.y >= snakeRows) {
      Sound.explosion();
      gameOverSnake();
      return;
    }
  
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      Sound.explosion();
      gameOverSnake();
      return;
    }
  
    snake.unshift(head);
  
    if (head.x === snakeFood.x && head.y === snakeFood.y) {
      Sound.eat();
      snakeScore += 10;
      if (snakeScore > snakeBest) snakeBest = snakeScore;
      updateSnakeInfo();
      placeSnakeFood();
    } else {
      snake.pop();
    }
  
    drawSnake();
  }
  
  function gameOverSnake() {
    snakeRunning = false;
    clearInterval(snakeTimer);
    snakeTimer = null;
  
    snakeCtx.fillStyle = 'rgba(0,0,0,0.75)';
    snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    snakeCtx.fillStyle = '#fc5c65';
    snakeCtx.font = 'bold 34px Arial';
    snakeCtx.textAlign = 'center';
    snakeCtx.fillText('GAME OVER', snakeCanvas.width / 2, snakeCanvas.height / 2 - 20);
    snakeCtx.fillStyle = '#fff';
    snakeCtx.font = 'bold 20px Arial';
    snakeCtx.fillText(`Счёт: ${snakeScore}`, snakeCanvas.width / 2, snakeCanvas.height / 2 + 20);
  }
  
  function setSnakeDir(dir) {
    const dirs = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    };
    const d = dirs[dir];
    if (d.x === -snakeDir.x && d.y === -snakeDir.y) return;
  
    if (!snakeRunning) startSnakeLoop();
    snakeNextDir = d;
  }
  
  function startSnakeLoop() {
    if (snakeRunning) return;
    snakeRunning = true;
    snakePaused = false;
    snakeTimer = setInterval(snakeTick, 120);
  }
  
  function toggleSnake() {
    if (!snakeRunning) {
      startSnakeLoop();
      return;
    }
    snakePaused = !snakePaused;
    drawSnake();
  }
  
  function stopSnake() {
    snakeRunning = false;
    snakePaused = false;
    if (snakeTimer) {
      clearInterval(snakeTimer);
      snakeTimer = null;
    }
  }
  
  document.addEventListener('keydown', e => {
    if (currentGame !== 'snake') return;
    const keyMap = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right',
      W: 'up', S: 'down', A: 'left', D: 'right'
    };
    if (keyMap[e.key]) {
      e.preventDefault();
      setSnakeDir(keyMap[e.key]);
    }
    if (e.key === ' ') {
      e.preventDefault();
      toggleSnake();
    }
  });
  
  // ==================== ИГРА 6: ШАХМАТЫ ====================
  const chessPieces = {
    'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
    'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
  };
  
  let chessBoard, chessSelected, chessTurn, chessGameActive;
  let chessPossibleMoves = [];
  let chessCastling;
  let chessEnPassant;
  let chessLastMove;
  let chessHistory;
  
  let chessMode = 'pvp';
  let chessAIThinking = false;
  let chessAIDifficulty = 2;
  let chessHumanColor = 'white';
  
  function setChessMode(mode) {
    chessMode = mode;
    document.getElementById('chess-mode-pvp').classList.toggle('active-mode', mode === 'pvp');
    document.getElementById('chess-mode-ai').classList.toggle('active-mode', mode === 'ai');
    document.getElementById('chess-ai-options').style.display = mode === 'ai' ? 'block' : 'none';
    resetChess();
  }
  
  function setAIDifficulty(level) {
    chessAIDifficulty = level;
    document.querySelectorAll('.difficulty-btn').forEach((btn, i) => {
      btn.classList.toggle('active-mode', i + 1 === level);
    });
    resetChess();
  }
  
  function setHumanColor(color) {
    chessHumanColor = color;
    document.querySelectorAll('.color-btn').forEach(btn => {
      btn.classList.toggle('active-mode', btn.dataset.color === color);
    });
    resetChess();
  }
  
  function resetChess() {
    chessBoard = [
      ['r','n','b','q','k','b','n','r'],
      ['p','p','p','p','p','p','p','p'],
      ['','','','','','','',''],
      ['','','','','','','',''],
      ['','','','','','','',''],
      ['','','','','','','',''],
      ['P','P','P','P','P','P','P','P'],
      ['R','N','B','Q','K','B','N','R']
    ];
    chessSelected = null;
    chessTurn = 'white';
    chessGameActive = true;
    chessPossibleMoves = [];
    chessCastling = {
      whiteKing: true, whiteQueenside: true, whiteKingside: true,
      blackKing: true, blackQueenside: true, blackKingside: true
    };
    chessEnPassant = null;
    chessLastMove = null;
    chessHistory = [];
    chessAIThinking = false;
    updateChessStatus('Ход белых');
    renderChess();
  
    if (chessMode === 'ai' && chessHumanColor === 'black') {
      setTimeout(chessAIMove, 400);
    }
  }
  
  function updateChessStatus(text) {
    document.getElementById('chess-status').textContent = text;
  }
  
  function renderChess() {
    const boardEl = document.getElementById('chess-board');
    boardEl.innerHTML = '';
  
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const cell = document.createElement('div');
        cell.className = 'chess-cell ' + ((row + col) % 2 === 0 ? 'light' : 'dark');
        cell.dataset.row = row;
        cell.dataset.col = col;
  
        if (chessSelected && chessSelected.row === row && chessSelected.col === col) {
          cell.classList.add('selected');
        }
  
        const move = chessPossibleMoves.find(m => m.row === row && m.col === col);
        if (move) {
          cell.classList.add(move.capture ? 'capture' : 'possible');
        }
  
        const piece = chessBoard[row][col];
        if (piece) {
          const span = document.createElement('span');
          span.className = 'chess-piece ' + (piece === piece.toUpperCase() ? 'white' : 'black');
          span.textContent = chessPieces[piece];
          cell.appendChild(span);
        }
  
        cell.onclick = () => handleChessClick(row, col);
        boardEl.appendChild(cell);
      }
    }
  }
  
  function handleChessClick(row, col) {
    if (!chessGameActive || chessAIThinking) return;
    if (chessMode === 'ai' && chessTurn !== chessHumanColor) return;
  
    const piece = chessBoard[row][col];
    const isWhitePiece = piece && piece === piece.toUpperCase();
    const isBlackPiece = piece && piece === piece.toLowerCase();
  
    const possibleMove = chessPossibleMoves.find(m => m.row === row && m.col === col);
    if (chessSelected && possibleMove) {
      applyChessMove(chessSelected.row, chessSelected.col, row, col);
      return;
    }
  
    if (chessTurn === 'white' && isWhitePiece) {
      chessSelected = { row, col };
      chessPossibleMoves = getLegalMoves(row, col, 'white');
      renderChess();
      return;
    }
    if (chessTurn === 'black' && isBlackPiece) {
      chessSelected = { row, col };
      chessPossibleMoves = getLegalMoves(row, col, 'black');
      renderChess();
      return;
    }
  
    chessSelected = null;
    chessPossibleMoves = [];
    renderChess();
  }
  
  function applyChessMove(fromRow, fromCol, toRow, toCol) {
    const legal = getLegalMoves(fromRow, fromCol, chessTurn);
    const move = legal.find(m => m.row === toRow && m.col === toCol);
    if (!move) return false;
    makeChessMove(fromRow, fromCol, toRow, toCol, move);
    return true;
  }
  
  function makeChessMove(fromRow, fromCol, toRow, toCol, moveInfo) {
    const piece = chessBoard[fromRow][fromCol];
    const type = piece.toLowerCase();
  
    chessHistory.push({
      board: chessBoard.map(r => r.slice()),
      castling: { ...chessCastling },
      enPassant: chessEnPassant ? { ...chessEnPassant } : null,
      turn: chessTurn,
      lastMove: chessLastMove ? JSON.parse(JSON.stringify(chessLastMove)) : null,
      gameActive: chessGameActive
    });
  
    let captured = null;
  
    if (type === 'k' && Math.abs(toCol - fromCol) === 2) {
      const rookFromCol = toCol > fromCol ? 7 : 0;
      const rookToCol = toCol > fromCol ? toCol - 1 : toCol + 1;
      chessBoard[toRow][toCol] = piece;
      chessBoard[fromRow][fromCol] = '';
      chessBoard[toRow][rookToCol] = chessBoard[toRow][rookFromCol];
      chessBoard[toRow][rookFromCol] = '';
    } else if (type === 'p' && chessEnPassant &&
               toRow === chessEnPassant.row && toCol === chessEnPassant.col) {
      captured = chessBoard[fromRow][toCol];
      chessBoard[toRow][toCol] = piece;
      chessBoard[fromRow][fromCol] = '';
      chessBoard[fromRow][toCol] = '';
    } else {
      captured = chessBoard[toRow][toCol];
      chessBoard[toRow][toCol] = piece;
      chessBoard[fromRow][fromCol] = '';
    }
  
    if (captured) Sound.capture();
    else Sound.move();
  
    chessEnPassant = null;
    if (type === 'p' && Math.abs(toRow - fromRow) === 2) {
      chessEnPassant = { row: fromRow + (toRow - fromRow) / 2, col: toCol };
    }
  
    if (type === 'k') {
      if (chessTurn === 'white') chessCastling.whiteKing = false;
      else chessCastling.blackKing = false;
    }
    if (type === 'r') {
      if (fromRow === 7 && fromCol === 0) chessCastling.whiteQueenside = false;
      if (fromRow === 7 && fromCol === 7) chessCastling.whiteKingside = false;
      if (fromRow === 0 && fromCol === 0) chessCastling.blackQueenside = false;
      if (fromRow === 0 && fromCol === 7) chessCastling.blackKingside = false;
    }
    if (captured === 'R') {
      if (toRow === 7 && toCol === 0) chessCastling.whiteQueenside = false;
      if (toRow === 7 && toCol === 7) chessCastling.whiteKingside = false;
    }
    if (captured === 'r') {
      if (toRow === 0 && toCol === 0) chessCastling.blackQueenside = false;
      if (toRow === 0 && toCol === 7) chessCastling.blackKingside = false;
    }
  
    let promoted = false;
    if (piece === 'P' && toRow === 0) { chessBoard[toRow][toCol] = 'Q'; promoted = true; }
    if (piece === 'p' && toRow === 7) { chessBoard[toRow][toCol] = 'q'; promoted = true; }
  
    chessLastMove = { from: { row: fromRow, col: fromCol }, to: { row: toRow, col: toCol } };
    chessSelected = null;
    chessPossibleMoves = [];
  
    const opponent = chessTurn === 'white' ? 'black' : 'white';
    chessTurn = opponent;
    renderChess();
  
    const inCheck = isKingInCheck(opponent);
    const hasMoves = hasAnyLegalMoves(opponent);
    const opponentName = opponent === 'white' ? 'белых' : 'чёрных';
    const winnerName = opponent === 'black' ? 'Белые' : 'Чёрные';
  
    if (!hasMoves) {
      chessGameActive = false;
      if (inCheck) {
        Sound.win();
        updateChessStatus(`🏆 Мат! Победили ${winnerName}!`);
      } else {
        Sound.draw();
        updateChessStatus(`🤝 Пат! Ничья.`);
      }
      return;
    }
  
    if (inCheck) Sound.check();
  
    let statusText = `Ход ${opponentName}`;
    if (inCheck) statusText += ' — ШАХ!';
    if (promoted) statusText += ' (пешка стала ферзём)';
    updateChessStatus(statusText);
  
    if (chessMode === 'ai' && chessTurn !== chessHumanColor && chessGameActive) {
      setTimeout(chessAIMove, 400);
    }
  }
  
  function chessAIMove() {
    if (!chessGameActive || chessMode !== 'ai') return;
    if (chessTurn === chessHumanColor) return;
  
    chessAIThinking = true;
    updateChessStatus('Компьютер думает…');
  
    setTimeout(() => {
      let move;
      if (chessAIDifficulty === 1) move = findRandomMove(chessTurn);
      else if (chessAIDifficulty === 2) move = findBestMove(chessTurn, 2);
      else move = findBestMove(chessTurn, 3);
  
      if (move) applyChessMove(move.from.row, move.from.col, move.to.row, move.to.col);
      chessAIThinking = false;
    }, 300);
  }
  
  function getAllLegalMoves(color) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = chessBoard[r][c];
        if (!p) continue;
        const isMine = color === 'white' ? p === p.toUpperCase() : p === p.toLowerCase();
        if (!isMine) continue;
        for (const m of getLegalMoves(r, c, color)) {
          moves.push({ from: { row: r, col: c }, to: { row: m.row, col: m.col }, move: m });
        }
      }
    }
    return moves;
  }
  
  function findRandomMove(color) {
    const all = getAllLegalMoves(color);
    if (all.length === 0) return null;
    if (Math.random() < 0.6) {
      const safe = all.filter(mv => !moveLosesPiece(mv, color));
      if (safe.length > 0) return safe[Math.floor(Math.random() * safe.length)];
    }
    return all[Math.floor(Math.random() * all.length)];
  }
  
  function moveLosesPiece(mv, color) {
    const piece = chessBoard[mv.from.row][mv.from.col];
    if (piece.toLowerCase() === 'k') return false;
  
    const snapshot = {
      board: chessBoard.map(r => r.slice()),
      castling: { ...chessCastling },
      enPassant: chessEnPassant ? { ...chessEnPassant } : null
    };
  
    simulateMove(mv);
  
    const enemy = color === 'white' ? 'black' : 'white';
    let loses = false;
    for (let r = 0; r < 8 && !loses; r++) {
      for (let c = 0; c < 8 && !loses; c++) {
        const p = chessBoard[r][c];
        if (!p) continue;
        const isEnemy = enemy === 'white' ? p === p.toUpperCase() : p === p.toLowerCase();
        if (!isEnemy) continue;
        const enemies = getPseudoMoves(r, c, enemy, true);
        if (enemies.some(e => e.row === mv.to.row && e.col === mv.to.col)) loses = true;
      }
    }
  
    chessBoard = snapshot.board;
    chessCastling = snapshot.castling;
    chessEnPassant = snapshot.enPassant;
    return loses;
  }
  
  function simulateMove(mv) {
    const piece = chessBoard[mv.from.row][mv.from.col];
    const type = piece.toLowerCase();
    chessBoard[mv.to.row][mv.to.col] = piece;
    chessBoard[mv.from.row][mv.from.col] = '';
  
    if (type === 'k' && Math.abs(mv.to.col - mv.from.col) === 2) {
      const rookFromCol = mv.to.col > mv.from.col ? 7 : 0;
      const rookToCol = mv.to.col > mv.from.col ? mv.to.col - 1 : mv.to.col + 1;
      chessBoard[mv.to.row][rookToCol] = chessBoard[mv.to.row][rookFromCol];
      chessBoard[mv.to.row][rookFromCol] = '';
      if (piece === 'K') chessCastling.whiteKing = false;
      else chessCastling.blackKing = false;
    } else if (type === 'p' && chessEnPassant &&
               mv.to.row === chessEnPassant.row && mv.to.col === chessEnPassant.col) {
      chessBoard[mv.from.row][mv.to.col] = '';
    }
  
    chessEnPassant = null;
    if (type === 'p' && Math.abs(mv.to.row - mv.from.row) === 2) {
      chessEnPassant = { row: mv.from.row + (mv.to.row - mv.from.row) / 2, col: mv.to.col };
    }
  
    if (piece === 'P' && mv.to.row === 0) chessBoard[mv.to.row][mv.to.col] = 'Q';
    if (piece === 'p' && mv.to.row === 7) chessBoard[mv.to.row][mv.to.col] = 'q';
  }
  
  const PIECE_VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  
  function evaluateBoard(color) {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = chessBoard[r][c];
        if (!p) continue;
        const isWhite = p === p.toUpperCase();
        const value = PIECE_VALUE[p.toLowerCase()] || 0;
        let posBonus = 0;
        if (p.toLowerCase() === 'p') posBonus = (3 - Math.abs(3.5 - r)) * 2 + (3 - Math.abs(3.5 - c)) * 2;
        if (p.toLowerCase() === 'n' || p.toLowerCase() === 'b') posBonus = (3 - Math.abs(3.5 - r)) * 3 + (3 - Math.abs(3.5 - c)) * 3;
  
        if (isWhite) score += value + posBonus;
        else score -= value + posBonus;
      }
    }
    return color === 'white' ? score : -score;
  }
  
  function minimax(depth, alpha, beta, maximizing, color) {
    if (depth === 0) return evaluateBoard(color);
  
    const current = maximizing ? color : (color === 'white' ? 'black' : 'white');
    const moves = getAllLegalMoves(current);
  
    if (moves.length === 0) {
      if (isKingInCheck(current)) {
        return maximizing ? -100000 + (10 - depth) : 100000 - (10 - depth);
      }
      return 0;
    }
  
    if (maximizing) {
      let best = -Infinity;
      for (const mv of moves) {
        const snap = snapshotState();
        simulateMove(mv);
        const val = minimax(depth - 1, alpha, beta, false, color);
        restoreState(snap);
        best = Math.max(best, val);
        alpha = Math.max(alpha, val);
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (const mv of moves) {
        const snap = snapshotState();
        simulateMove(mv);
        const val = minimax(depth - 1, alpha, beta, true, color);
        restoreState(snap);
        best = Math.min(best, val);
        beta = Math.min(beta, val);
        if (beta <= alpha) break;
      }
      return best;
    }
  }
  
  function findBestMove(color, depth) {
    const moves = getAllLegalMoves(color);
    if (moves.length === 0) return null;
  
    moves.sort((a, b) => {
      const va = a.move.capture ? (PIECE_VALUE[(chessBoard[a.to.row][a.to.col] || 'p').toLowerCase()] || 0) : 0;
      const vb = b.move.capture ? (PIECE_VALUE[(chessBoard[b.to.row][b.to.col] || 'p').toLowerCase()] || 0) : 0;
      return vb - va;
    });
  
    let bestMove = moves[0];
    let bestValue = -Infinity;
  
    for (const mv of moves) {
      const snap = snapshotState();
      simulateMove(mv);
      const val = minimax(depth - 1, -Infinity, Infinity, false, color);
      restoreState(snap);
  
      if (val > bestValue) {
        bestValue = val;
        bestMove = mv;
      }
    }
    return bestMove;
  }
  
  function snapshotState() {
    return {
      board: chessBoard.map(r => r.slice()),
      castling: { ...chessCastling },
      enPassant: chessEnPassant ? { ...chessEnPassant } : null
    };
  }
  
  function restoreState(snap) {
    chessBoard = snap.board;
    chessCastling = snap.castling;
    chessEnPassant = snap.enPassant;
  }
  
  function getLegalMoves(row, col, color) {
    const piece = chessBoard[row][col];
    if (!piece) return [];
  
    const moves = getPseudoMoves(row, col, color, true);
  
    return moves.filter(m => {
      const savedTarget = chessBoard[m.row][m.col];
      const savedSource = chessBoard[row][col];
      chessBoard[m.row][m.col] = piece;
      chessBoard[row][col] = '';
  
      let savedEnPassantPawn = null;
      if (m.enPassant) {
        savedEnPassantPawn = chessBoard[row][m.col];
        chessBoard[row][m.col] = '';
      }
  
      const inCheck = isKingInCheck(color);
  
      chessBoard[row][col] = savedSource;
      chessBoard[m.row][m.col] = savedTarget;
      if (m.enPassant) chessBoard[row][m.col] = savedEnPassantPawn;
  
      return !inCheck;
    });
  }
  
  function getPseudoMoves(row, col, color, includeSpecial = false) {
    const piece = chessBoard[row][col];
    if (!piece) return [];
    const type = piece.toLowerCase();
    const dir = color === 'white' ? -1 : 1;
    const moves = [];
  
    const addMove = (r, c, opts = {}) => {
      if (r < 0 || r > 7 || c < 0 || c > 7) return false;
      const target = chessBoard[r][c];
      if (target) {
        const isEnemy = color === 'white' ? target === target.toLowerCase() : target === target.toUpperCase();
        if (isEnemy) moves.push({ row: r, col: c, capture: true, ...opts });
        return false;
      }
      moves.push({ row: r, col: c, capture: false, ...opts });
      return true;
    };
  
    const addSliding = (dirs) => {
      for (const [dr, dc] of dirs) {
        let r = row + dr, c = col + dc;
        while (addMove(r, c)) { r += dr; c += dc; }
      }
    };
  
    switch (type) {
      case 'p': {
        const fwd = row + dir;
        if (fwd >= 0 && fwd <= 7 && !chessBoard[fwd][col]) {
          moves.push({ row: fwd, col, capture: false });
          const startRow = color === 'white' ? 6 : 1;
          if (row === startRow && !chessBoard[row + 2 * dir][col]) {
            moves.push({ row: row + 2 * dir, col, capture: false });
          }
        }
        for (const dc of [-1, 1]) {
          const nc = col + dc;
          if (fwd >= 0 && fwd <= 7 && nc >= 0 && nc <= 7) {
            const target = chessBoard[fwd][nc];
            if (target) {
              const isEnemy = color === 'white' ? target === target.toLowerCase() : target === target.toUpperCase();
              if (isEnemy) moves.push({ row: fwd, col: nc, capture: true });
            }
            if (includeSpecial && chessEnPassant &&
                chessEnPassant.row === fwd && chessEnPassant.col === nc) {
              moves.push({ row: fwd, col: nc, capture: true, enPassant: true });
            }
          }
        }
        break;
      }
      case 'n':
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
          addMove(row + dr, col + dc);
        }
        break;
      case 'b': addSliding([[-1,-1],[-1,1],[1,-1],[1,1]]); break;
      case 'r': addSliding([[-1,0],[1,0],[0,-1],[0,1]]); break;
      case 'q': addSliding([[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]); break;
      case 'k': {
        for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
          addMove(row + dr, col + dc);
        }
        if (includeSpecial) {
          const canCastleKingside = color === 'white' ? chessCastling.whiteKingside : chessCastling.blackKingside;
          const canCastleQueenside = color === 'white' ? chessCastling.whiteQueenside : chessCastling.blackQueenside;
          const homeRow = color === 'white' ? 7 : 0;
  
          if (row === homeRow && col === 4) {
            if (canCastleKingside &&
                !chessBoard[homeRow][5] && !chessBoard[homeRow][6] &&
                !isSquareAttacked(homeRow, 4, color) &&
                !isSquareAttacked(homeRow, 5, color) &&
                !isSquareAttacked(homeRow, 6, color)) {
              moves.push({ row: homeRow, col: 6, capture: false, castling: 'kingside' });
            }
            if (canCastleQueenside &&
                !chessBoard[homeRow][3] && !chessBoard[homeRow][2] && !chessBoard[homeRow][1] &&
                !isSquareAttacked(homeRow, 4, color) &&
                !isSquareAttacked(homeRow, 3, color) &&
                !isSquareAttacked(homeRow, 2, color)) {
              moves.push({ row: homeRow, col: 2, capture: false, castling: 'queenside' });
            }
          }
        }
        break;
      }
    }
    return moves;
  }
  
  function isSquareAttacked(row, col, color) {
    const enemy = color === 'white' ? 'black' : 'white';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = chessBoard[r][c];
        if (!p) continue;
        const isEnemy = enemy === 'white' ? p === p.toUpperCase() : p === p.toLowerCase();
        if (!isEnemy) continue;
        const attacks = getPseudoMoves(r, c, enemy, false);
        if (attacks.some(m => m.row === row && m.col === col)) return true;
      }
    }
    return false;
  }
  
  function findKing(color) {
    const king = color === 'white' ? 'K' : 'k';
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++)
        if (chessBoard[r][c] === king) return { row: r, col: c };
    return null;
  }
  
  function isKingInCheck(color) {
    const king = findKing(color);
    if (!king) return false;
    return isSquareAttacked(king.row, king.col, color);
  }
  
  function hasAnyLegalMoves(color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = chessBoard[r][c];
        if (!piece) continue;
        const isMine = color === 'white' ? piece === piece.toUpperCase() : piece === piece.toLowerCase();
        if (!isMine) continue;
        if (getLegalMoves(r, c, color).length > 0) return true;
      }
    }
    return false;
  }
  
  // ==================== ИГРА 7: РУССКАЯ РУЛЕТКА ====================
  let rouletteChamber, rouletteShots, rouletteDead;
  let rouletteMode = 'bot';
  let rouletteTurn = 0;
  let roulettePlayers = [];
  
  function setRouletteMode(mode) {
    rouletteMode = mode;
    document.getElementById('roulette-mode-bot').classList.toggle('active-mode', mode === 'bot');
    document.getElementById('roulette-mode-pvp').classList.toggle('active-mode', mode === 'pvp');
    resetRoulette();
  }
  
  function resetRoulette() {
    rouletteChamber = Math.floor(Math.random() * 6);
    rouletteShots = 0;
    rouletteDead = false;
    rouletteTurn = 0;
  
    roulettePlayers = rouletteMode === 'bot'
      ? [
          { name: '👤 Ты', alive: true, shots: 0 },
          { name: '🤖 Бот', alive: true, shots: 0 }
        ]
      : [
          { name: '👤 Игрок 1', alive: true, shots: 0 },
          { name: '👤 Игрок 2', alive: true, shots: 0 }
        ];
  
    document.getElementById('roulette-result').textContent = '';
    document.getElementById('roulette-fire').disabled = false;
    updateRouletteInfo();
    renderRouletteChamber();
    renderRoulettePlayers();
  }
  
  function updateRouletteInfo() {
    const cur = roulettePlayers[rouletteTurn];
    const alive = roulettePlayers.filter(p => p.alive).length;
  
    if (alive <= 1 || rouletteDead) {
      const winner = roulettePlayers.find(p => p.alive);
      document.getElementById('roulette-info').textContent = winner
        ? `🏆 Победитель: ${winner.name}`
        : 'Все погибли';
    } else {
      document.getElementById('roulette-info').textContent =
        `Ходит: ${cur.name} | Выстрелов в барабане: ${rouletteShots}`;
    }
  }
  
  function renderRoulettePlayers() {
    const el = document.getElementById('roulette-players');
    el.innerHTML = '';
    roulettePlayers.forEach((p, i) => {
      const div = document.createElement('div');
      div.className = 'roulette-player';
      if (i === rouletteTurn && roulettePlayers.filter(x => x.alive).length > 1) {
        div.classList.add('active');
      }
      if (!p.alive) div.classList.add('dead');
  
      div.innerHTML = `
        <div class="player-name">${p.name}</div>
        <div class="player-status">${p.alive ? 'Жив' : '💀 Мёртв'}</div>
        <div class="player-status">Выстрелов: ${p.shots}</div>
      `;
      el.appendChild(div);
    });
  }
  
  function renderRouletteChamber() {
    const el = document.getElementById('roulette-chamber');
    el.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const cell = document.createElement('div');
      cell.className = 'chamber-cell';
      cell.textContent = i < rouletteShots ? '💥' : '⚪';
      if (i < rouletteShots && i === rouletteChamber) cell.classList.add('hit');
      else if (i < rouletteShots) cell.classList.add('safe');
      el.appendChild(cell);
    }
  }
  
  function fireRoulette() {
    if (rouletteMode === 'bot' && rouletteTurn === 1) return;
  
    const currentChamber = rouletteShots;
    const shooter = roulettePlayers[rouletteTurn];
    shooter.shots++;
  
    if (currentChamber === rouletteChamber) {
      shooter.alive = false;
      rouletteDead = true;
      Sound.explosion();
  
      document.getElementById('roulette-result').innerHTML =
        `💀 <strong style="color:#fc5c65">БАХ!</strong> ${shooter.name} выбывает!`;
  
      rouletteShots++;
      renderRouletteChamber();
      renderRoulettePlayers();
      updateRouletteInfo();
  
      const alive = roulettePlayers.filter(p => p.alive);
      if (alive.length <= 1) {
        document.getElementById('roulette-fire').disabled = true;
        if (alive.length === 1) {
          setTimeout(() => Sound.win(), 600);
          document.getElementById('roulette-result').innerHTML +=
            `<br>🏆 <strong style="color:#feca57">Победил ${alive[0].name}!</strong>`;
        }
        return;
      }
  
      setTimeout(newRouletteRound, 1500);
      return;
    }
  
    Sound.flip();
    document.getElementById('roulette-result').innerHTML =
      `😌 <strong style="color:#26de81">Щёлк…</strong> Пусто`;
  
    rouletteShots++;
    renderRouletteChamber();
  
    if (rouletteShots >= 6) {
      document.getElementById('roulette-fire').disabled = true;
      Sound.draw();
      document.getElementById('roulette-result').innerHTML +=
        '<br>🤝 Барабан пуст! Ничья.';
      updateRouletteInfo();
      renderRoulettePlayers();
      return;
    }
  
    rouletteTurn = 1 - rouletteTurn;
  
    if (rouletteMode === 'bot' && rouletteTurn === 1) {
      document.getElementById('roulette-fire').disabled = true;
      updateRouletteInfo();
      renderRoulettePlayers();
      setTimeout(botRouletteTurn, 1200);
    } else {
      document.getElementById('roulette-fire').disabled = false;
      updateRouletteInfo();
      renderRoulettePlayers();
    }
  }
  
  function botRouletteTurn() {
    if (rouletteDead) return;
    if (rouletteMode !== 'bot') return;
    if (rouletteTurn !== 1) return;
  
    const currentChamber = rouletteShots;
    const shooter = roulettePlayers[1];
    shooter.shots++;
  
    if (currentChamber === rouletteChamber) {
      shooter.alive = false;
      rouletteDead = true;
      Sound.explosion();
      document.getElementById('roulette-result').innerHTML =
        `💀 <strong style="color:#fc5c65">БАХ!</strong> Бот выбывает!`;
      rouletteShots++;
      renderRouletteChamber();
      renderRoulettePlayers();
      updateRouletteInfo();
  
      setTimeout(() => Sound.win(), 600);
      document.getElementById('roulette-result').innerHTML +=
        `<br>🏆 <strong style="color:#feca57">Ты победил!</strong>`;
      document.getElementById('roulette-fire').disabled = true;
      return;
    }
  
    Sound.flip();
    document.getElementById('roulette-result').innerHTML =
      `😌 <strong style="color:#26de81">Щёлк…</strong> Бот выжил`;
  
    rouletteShots++;
    renderRouletteChamber();
  
    if (rouletteShots >= 6) {
      document.getElementById('roulette-fire').disabled = true;
      Sound.draw();
      document.getElementById('roulette-result').innerHTML +=
        '<br>🤝 Барабан пуст! Ничья.';
      renderRoulettePlayers();
      updateRouletteInfo();
      return;
    }
  
    rouletteTurn = 0;
    document.getElementById('roulette-fire').disabled = false;
    renderRoulettePlayers();
    updateRouletteInfo();
  }
  
  function newRouletteRound() {
    rouletteChamber = Math.floor(Math.random() * 6);
    rouletteShots = 0;
    rouletteDead = false;
  
    const alive = roulettePlayers.filter(p => p.alive);
    rouletteTurn = roulettePlayers.findIndex(p => p.alive);
  
    document.getElementById('roulette-result').innerHTML =
      `🔄 Новый раунд! Осталось игроков: ${alive.length}`;
    document.getElementById('roulette-fire').disabled = false;
    renderRouletteChamber();
    renderRoulettePlayers();
    updateRouletteInfo();
  
    if (rouletteMode === 'bot' && rouletteTurn === 1) {
      document.getElementById('roulette-fire').disabled = true;
      setTimeout(botRouletteTurn, 1200);
    }
  }
  
  // ==================== ИГРА 8: СЛОВА ИЗ СЛОВА ====================
  const wordgameBigWords = [
    { word: 'ПРОГРАММИСТ', letters: 'ПРОГРАММИСТ' },
    { word: 'КОМПЬЮТЕР', letters: 'КОМПЬЮТЕР' },
    { word: 'ГОСУДАРСТВО', letters: 'ГОСУДАРСТВО' },
    { word: 'ПУТЕШЕСТВИЕ', letters: 'ПУТЕШЕСТВИЕ' },
    { word: 'ВООБРАЖЕНИЕ', letters: 'ВООБРАЖЕНИЕ' }
  ];
  
  const wordgameAllowedWords = new Set([
    'МИР','РОТ','ТОМ','СОМ','ПАР','РОГ','МАГ','ТИР','РИМ','МОСТ','ПОСТ','ПОРТ',
    'СОРТ','ТОРГ','СПОРТ','ПРОСТОР','МАРШ','ПИР','ПИРОГ','МОРГ','МОТОР','ПРОГРАММА',
    'КОМ','ПОТ','ТОК','РОК','МЕЛ','МОРЕ','ПОРОГ','КОРМ','МЕТР','ТЕМП','КОМПОТ',
    'ГОСТЬ','РОСТ','ТОРТ','ВОРОТ','ГРОТ','СОР','ВОР','ТОСТ','АРГО',
    'ДОМ','ЛЕС','СОН','НОС','КОТ','ВОЛ','МОЛ','СУП','МАК','РАК','ЛАК','БАК','БОК',
    'ЛУК','СЫР','СОК','СОДА','ВОДА','РОСА','ГОРА','ПОРА','КОРА','РУКА','НОГА','ДОРОГА',
    'МАМА','ПАПА','СЕСТРА','БРАТ','ДОЧЬ','СЫН','ДЕД','БАБА'
  ]);
  
  let wordgameCurrent, wordgameFoundWords, wordgameTimeLeft, wordgameTimer, wordgameScore, wordgameActive;
  
  function resetWordgame() {
    clearInterval(wordgameTimer);
    const pick = wordgameBigWords[Math.floor(Math.random() * wordgameBigWords.length)];
    wordgameCurrent = pick;
    wordgameFoundWords = new Set();
    wordgameScore = 0;
    wordgameTimeLeft = 90;
    wordgameActive = true;
  
    document.getElementById('wordgame-main-word').textContent = pick.word;
    document.getElementById('wordgame-time').textContent = wordgameTimeLeft;
    document.getElementById('wordgame-info').textContent = `Составь слова из букв слова «${pick.word}»`;
    document.getElementById('wordgame-score').textContent = 'Очки: 0 | Слов найдено: 0';
    document.getElementById('wordgame-found').innerHTML = '';
    document.getElementById('wordgame-input').value = '';
    document.getElementById('wordgame-input').disabled = false;
  
    wordgameTimer = setInterval(() => {
      wordgameTimeLeft--;
      document.getElementById('wordgame-time').textContent = wordgameTimeLeft;
      if (wordgameTimeLeft <= 10 && wordgameTimeLeft > 0) Sound.tick();
      if (wordgameTimeLeft <= 0) {
        clearInterval(wordgameTimer);
        wordgameActive = false;
        Sound.lose();
        document.getElementById('wordgame-info').textContent =
          `⏱️ Время вышло! Найдено слов: ${wordgameFoundWords.size}, очков: ${wordgameScore}`;
        document.getElementById('wordgame-input').disabled = true;
      }
    }, 1000);
  }
  
  function submitWord() {
    if (!wordgameActive) return;
    const input = document.getElementById('wordgame-input');
    const word = input.value.trim().toUpperCase();
    if (word.length < 2) return;
  
    const available = wordgameCurrent.letters.split('');
    const used = word.split('');
    for (const letter of used) {
      const idx = available.indexOf(letter);
      if (idx === -1) {
        Sound.wrong();
        document.getElementById('wordgame-info').textContent =
          `❌ В слове «${wordgameCurrent.word}» нет столько букв «${letter}»`;
        input.value = '';
        return;
      }
      available.splice(idx, 1);
    }
  
    if (wordgameFoundWords.has(word)) {
      Sound.wrong();
      document.getElementById('wordgame-info').textContent = `⚠️ Слово «${word}» уже найдено`;
      input.value = '';
      return;
    }
  
    if (!wordgameAllowedWords.has(word)) {
      Sound.wrong();
      document.getElementById('wordgame-info').textContent =
        `❓ Слово «${word}» не найдено в словаре (попробуй другое)`;
      input.value = '';
      return;
    }
  
    Sound.correct();
    wordgameFoundWords.add(word);
    const points = word.length * 10;
    wordgameScore += points;
  
    const foundEl = document.getElementById('wordgame-found');
    const tag = document.createElement('span');
    tag.textContent = `${word} (+${points})`;
    foundEl.appendChild(tag);
  
    document.getElementById('wordgame-score').textContent =
      `Очки: ${wordgameScore} | Слов найдено: ${wordgameFoundWords.size}`;
    document.getElementById('wordgame-info').textContent = `✅ Слово «${word}» принято! +${points}`;
    input.value = '';
    input.focus();
  }
  
  document.addEventListener('keypress', e => {
    if (e.key === 'Enter' && currentGame === 'wordgame') submitWord();
  });
  
  // ==================== ИГРА 9: FLAPPY BIRD ====================
  const flappyCanvas = document.getElementById('flappy-canvas');
  const flappyCtx = flappyCanvas.getContext('2d');
  
  let flappyBird, flappyPipes, flappyScore, flappyBest = 0;
  let flappyRunning = false, flappyGameOver = false;
  let flappyTimer = null;
  const FLAPPY_GRAVITY = 0.5;
  const FLAPPY_JUMP = -8;
  const FLAPPY_PIPE_W = 60;
  const FLAPPY_PIPE_GAP = 140;
  const FLAPPY_PIPE_SPEED = 2.5;
  
  function resetFlappy() {
    stopFlappy();
    flappyBird = { x: 80, y: 250, vy: 0, w: 30, h: 24, rot: 0 };
    flappyPipes = [];
    flappyScore = 0;
    flappyRunning = false;
    flappyGameOver = false;
    updateFlappyInfo();
    drawFlappy();
  }
  
  function updateFlappyInfo() {
    document.getElementById('flappy-info').textContent = `Счёт: ${flappyScore} | Рекорд: ${flappyBest}`;
  }
  
  function flappyJump() {
    if (flappyGameOver) {
      Sound.click();
      resetFlappy();
      return;
    }
    Sound.jump();
    if (!flappyRunning) startFlappyLoop();
    flappyBird.vy = FLAPPY_JUMP;
  }
  
  flappyCanvas.addEventListener('click', flappyJump);
  
  document.addEventListener('keydown', e => {
    if (currentGame !== 'flappy') return;
    if (e.key === ' ' || e.key === 'ArrowUp') {
      e.preventDefault();
      flappyJump();
    }
  });
  
  function startFlappyLoop() {
    flappyRunning = true;
    flappyTimer = setInterval(flappyTick, 1000 / 60);
  }
  
  function stopFlappy() {
    flappyRunning = false;
    if (flappyTimer) {
      clearInterval(flappyTimer);
      flappyTimer = null;
    }
  }
  
  function flappyTick() {
    if (!flappyRunning) return;
  
    flappyBird.vy += FLAPPY_GRAVITY;
    flappyBird.y += flappyBird.vy;
    flappyBird.rot = Math.min(Math.max(flappyBird.vy * 0.05, -0.4), 1.2);
  
    if (flappyBird.y <= 0 || flappyBird.y + flappyBird.h >= flappyCanvas.height) {
      Sound.explosion();
      endFlappyGame();
      return;
    }
  
    if (flappyPipes.length === 0 ||
        flappyPipes[flappyPipes.length - 1].x < flappyCanvas.width - 200) {
      const topH = Math.random() * (flappyCanvas.height - FLAPPY_PIPE_GAP - 100) + 50;
      flappyPipes.push({
        x: flappyCanvas.width,
        top: topH,
        bottom: topH + FLAPPY_PIPE_GAP,
        scored: false
      });
    }
  
    for (const pipe of flappyPipes) {
      pipe.x -= FLAPPY_PIPE_SPEED;
  
      if (flappyBird.x + flappyBird.w > pipe.x &&
          flappyBird.x < pipe.x + FLAPPY_PIPE_W) {
        if (flappyBird.y < pipe.top || flappyBird.y + flappyBird.h > pipe.bottom) {
          Sound.explosion();
          endFlappyGame();
          return;
        }
      }
  
      if (!pipe.scored && pipe.x + FLAPPY_PIPE_W < flappyBird.x) {
        pipe.scored = true;
        flappyScore++;
        Sound.correct();
        if (flappyScore > flappyBest) flappyBest = flappyScore;
        updateFlappyInfo();
      }
    }
  
    flappyPipes = flappyPipes.filter(p => p.x + FLAPPY_PIPE_W > -10);
    drawFlappy();
  }
  
  function drawFlappy() {
    const ctx = flappyCtx;
    ctx.clearRect(0, 0, flappyCanvas.width, flappyCanvas.height);
  
    for (const pipe of flappyPipes) {
      ctx.fillStyle = '#26de81';
      ctx.fillRect(pipe.x, 0, FLAPPY_PIPE_W, pipe.top);
      ctx.fillRect(pipe.x, pipe.bottom, FLAPPY_PIPE_W, flappyCanvas.height - pipe.bottom);
      ctx.strokeStyle = '#1a9e5c';
      ctx.lineWidth = 3;
      ctx.strokeRect(pipe.x, 0, FLAPPY_PIPE_W, pipe.top);
      ctx.strokeRect(pipe.x, pipe.bottom, FLAPPY_PIPE_W, flappyCanvas.height - pipe.bottom);
      ctx.fillStyle = '#48dbfb';
      ctx.fillRect(pipe.x - 5, pipe.top - 20, FLAPPY_PIPE_W + 10, 20);
      ctx.fillRect(pipe.x - 5, pipe.bottom, FLAPPY_PIPE_W + 10, 20);
    }
  
    ctx.save();
    ctx.translate(flappyBird.x + flappyBird.w / 2, flappyBird.y + flappyBird.h / 2);
    ctx.rotate(flappyBird.rot);
    ctx.fillStyle = '#feca57';
    ctx.beginPath();
    ctx.ellipse(0, 0, flappyBird.w / 2, flappyBird.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(6, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fc5c65';
    ctx.beginPath();
    ctx.moveTo(flappyBird.w / 2, 0);
    ctx.lineTo(flappyBird.w / 2 + 10, 4);
    ctx.lineTo(flappyBird.w / 2, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 6;
    ctx.fillText(flappyScore, flappyCanvas.width / 2, 50);
    ctx.shadowBlur = 0;
  
    if (flappyGameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, flappyCanvas.width, flappyCanvas.height);
      ctx.fillStyle = '#fc5c65';
      ctx.font = 'bold 38px Arial';
      ctx.fillText('GAME OVER', flappyCanvas.width / 2, flappyCanvas.height / 2 - 30);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px Arial';
      ctx.fillText(`Счёт: ${flappyScore}`, flappyCanvas.width / 2, flappyCanvas.height / 2 + 15);
      ctx.font = '16px Arial';
      ctx.fillText('Пробел или клик — заново', flappyCanvas.width / 2, flappyCanvas.height / 2 + 50);
    }
  }
  
  function endFlappyGame() {
    flappyGameOver = true;
    stopFlappy();
    drawFlappy();
  }
  
  // ==================== ИГРА 10: МАТЕМАТИКА ====================
  let mathAnswer, mathScore, mathBest = 0, mathLives;
  let mathDifficulty = 1;
  let mathStreak = 0;
  
  function resetMath() {
    mathScore = 0;
    mathLives = 3;
    mathStreak = 0;
    mathDifficulty = 1;
    document.getElementById('math-result').textContent = '';
    document.getElementById('math-input').disabled = false;
    newMathExample();
  }
  
  function newMathExample() {
    let a, b, op, answer;
    const level = mathDifficulty;
  
    if (level === 1) {
      a = Math.floor(Math.random() * 10) + 1;
      b = Math.floor(Math.random() * 10) + 1;
      op = Math.random() < 0.7 ? '+' : '-';
      if (op === '-' && b > a) [a, b] = [b, a];
    } else if (level === 2) {
      a = Math.floor(Math.random() * 20) + 1;
      b = Math.floor(Math.random() * 20) + 1;
      op = ['+', '-', '*'][Math.floor(Math.random() * 3)];
      if (op === '-' && b > a) [a, b] = [b, a];
      if (op === '*') { a = Math.floor(Math.random() * 10) + 1; b = Math.floor(Math.random() * 10) + 1; }
    } else {
      a = Math.floor(Math.random() * 50) + 1;
      b = Math.floor(Math.random() * 30) + 1;
      op = ['+', '-', '*'][Math.floor(Math.random() * 3)];
      if (op === '-' && b > a) [a, b] = [b, a];
      if (op === '*') { a = Math.floor(Math.random() * 12) + 1; b = Math.floor(Math.random() * 12) + 1; }
    }
  
    if (op === '+') answer = a + b;
    else if (op === '-') answer = a - b;
    else answer = a * b;
  
    mathAnswer = answer;
    document.getElementById('math-example').textContent = `${a} ${op} ${b} = ?`;
    document.getElementById('math-info').textContent =
      `Счёт: ${mathScore} | Рекорд: ${mathBest} | Жизни: ${mathLives}`;
    const inp = document.getElementById('math-input');
    inp.value = '';
    inp.focus();
  }
  
  function submitMath() {
    const inp = document.getElementById('math-input');
    const val = parseInt(inp.value);
    const result = document.getElementById('math-result');
  
    if (isNaN(val)) {
      Sound.wrong();
      result.textContent = '⚠️ Введи число';
      return;
    }
  
    if (val === mathAnswer) {
      Sound.correct();
      const points = 10 * mathDifficulty;
      mathScore += points;
      mathStreak++;
      if (mathScore > mathBest) mathBest = mathScore;
  
      if (mathStreak % 5 === 0 && mathDifficulty < 3) {
        mathDifficulty++;
        result.innerHTML = `✅ +${points} очков! Сложность повышена до ${mathDifficulty}`;
      } else {
        result.textContent = `✅ Верно! +${points} очков`;
      }
      newMathExample();
    } else {
      Sound.wrong();
      mathLives--;
      mathStreak = 0;
      if (mathLives <= 0) {
        setTimeout(() => Sound.lose(), 300);
        result.innerHTML = `💀 Игра окончена! Правильный ответ: ${mathAnswer}. Счёт: ${mathScore}`;
        document.getElementById('math-example').textContent = 'Спасибо за игру!';
        document.getElementById('math-info').textContent =
          `Итог: ${mathScore} | Рекорд: ${mathBest}`;
        document.getElementById('math-input').disabled = true;
      } else {
        result.textContent = `❌ Неверно. Правильный ответ: ${mathAnswer}. Жизней: ${mathLives}`;
        newMathExample();
      }
    }
  }
  
  document.addEventListener('keypress', e => {
    if (e.key === 'Enter' && currentGame === 'math') submitMath();
  });
  
  // ==================== ИГРА 11: МОРСКОЙ БОЙ ====================
  const BS_SIZE = 10;
  const BS_SHIPS = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
  
  let bsPlayerBoard, bsEnemyBoard;
  let bsPlayerShips, bsEnemyShips;
  let bsPlacingShipIdx, bsPlacingHorizontal;
  let bsGameStarted, bsPlayerTurn;
  let bsEnemyHits, bsPlayerHits;
  
  function resetBattleship() {
    bsPlayerBoard = Array(BS_SIZE).fill(null).map(() => Array(BS_SIZE).fill(0));
    bsEnemyBoard = Array(BS_SIZE).fill(null).map(() => Array(BS_SIZE).fill(0));
    bsPlayerShips = [];
    bsEnemyShips = [];
    bsPlacingShipIdx = 0;
    bsPlacingHorizontal = true;
    bsGameStarted = false;
    bsPlayerTurn = true;
    bsEnemyHits = 0;
    bsPlayerHits = 0;
  
    document.getElementById('bs-status').textContent = '';
    document.getElementById('bs-info').textContent =
      `Расставь корабли. Клик — поставить, ПКМ — повернуть. Осталось: ${BS_SHIPS.length}`;
    document.getElementById('bs-start').style.display = 'none';
    document.getElementById('bs-random').style.display = 'inline-block';
  
    renderBattleshipBoards();
  }
  
  function renderBattleshipBoards() {
    renderBsBoard('bs-player-board', true);
    renderBsBoard('bs-enemy-board', false);
  }
  
  function renderBsBoard(elId, isPlayer) {
    const el = document.getElementById(elId);
    el.innerHTML = '';
  
    for (let r = 0; r < BS_SIZE; r++) {
      for (let c = 0; c < BS_SIZE; c++) {
        const cell = document.createElement('div');
        cell.className = 'bs-cell';
  
        if (isPlayer) {
          if (bsPlayerBoard[r][c] === 1) cell.classList.add('ship');
          else if (bsPlayerBoard[r][c] === 2) cell.classList.add('hit');
          else if (bsPlayerBoard[r][c] === 3) cell.classList.add('miss');
          else if (bsPlayerBoard[r][c] === 4) cell.classList.add('sunk');
          if (!bsGameStarted) {
            cell.onclick = () => placeShip(r, c);
            cell.oncontextmenu = e => { e.preventDefault(); bsPlacingHorizontal = !bsPlacingHorizontal; };
          }
        } else {
          if (bsEnemyBoard[r][c] === 2) cell.classList.add('hit');
          else if (bsEnemyBoard[r][c] === 3) cell.classList.add('miss');
          else if (bsEnemyBoard[r][c] === 4) cell.classList.add('sunk');
          if (bsGameStarted && bsPlayerTurn) {
            cell.onclick = () => shootEnemy(r, c);
          }
        }
        el.appendChild(cell);
      }
    }
  }
  
  function placeShip(r, c) {
    if (bsGameStarted) return;
    if (bsPlacingShipIdx >= BS_SHIPS.length) return;
  
    const size = BS_SHIPS[bsPlacingShipIdx];
  
    if (!canPlaceShip(bsPlayerBoard, r, c, size, bsPlacingHorizontal)) {
      Sound.wrong();
      document.getElementById('bs-status').textContent = '❌ Здесь нельзя разместить корабль';
      return;
    }
  
    Sound.click();
    for (let i = 0; i < size; i++) {
      const rr = bsPlacingHorizontal ? r : r + i;
      const cc = bsPlacingHorizontal ? c + i : c;
      bsPlayerBoard[rr][cc] = 1;
    }
    bsPlayerShips.push({ size, r, c, horizontal: bsPlacingHorizontal, hits: 0 });
  
    bsPlacingShipIdx++;
    document.getElementById('bs-status').textContent = '';
  
    if (bsPlacingShipIdx >= BS_SHIPS.length) {
      document.getElementById('bs-info').textContent = '✅ Все корабли расставлены! Нажми «В бой!»';
      document.getElementById('bs-start').style.display = 'inline-block';
      document.getElementById('bs-random').style.display = 'none';
    } else {
      document.getElementById('bs-info').textContent =
        `Осталось кораблей: ${BS_SHIPS.length - bsPlacingShipIdx}. Следующий — ${BS_SHIPS[bsPlacingShipIdx]}-палубный`;
    }
    renderBsBoard('bs-player-board', true);
  }
  
  function canPlaceShip(board, r, c, size, horizontal) {
    for (let i = 0; i < size; i++) {
      const rr = horizontal ? r : r + i;
      const cc = horizontal ? c + i : c;
      if (rr >= BS_SIZE || cc >= BS_SIZE) return false;
      if (board[rr][cc] !== 0) return false;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = rr + dr, nc = cc + dc;
          if (nr >= 0 && nr < BS_SIZE && nc >= 0 && nc < BS_SIZE && board[nr][nc] === 1) {
            return false;
          }
        }
      }
    }
    return true;
  }
  
  function randomPlaceShips() {
    bsPlayerBoard = Array(BS_SIZE).fill(null).map(() => Array(BS_SIZE).fill(0));
    bsPlayerShips = [];
    bsPlacingShipIdx = 0;
  
    for (const size of BS_SHIPS) {
      let placed = false;
      let tries = 0;
      while (!placed && tries < 500) {
        const r = Math.floor(Math.random() * BS_SIZE);
        const c = Math.floor(Math.random() * BS_SIZE);
        const horiz = Math.random() < 0.5;
        if (canPlaceShip(bsPlayerBoard, r, c, size, horiz)) {
          for (let i = 0; i < size; i++) {
            const rr = horiz ? r : r + i;
            const cc = horiz ? c + i : c;
            bsPlayerBoard[rr][cc] = 1;
          }
          bsPlayerShips.push({ size, r, c, horizontal: horiz, hits: 0 });
          placed = true;
        }
        tries++;
      }
    }
    bsPlacingShipIdx = BS_SHIPS.length;
    Sound.click();
    document.getElementById('bs-info').textContent = '✅ Корабли расставлены случайно. Нажми «В бой!»';
    document.getElementById('bs-start').style.display = 'inline-block';
    document.getElementById('bs-random').style.display = 'none';
    renderBsBoard('bs-player-board', true);
  }
  
  function randomPlaceEnemyShips() {
    bsEnemyShips = [];
    for (const size of BS_SHIPS) {
      let placed = false;
      let tries = 0;
      while (!placed && tries < 500) {
        const r = Math.floor(Math.random() * BS_SIZE);
        const c = Math.floor(Math.random() * BS_SIZE);
        const horiz = Math.random() < 0.5;
        if (canPlaceShip(bsEnemyBoard, r, c, size, horiz)) {
          for (let i = 0; i < size; i++) {
            const rr = horiz ? r : r + i;
            const cc = horiz ? c + i : c;
            bsEnemyBoard[rr][cc] = 1;
          }
          bsEnemyShips.push({ size, r, c, horizontal: horiz, hits: 0 });
          placed = true;
        }
        tries++;
      }
    }
  }
  
  function startBattleship() {
    if (bsPlacingShipIdx < BS_SHIPS.length) return;
  
    randomPlaceEnemyShips();
    bsGameStarted = true;
    bsPlayerTurn = true;
    Sound.click();
    document.getElementById('bs-info').textContent = '⚔️ Бой начался! Твой ход — стреляй по полю врага';
    document.getElementById('bs-status').textContent = '';
    document.getElementById('bs-start').style.display = 'none';
  
    renderBattleshipBoards();
  }
  
  function shootEnemy(r, c) {
    if (!bsGameStarted || !bsPlayerTurn) return;
    if (bsEnemyBoard[r][c] === 2 || bsEnemyBoard[r][c] === 3 || bsEnemyBoard[r][c] === 4) return;
  
    if (bsEnemyBoard[r][c] === 1) {
      bsEnemyBoard[r][c] = 2;
      bsPlayerHits++;
  
      const ship = findShipAt(bsEnemyShips, r, c);
      if (ship) {
        ship.hits++;
        if (ship.hits >= ship.size) {
          markShipSunk(bsEnemyBoard, ship);
          Sound.sunk();
          document.getElementById('bs-status').textContent = `🔥 Корабль потоплен!`;
        } else {
          Sound.hit();
          document.getElementById('bs-status').textContent = `💥 Попал!`;
        }
      }
  
      if (bsPlayerHits >= BS_SHIPS.reduce((s, x) => s + x, 0)) {
        setTimeout(() => Sound.win(), 400);
        document.getElementById('bs-status').textContent = '🏆 Ты победил! Весь флот врага уничтожен!';
        bsGameStarted = false;
      }
    } else {
      bsEnemyBoard[r][c] = 3;
      Sound.miss();
      document.getElementById('bs-status').textContent = '💦 Мимо! Ход компьютера…';
      bsPlayerTurn = false;
      renderBsBoard('bs-enemy-board', false);
      setTimeout(enemyShoot, 800);
      return;
    }
  
    renderBsBoard('bs-enemy-board', false);
  }
  
  function enemyShoot() {
    if (!bsGameStarted) return;
  
    let target = findWoundedTarget();
  
    if (!target) {
      const candidates = [];
      for (let r = 0; r < BS_SIZE; r++)
        for (let c = 0; c < BS_SIZE; c++)
          if (bsPlayerBoard[r][c] === 0 || bsPlayerBoard[r][c] === 1) candidates.push([r, c]);
  
      if (candidates.length === 0) return;
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }
  
    const [r, c] = target;
  
    if (bsPlayerBoard[r][c] === 1) {
      bsPlayerBoard[r][c] = 2;
      bsEnemyHits++;
  
      const ship = findShipAt(bsPlayerShips, r, c);
      if (ship) {
        ship.hits++;
        if (ship.hits >= ship.size) {
          markShipSunk(bsPlayerBoard, ship);
          Sound.sunk();
          document.getElementById('bs-status').textContent = '💀 Компьютер потопил твой корабль!';
        } else {
          Sound.hit();
          document.getElementById('bs-status').textContent = '💥 Компьютер попал!';
        }
      }
  
      if (bsEnemyHits >= BS_SHIPS.reduce((s, x) => s + x, 0)) {
        setTimeout(() => Sound.lose(), 400);
        document.getElementById('bs-status').textContent = '😢 Компьютер победил! Твой флот уничтожен.';
        bsGameStarted = false;
        renderBsBoard('bs-player-board', true);
        return;
      }
  
      renderBsBoard('bs-player-board', true);
      setTimeout(enemyShoot, 700);
    } else {
      bsPlayerBoard[r][c] = 3;
      Sound.miss();
      document.getElementById('bs-status').textContent = '💦 Компьютер промахнулся! Твой ход.';
      bsPlayerTurn = true;
      renderBsBoard('bs-player-board', true);
      renderBsBoard('bs-enemy-board', false);
    }
  }
  
  function findShipAt(ships, r, c) {
    for (const ship of ships) {
      for (let i = 0; i < ship.size; i++) {
        const rr = ship.horizontal ? ship.r : ship.r + i;
        const cc = ship.horizontal ? ship.c + i : ship.c;
        if (rr === r && cc === c) return ship;
      }
    }
    return null;
  }
  
  function markShipSunk(board, ship) {
    for (let i = 0; i < ship.size; i++) {
      const rr = ship.horizontal ? ship.r : ship.r + i;
      const cc = ship.horizontal ? ship.c + i : ship.c;
      board[rr][cc] = 4;
    }
  }
  
  function findWoundedTarget() {
    for (const ship of bsPlayerShips) {
      if (ship.hits > 0 && ship.hits < ship.size) {
        for (let i = 0; i < ship.size; i++) {
          const rr = ship.horizontal ? ship.r : ship.r + i;
          const cc = ship.horizontal ? ship.c + i : ship.c;
          if (bsPlayerBoard[rr][cc] === 2) {
            const neighbors = [[rr-1,cc],[rr+1,cc],[rr,cc-1],[rr,cc+1]];
            for (const [nr, nc] of neighbors) {
              if (nr >= 0 && nr < BS_SIZE && nc >= 0 && nc < BS_SIZE &&
                  (bsPlayerBoard[nr][nc] === 0 || bsPlayerBoard[nr][nc] === 1)) {
                return [nr, nc];
              }
            }
          }
        }
      }
    }
    return null;
  }
  
  // ==================== ИГРА 12: ГОРОДА ====================
  const citiesList = [
    'Москва','Санкт-Петербург','Новосибирск','Екатеринбург','Казань','Нижний Новгород',
    'Челябинск','Самара','Омск','Ростов-на-Дону','Уфа','Красноярск','Воронеж','Пермь',
    'Волгоград','Краснодар','Саратов','Тюмень','Тольятти','Ижевск','Барнаул','Ульяновск',
    'Иркутск','Хабаровск','Ярославль','Владивосток','Махачкала','Томск','Оренбург','Кемерово',
    'Новокузнецк','Рязань','Астрахань','Набережные Челны','Пенза','Липецк','Киров','Чебоксары',
    'Тула','Калининград','Брянск','Курск','Иваново','Магнитогорск','Тверь','Ставрополь',
    'Сочи','Белгород','Архангельск','Владимир','Севастополь','Симферополь','Курган','Смоленск',
    'Калуга','Череповец','Орёл','Вологда','Мурманск','Якутск','Тамбов','Стерлитамак','Грозный',
    'Кострома','Петрозаводск','Нижний Тагил','Йошкар-Ола','Новороссийск','Химки','Таганрог',
    'Комсомольск-на-Амуре','Сыктывкар','Нальчик','Шахты','Дзержинск','Орск','Братск','Ангарск',
    'Благовещенск','Энгельс','Королёв','Великий Новгород','Старый Оскол','Псков','Мытищи',
    'Люберцы','Южно-Сахалинск','Армавир','Рыбинск','Балашиха','Абакан','Северодвинск','Норильск',
    'Сызрань','Каменск-Уральский','Подольск','Бийск','Новочеркасск','Жуковский','Электросталь'
  ];
  
  let citiesUsed, citiesCurrentLetter, citiesGameActive;
  
  function resetCities() {
    citiesUsed = new Set();
    citiesCurrentLetter = '';
    citiesGameActive = true;
    document.getElementById('cities-result').textContent = '';
    document.getElementById('cities-info').textContent = 'Начни игру — назови любой город!';
    document.getElementById('cities-list').innerHTML = '';
    document.getElementById('cities-input').value = '';
    document.getElementById('cities-input').disabled = false;
    document.getElementById('cities-input').focus();
  }
  
  function normalizeCity(name) {
    return name.trim().toLowerCase().replace(/ё/g, 'е').replace(/[-\s]/g, '');
  }
  
  function cityStartsWith(name, letter) {
    return normalizeCity(name).startsWith(letter);
  }
  
  function lastLetterOf(city) {
    let s = normalizeCity(city);
    const badLetters = ['ь', 'ъ', 'ы', 'й'];
    while (s.length > 0 && badLetters.includes(s[s.length - 1])) {
      s = s.slice(0, -1);
    }
    return s.slice(-1);
  }
  
  function submitCity() {
    if (!citiesGameActive) return;
    const input = document.getElementById('cities-input');
    const answer = input.value.trim();
    const result = document.getElementById('cities-result');
    if (!answer) return;
  
    const found = citiesList.find(c => normalizeCity(c) === normalizeCity(answer));
    if (!found) {
      Sound.wrong();
      result.textContent = `❌ Город «${answer}» не найден в базе. Попробуй другой.`;
      return;
    }
  
    if (citiesUsed.has(normalizeCity(found))) {
      Sound.wrong();
      result.textContent = `⚠️ Город «${found}» уже называли`;
      return;
    }
  
    if (citiesCurrentLetter && !cityStartsWith(found, citiesCurrentLetter)) {
      Sound.wrong();
      result.textContent = `❌ Город должен начинаться на букву «${citiesCurrentLetter.toUpperCase()}»`;
      return;
    }
  
    Sound.correct();
    citiesUsed.add(normalizeCity(found));
    addCityToList(found, false);
    input.value = '';
  
    const lastLetter = lastLetterOf(found);
    citiesCurrentLetter = lastLetter;
  
    result.textContent = `✅ Принято. Жду город на «${lastLetter.toUpperCase()}»…`;
    document.getElementById('cities-info').textContent = 'Компьютер думает…';
  
    setTimeout(() => computerCity(lastLetter), 700);
  }
  
  function computerCity(letter) {
    if (!citiesGameActive) return;
  
    const candidates = citiesList.filter(c =>
      cityStartsWith(c, letter) && !citiesUsed.has(normalizeCity(c))
    );
  
    if (candidates.length === 0) {
      Sound.win();
      document.getElementById('cities-result').innerHTML =
        '🏆 <strong style="color:#feca57">Компьютер не смог найти город! Ты победил!</strong>';
      document.getElementById('cities-info').textContent = 'Победа! 🎉';
      citiesGameActive = false;
      return;
    }
  
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    citiesUsed.add(normalizeCity(pick));
    addCityToList(pick, true);
  
    const last = lastLetterOf(pick);
    citiesCurrentLetter = last;
    document.getElementById('cities-info').textContent =
      `Компьютер: «${pick}». Твой ход — город на «${last.toUpperCase()}»`;
    document.getElementById('cities-result').textContent = '';
    document.getElementById('cities-input').focus();
  }
  
  function addCityToList(city, isComputer) {
    const el = document.getElementById('cities-list');
    const div = document.createElement('div');
    div.className = 'cities-item' + (isComputer ? ' computer' : '');
    div.textContent = (isComputer ? '🤖 ' : '👤 ') + city;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
  }
  
  document.addEventListener('keypress', e => {
    if (e.key === 'Enter' && currentGame === 'cities') submitCity();
  });