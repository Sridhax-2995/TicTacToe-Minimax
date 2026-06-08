const human = 'X';
const ai = 'O';
let board = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let statesEvaluated = 0;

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
        statusElement.innerText = "Bot is calculating...";
        setTimeout(makeAIMove, 50); 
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

function makeAIMove() {
    statesEvaluated = 0;
    const t0 = performance.now();
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
            board[i] = ai;
            let score = minimax(board, 0, -Infinity, Infinity, false);
            board[i] = '';
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    const t1 = performance.now();
    makeMove(bestMove, ai);
    
    if (gameActive) {
        statusElement.innerText = "Your Turn (X)";
        metricsElement.innerText = `Alpha-Beta Pruning Active\nStates Evaluated: ${statesEvaluated}\nTime: ${(t1 - t0).toFixed(2)} ms`;
    }
}

function minimax(newBoard, depth, alpha, beta, isMaximizing) {
    statesEvaluated++;
    if (checkWin(newBoard, ai)) return 10 - depth;
    if (checkWin(newBoard, human)) return depth - 10;
    if (!newBoard.includes('')) return 0;

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = ai;
                let simScore = minimax(newBoard, depth + 1, alpha, beta, false);
                newBoard[i] = '';
                maxEval = Math.max(maxEval, simScore);
                alpha = Math.max(alpha, simScore);
                if (beta <= alpha) break;
            }
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (let i = 0; i < 9; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = human;
                let simScore = minimax(newBoard, depth + 1, alpha, beta, true);
                newBoard[i] = '';
                minEval = Math.min(minEval, simScore);
                beta = Math.min(beta, simScore);
                if (beta <= alpha) break;
            }
        }
        return minEval;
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

// Kickoff the game
initBoard();