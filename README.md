# 🎉 Tic-Stack-Toe & Game Engine Suite 🎮

Welcome to the Game Engine Suite! This is a robust, multi-tiered web-based game project designed to demonstrate advanced state-space search algorithms and data structure management. It features multiple distinct play modules including:

* 👫 **Two Player Mode** (standard local play with a friend)
* 🤖 **Medium Bot** (rule-based heuristic AI prioritizing win-strikes and defense)
* 🧠 **Impossible Bot** (unbeatable AI using the Minimax algorithm with alpha-beta pruning)
* 🌌 **Tic-Stack-Toe [V2]** (custom 3D variant using Depth-Limited Search and heuristics to handle an exploding state space)

---

## 🚀 Features

* Clean, modern UI with a sleek dark theme 🌙
* Responsive 3x3 grid board with interactive hover and click states
* Multiple game modes routed through a centralized Hub menu
* **Algorithmic Optimization:** Minimax engine utilizes Alpha-Beta pruning to reduce unnecessary state evaluations by over 90%
* **Advanced Data Structures:** Tic-Stack-Toe uses an array of LIFO Stacks to handle pieces covering and uncovering each other
* **Critical Mass Mechanics:** Stacking 3 pieces in V2 triggers a localized board wipe, vastly increasing the branching factor
* **Performance Metrics:** Real-time green terminal display showing algorithm decision latency, evaluated states, and logic rules used per turn
* Fully built in native HTML5, CSS3, and Vanilla JavaScript (No external libraries)

---

## 💻 Technical Architecture 

While standard Tic-Tac-Toe has a very small branching factor, the **Tic-Stack-Toe** variant was engineered specifically to test the limits of browser-based AI calculation. 

Because pieces can move, stack, and trigger board wipes, calculating all terminal states is computationally too heavy. To solve this, the V2 bot uses a **Depth-Limited Minimax Search** (restricted to a horizon of 3 moves) combined with a **Custom Heuristic Evaluation Function**. The bot mathematically "guesses" who is winning based on piece mass and center-board control to execute optimal moves within strict time limits.

---

## 🛠️ How to Play

No installation required! Just clone the repository and launch the hub:

1. Clone the repo: `git clone https://github.com/Sridhax-2995/TicTacToe-Minimax.git`
2. Open the folder and double-click `index.html` in your browser.
3. Select your engine module and try to beat the math!