const human = 'X';
const bot = 'O';

// State Representation: 
// The board is an array of 9 arrays (stacks). The last element in the array is the top piece.
// e.g., board[4] = [{player: 'O', size: 1}, {player: 'X', size: 3}]
let gameState = {
    board: Array.from({ length: 9 }, () => []),
    inventory: {
        'X': [3, 3, 2, 2, 1, 1], // 3=Large, 2=Medium, 1=Small
        'O': [3, 3, 2, 2, 1, 1]
    }
};

let gameActive = true;
let selectedPiece = null; // Tracks what the human is currently trying to move

const boardElement = document.getElementById('board');
const statusElement = document.getElementById('status');

function render() {
    // 1. Render Board
    boardElement.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.addEventListener('click', () => handleBoardClick(i));

        const stack = gameState.board[i];
        // Only draw the top piece if the stack isn't empty
        if (stack.length > 0) {
            const topPiece = stack[stack.length - 1];
            const pieceEl = createPieceElement(topPiece.player, topPiece.size);
            
            // Highlight if human selected a piece on the board to move
            if (selectedPiece && selectedPiece.source === 'board' && selectedPiece.index === i) {
                pieceEl.classList.add('selected');
            }
            cell.appendChild(pieceEl);
        }
        boardElement.appendChild(cell);
    }

    // 2. Render Inventories
    renderInventory('X', 'inv-X');
    renderInventory('O', 'inv-O');
}
function renderInventory(player, elementId) {
    const invEl = document.getElementById(elementId);
    invEl.innerHTML = `<div class="inv-title" style="color: var(--p${player === 'X' ? '1' : '2'}-color)">${player === 'X' ? 'Your Pieces' : 'Bot Pieces'}</div>`;
    
    const sizes = [...new Set(gameState.inventory[player])].sort((a,b) => b-a);
    
    sizes.forEach(size => {
        const count = gameState.inventory[player].filter(s => s === size).length;
        if (count > 0) {
            const container = document.createElement('div');
            container.style.display = 'flex';
            container.style.gap = '5px';
            container.style.alignItems = 'center';
            
            const pieceEl = createPieceElement(player, size);
            pieceEl.style.position = 'static'; 
            
            if (player === 'X' && gameActive) {
                pieceEl.style.cursor = 'pointer';
                pieceEl.addEventListener('click', () => {
                    // THE FIX: Toggle logic for deselection
                    if (selectedPiece && selectedPiece.source === 'inventory' && selectedPiece.size === size) {
                        selectedPiece = null; // Deselect
                    } else {
                        selectedPiece = { source: 'inventory', size: size, player: 'X' }; // Select
                    }
                    render(); 
                });
                
                if (selectedPiece && selectedPiece.source === 'inventory' && selectedPiece.size === size) {
                    pieceEl.classList.add('selected');
                }
            }
            
            const countLabel = document.createElement('span');
            countLabel.innerText = `x${count}`;
            
            container.appendChild(pieceEl);
            container.appendChild(countLabel);
            invEl.appendChild(container);
        }
    });
}

function createPieceElement(player, size) {
    const el = document.createElement('div');
    el.classList.add('piece', player, `size-${size}`);
    el.innerText = player;
    return el;
}

// Logic for Human clicking on the main board
// Logic for Human clicking on the main board
function handleBoardClick(cellIndex) {
    if (!gameActive) return;

    const stack = gameState.board[cellIndex];
    const topPiece = stack.length > 0 ? stack[stack.length - 1] : null;

    // SEAMLESS UX LOGIC: Clicking your own piece handles selection.
    if (topPiece && topPiece.player === human) {
        // 1. If clicking the exact piece already selected, deselect it.
        if (selectedPiece && selectedPiece.source === 'board' && selectedPiece.index === cellIndex) {
            selectedPiece = null;
            render();
            return;
        }
        
        // 2. Otherwise, seamlessly switch the selection to this newly clicked piece.
        selectedPiece = { source: 'board', index: cellIndex, size: topPiece.size, player: human };
        render();
        return;
    }

    // If clicking an empty square or enemy piece, we must have an active selection to proceed
    if (!selectedPiece) return;

    // Attempt to place/move the selected piece
    const incomingSize = selectedPiece.size;
    const canPlace = !topPiece || incomingSize > topPiece.size; // Must be strictly larger to gobble

    if (canPlace) {
        // Remove from source
        if (selectedPiece.source === 'inventory') {
            const idx = gameState.inventory[human].indexOf(incomingSize);
            gameState.inventory[human].splice(idx, 1);
        } else if (selectedPiece.source === 'board') {
            gameState.board[selectedPiece.index].pop(); // remove from old stack
        }

        // Add to target stack
        gameState.board[cellIndex].push({ player: human, size: incomingSize });
        
        // Critical Mass Explosion Check
        if (gameState.board[cellIndex].length === 3) {
            gameState.board[cellIndex] = []; // Wipe it!
        }

        selectedPiece = null; // Clear selection after a successful move
        render();
        
        // Trigger the Bot
        statusElement.innerText = "Bot is calculating...";
        setTimeout(makeBotMove, 50); 
    }
}
// ==========================================
// THE QUANTUM AI ENGINE (Heuristic Minimax)
// ==========================================

const MAX_DEPTH = 4; // How many turns ahead the bot looks

function checkQuantumWin(boardData, player) {
    const getOwner = (cellIndex) => {
        const stack = boardData[cellIndex];
        return stack.length > 0 ? stack[stack.length - 1].player : null;
    };
    const winCombos = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]
    ];
    return winCombos.some(combo => combo.every(idx => getOwner(idx) === player));
}

