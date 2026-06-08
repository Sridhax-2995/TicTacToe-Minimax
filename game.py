import math
import random

class TicTacToe:
    def __init__(self):
        self.board = [' ' for _ in range(9)]
        self.current_winner = None
        # Track state evaluations for your resume metric!
        self.state_evaluations = 0 

    def print_board(self):
        for row in [self.board[i*3:(i+1)*3] for i in range(3)]:
            print('| ' + ' | '.join(row) + ' |')

    def available_moves(self):
        return [i for i, spot in enumerate(self.board) if spot == ' ']

    def empty_squares(self):
        return ' ' in self.board

    def make_move(self, square, letter):
        if self.board[square] == ' ':
            self.board[square] = letter
            if self.check_winner(square, letter):
                self.current_winner = letter
            return True
        return False

    def check_winner(self, square, letter):
        row_ind = square // 3
        row = self.board[row_ind*3 : (row_ind+1)*3]
        if all([spot == letter for spot in row]):
            return True
        col_ind = square % 3
        column = [self.board[col_ind+i*3] for i in range(3)]
        if all([spot == letter for spot in column]):
            return True
        if square % 2 == 0:
            diagonal1 = [self.board[0], self.board[4], self.board[8]]
            if all([spot == letter for spot in diagonal1]):
                return True
            diagonal2 = [self.board[2], self.board[4], self.board[6]]
            if all([spot == letter for spot in diagonal2]):
                return True
        return False

    # --- THE BRAIN: MINIMAX ALGORITHM ---
    # --- THE OPTIMIZATION: ALPHA-BETA PRUNING ---
    def minimax_alpha_beta(self, state, player, alpha=-math.inf, beta=math.inf):
        max_player = 'O'  # The bot
        other_player = 'X'  # The human

        self.state_evaluations += 1

        if state.current_winner == other_player:
            return {'position': None, 'score': 1 * (len(state.available_moves()) + 1) if other_player == max_player else -1 * (len(state.available_moves()) + 1)}
        elif not state.empty_squares():
            return {'position': None, 'score': 0}

        if player == max_player:
            best = {'position': None, 'score': -math.inf}
        else:
            best = {'position': None, 'score': math.inf}

        for possible_move in state.available_moves():
            state.make_move(possible_move, player)
            sim_score = self.minimax_alpha_beta(state, other_player if player == max_player else max_player, alpha, beta)
            
            state.board[possible_move] = ' '
            state.current_winner = None
            sim_score['position'] = possible_move

            if player == max_player:
                if sim_score['score'] > best['score']:
                    best = sim_score
                alpha = max(alpha, best['score']) # Update Alpha
            else:
                if sim_score['score'] < best['score']:
                    best = sim_score
                beta = min(beta, best['score']) # Update Beta
                
            # THE PRUNING HAPPENS HERE
            if beta <= alpha:
                break 
                
        return best

def play(game, x_player, o_player, print_game=True):
    if print_game:
        game.print_board()
        print('')

    letter = 'X'  # Starting letter
    while game.empty_squares():
        if letter == 'O':
            # Bot's turn
            game.state_evaluations = 0 # Reset counter
            square = game.minimax_alpha_beta(game, letter)['position']
            print(f"Bot (O) evaluated {game.state_evaluations} states and chose square {square}")
        else:
            # Human's turn
            square = None
            while square not in game.available_moves():
                try:
                    square = int(input(f"{letter}'s turn. Input move (0-8): "))
                except ValueError:
                    print("Invalid square. Try again.")

        if game.make_move(square, letter):
            if print_game:
                print(f"{letter} makes a move to square {square}")
                game.print_board()
                print('')

            if game.current_winner:
                if print_game:
                    print(letter + ' wins!')
                return letter

            # Alternate letters
            letter = 'O' if letter == 'X' else 'X'

    if print_game:
        print("It's a tie!")

if __name__ == '__main__':
    g = TicTacToe()
    # 'H' for human control loop, 'B' for bot
    play(g, 'H', 'B', print_game=True)