let board = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let currentPlayer = 'X'; // Toggles between X and O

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
    metricsElement.innerText = "PvP Mode Active";
}

function handleCellClick(e) {
    const index = e.target.getAttribute('data-index');
    if (board[index] !== '' || !gameActive) return;

    // Make the move for whoever's turn it is
    board[index] = currentPlayer;
    e.target.innerText = currentPlayer;
    e.target.classList.add(currentPlayer.toLowerCase());

    if (checkWin(board, currentPlayer)) {
        statusElement.innerText = `${currentPlayer} Wins!`;
        statusElement.style.color = currentPlayer === 'X' ? '#f43f5e' : '#38bdf8';
        gameActive = false;
    } else if (!board.includes('')) {
        statusElement.innerText = "It's a Tie!";
        statusElement.style.color = '#94a3b8';
        gameActive = false;
    } else {
        // Switch players
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusElement.innerText = `${currentPlayer}'s Turn`;
    }
}

function checkWin(boardState, player) {
    const winCombos = [ [0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6] ];
    return winCombos.some(combo => combo.every(index => boardState[index] === player));
}

function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    currentPlayer = 'X';
    statusElement.innerText = "X's Turn";
    statusElement.style.color = '#f8fafc';
    initBoard();
}

initBoard();