// THE HEURISTIC: "Guessing" who is winning based on board state
function evaluateState(boardData) {
    if (checkQuantumWin(boardData, bot)) return 1000;
    if (checkQuantumWin(boardData, human)) return -1000;

    let score = 0;
    
    // Evaluate visible pieces
    for (let i = 0; i < 9; i++) {
        const stack = boardData[i];
        if (stack.length > 0) {
            const top = stack[stack.length - 1];
            // Center is highly valuable, edges less so
            const positionWeight = (i === 4) ? 3 : 1; 
            // Larger pieces are better because they are harder to gobble
            const value = top.size * positionWeight * 10; 
            
            if (top.player === bot) score += value;
            else score -= value;
        }
    }
    return score;
}

// Generate all valid legal moves for a given state
function generateMoves(currentState, player) {
    let moves = [];
    
    // 1. Deploy from Inventory
    const uniqueInventorySizes = [...new Set(currentState.inventory[player])];
    for (const size of uniqueInventorySizes) {
        for (let target = 0; target < 9; target++) {
            const stack = currentState.board[target];
            const topPiece = stack.length > 0 ? stack[stack.length - 1] : null;
            if (!topPiece || size > topPiece.size) {
                moves.push({ type: 'deploy', size: size, target: target });
            }
        }
    }

    // 2. Relocate existing pieces
    for (let source = 0; source < 9; source++) {
        const sourceStack = currentState.board[source];
        if (sourceStack.length > 0 && sourceStack[sourceStack.length - 1].player === player) {
            const movingPiece = sourceStack[sourceStack.length - 1];
            for (let target = 0; target < 9; target++) {
                if (source === target) continue;
                const targetStack = currentState.board[target];
                const topTarget = targetStack.length > 0 ? targetStack[targetStack.length - 1] : null;
                if (!topTarget || movingPiece.size > topTarget.size) {
                    moves.push({ type: 'relocate', source: source, target: target });
                }
            }
        }
    }
    return moves;
}

// Deep clone state to simulate moves without ruining the real game
function cloneState(state) {
    return {
        board: state.board.map(stack => [...stack]),
        inventory: { 'X': [...state.inventory['X']], 'O': [...state.inventory['O']] }
    };
}

// Apply a move to a cloned state
function applyMove(state, move, player) {
    if (move.type === 'deploy') {
        const idx = state.inventory[player].indexOf(move.size);
        state.inventory[player].splice(idx, 1);
        state.board[move.target].push({ player: player, size: move.size });
    } else if (move.type === 'relocate') {
        const movingPiece = state.board[move.source].pop();
        state.board[move.target].push(movingPiece);
    }
    
    // Critical Mass logic
    if (state.board[move.target].length === 3) {
        state.board[move.target] = [];
    }
}

// Depth-Limited Minimax with Alpha-Beta Pruning
function minimaxQuantum(state, depth, alpha, beta, isMaximizing) {
    statesEvaluated++;
    
    // Terminal conditions: Win, Loss, or max depth reached
    if (checkQuantumWin(state.board, bot)) return { score: 1000 - (MAX_DEPTH - depth) };
    if (checkQuantumWin(state.board, human)) return { score: -1000 + (MAX_DEPTH - depth) };
    if (depth === 0) return { score: evaluateState(state.board) };

    const currentPlayer = isMaximizing ? bot : human;
    const moves = generateMoves(state, currentPlayer);
    
    // Tie condition if no moves left
    if (moves.length === 0) return { score: 0 }; 

    let bestMove = null;

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (const move of moves) {
            const simulatedState = cloneState(state);
            applyMove(simulatedState, move, bot);
            const evalResult = minimaxQuantum(simulatedState, depth - 1, alpha, beta, false).score;
            
            if (evalResult > maxEval) {
                maxEval = evalResult;
                bestMove = move;
            }
            alpha = Math.max(alpha, evalResult);
            if (beta <= alpha) break;
        }
        return { score: maxEval, move: bestMove };
    } else {
        let minEval = Infinity;
        for (const move of moves) {
            const simulatedState = cloneState(state);
            applyMove(simulatedState, move, human);
            const evalResult = minimaxQuantum(simulatedState, depth - 1, alpha, beta, true).score;
            
            if (evalResult < minEval) {
                minEval = evalResult;
                bestMove = move;
            }
            beta = Math.min(beta, evalResult);
            if (beta <= alpha) break;
        }
        return { score: minEval, move: bestMove };
    }
}

// The Entry Point for the Bot
function makeBotMove() {
    statesEvaluated = 0;
    const t0 = performance.now();
    
    // Run the engine
    const result = minimaxQuantum(gameState, MAX_DEPTH, -Infinity, Infinity, true);
    
    if (result.move) {
        applyMove(gameState, result.move, bot);
    }
    
    const t1 = performance.now();
    render();
    
    // Check for end game
    if (checkQuantumWin(gameState.board, bot)) {
        statusElement.innerText = "Bot Wins! You got crushed.";
        statusElement.style.color = 'var(--p2-color)';
        gameActive = false;
    } else if (checkQuantumWin(gameState.board, human)) {
        statusElement.innerText = "Human Wins! Impossible!";
        statusElement.style.color = 'var(--p1-color)';
        gameActive = false;
    } else {
        statusElement.innerText = "Your Turn (X) - Select a piece";
        document.getElementById('metrics').innerText = `Depth: ${MAX_DEPTH} | Heuristic States: ${statesEvaluated}\nCompute Time: ${(t1 - t0).toFixed(2)} ms`;
    }
}
// Initialize
render();