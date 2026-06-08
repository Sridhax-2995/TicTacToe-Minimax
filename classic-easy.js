const human = 'X';
const ai = 'O';
let board = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;

const boardElement = document.getElementById('board');
const statusElement = document.getElementById('status');
const metricsElement = document.getElementById('metrics');

function initBoard() {
    boardElement.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.setAttribute('data-index', i);
        cell.addEventListener('click', handleCellClick);
        boardElement.appendChild(cell);
    }
}

function handleCellClick(e) {
    const index = e.target.getAttribute('data-index');
    if (board[index] !== '' || !gameActive) return;

    makeMove(index, human);
    
    if (gameActive) {
        statusElement.innerText = "Bot is thinking...";
        setTimeout(makeAIMove, 200); // Slight delay so it feels human
    }
}

function makeMove(index, player) {
    board[index] = player;
    const cell = document.querySelector(`.cell[data-index='${index}']`);
    cell.innerText = player;
    cell.classList.add(player.toLowerCase());

    if (checkWin(board, player)) {
        statusElement.innerText = `${player} Wins!`;
        statusElement.style.color = player === human ? '#f43f5e' : '#38bdf8';
        gameActive = false;
    } else if (!board.includes('')) {
        statusElement.innerText = "It's a Tie!";
        statusElement.style.color = '#94a3b8';
        gameActive = false;
    }
}

// RULE-BASED HEURISTIC BOT (Medium Difficulty)
function makeAIMove() {
    const t0 = performance.now();
    let bestMove = -1;
    let logicUsed = "";

    // Helper function to test if a move wins the game
    function findWinningMove(player) {
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = player;
                if (checkWin(board, player)) {
                    board[i] = ''; // undo
                    return i;
                }
                board[i] = ''; // undo
            }
        }
        return -1;
    }

    // PRIORITY 1: Can I win right now?
    bestMove = findWinningMove(ai);
    if (bestMove !== -1) {
        logicUsed = "Attacking (Found Win)";
    }

    // PRIORITY 2: Is the human about to win? I must block!
    if (bestMove === -1) {
        bestMove = findWinningMove(human);
        if (bestMove !== -1) {
            logicUsed = "Defensive (Blocked Human)";
        }
    }

    // PRIORITY 3: Take the center if it's open (it's the best square)
    if (bestMove === -1 && board[4] === '') {
        bestMove = 4;
        logicUsed = "Positional (Took Center)";
    }

    // PRIORITY 4: Pick a random available square
    if (bestMove === -1) {
        let availableSpots = [];
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') availableSpots.push(i);
        }
        bestMove = availableSpots[Math.floor(Math.random() * availableSpots.length)];
        logicUsed = "Random Fallback";
    }

    const t1 = performance.now();
    makeMove(bestMove, ai);
    
    if (gameActive) {
        statusElement.innerText = "Your Turn (X)";
        metricsElement.innerText = `Decision Rule: ${logicUsed}\nCompute Time: ${(t1 - t0).toFixed(2)} ms`;
    }
}

function checkWin(boardState, player) {
    const winCombos = [ [0,1,2], [3,4,5], [6,7,8], [0,3,6], [1,4,7], [2,5,8], [0,4,8], [2,4,6] ];
    return winCombos.some(combo => combo.every(index => boardState[index] === player));
}

function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    statusElement.innerText = "Your Turn (X)";
    statusElement.style.color = '#f8fafc';
    metricsElement.innerText = "Awaiting first move...";
    initBoard();
}

initBoard();