/**
 * Game Component - Main 2048 game implementation
 * 
 * This component manages the game state, board logic, user interactions,
 * and communication with the backend API for saving game progress.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { gameService } from '../api/gameService';
import './Game.css';

// Board size constant - 2048 is played on a 4x4 grid
const BOARD_SIZE = 4;

const Game = () => {
  // Game state management using React hooks
  const [board, setBoard] = useState(initializeBoard());  // 4x4 array representing game board
  const [score, setScore] = useState(0);                   // Current game score
  const [gameWon, setGameWon] = useState(false);           // Whether player has reached 2048
  const [gameOver, setGameOver] = useState(false);         // Whether game is over (no moves possible)
  const [gameId, setGameId] = useState(null);              // ID of current game session (from backend)
  const [isLoading, setIsLoading] = useState(false);       // Loading state for API calls
  
  // Authentication and navigation
  const { user, logout } = useAuth();                      // Current user and logout function
  const navigate = useNavigate();                          // React Router navigation hook

  /**
   * Initialize an empty game board.
   * 
   * Creates a 4x4 array filled with zeros, then adds two random tiles (2 or 4)
   * to start the game. This is the standard 2048 game initialization.
   * 
   * @returns {Array<Array<number>>} A 4x4 array representing the game board
   */
  function initializeBoard() {
    // Create empty 4x4 board filled with zeros
    const newBoard = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0));
    // Add two random tiles to start the game
    addRandomTile(newBoard);
    addRandomTile(newBoard);
    return newBoard;
  }

  /**
   * Add a random tile (2 or 4) to an empty cell on the board.
   * 
   * This function finds all empty cells (value 0), randomly selects one,
   * and places either a 2 (90% chance) or 4 (10% chance) tile there.
   * This is called after each valid move in 2048.
   * 
   * @param {Array<Array<number>>} board - The game board to add tile to
   */
  function addRandomTile(board) {
    // Find all empty cells (cells with value 0)
    const emptyCells = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === 0) {
          emptyCells.push({ row: i, col: j });
        }
      }
    }

    // If there are empty cells, randomly place a tile
    if (emptyCells.length > 0) {
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      // 90% chance of 2, 10% chance of 4 (standard 2048 behavior)
      board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  /**
   * Move all tiles to the left and merge identical adjacent tiles.
   * 
   * This is the core move logic for 2048:
   * 1. Remove all zeros (shift tiles left)
   * 2. Merge identical adjacent tiles (doubling their value)
   * 3. Fill remaining spaces with zeros
   * 
   * Example: [2, 0, 2, 4] -> [4, 4, 0, 0]
   * 
   * @param {Array<Array<number>>} board - The game board to move
   * @returns {Array<Array<number>>} New board state after left move
   */
  function moveLeft(board) {
    const newBoard = board.map(row => {
      // Step 1: Remove all zeros (shift tiles left)
      const filtered = row.filter(val => val !== 0);
      
      // Step 2: Merge identical adjacent tiles
      const merged = [];
      let i = 0;

      while (i < filtered.length) {
        // If current tile matches next tile, merge them (double the value)
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
          merged.push(filtered[i] * 2);  // Merge: 2+2=4, 4+4=8, etc.
          i += 2;  // Skip both merged tiles
        } else {
          merged.push(filtered[i]);  // Keep tile as-is
          i += 1;
        }
      }

      // Step 3: Fill remaining spaces with zeros to maintain board size
      while (merged.length < BOARD_SIZE) {
        merged.push(0);
      }

      return merged;
    });

    return newBoard;
  }

  /**
   * Rotate board 90 degrees clockwise.
   * 
   * Used to convert UP/DOWN/RIGHT moves into LEFT moves.
   * This allows us to reuse moveLeft() for all directions.
   * 
   * @param {Array<Array<number>>} board - Board to rotate
   * @returns {Array<Array<number>>} Rotated board
   */
  function rotateBoard(board) {
    // Transpose (columns become rows) and reverse each row
    return board[0].map((_, index) =>
      board.map(row => row[index]).reverse()
    );
  }

  /**
   * Rotate board 90 degrees counter-clockwise.
   * 
   * Used for UP moves - rotates counter-clockwise, moves left, then rotates back.
   * 
   * @param {Array<Array<number>>} board - Board to rotate
   * @returns {Array<Array<number>>} Rotated board
   */
  function rotateBoardCounter(board) {
    // Transpose and reverse differently than clockwise rotation
    return board[0].map((_, index) =>
      board.map(row => row[BOARD_SIZE - 1 - index])
    );
  }

  /**
   * Move tiles in specified direction.
   * 
   * Converts all directions (UP, DOWN, RIGHT) into LEFT moves using rotations.
   * Only adds a new random tile if the board actually changed (valid move).
   * 
   * @param {Array<Array<number>>} board - Current game board
   * @param {string} direction - Direction to move: 'LEFT', 'RIGHT', 'UP', 'DOWN'
   * @returns {Array<Array<number>>} New board state after move
   */
  function move(board, direction) {
    // Create a deep copy of the board to avoid mutating original
    let newBoard = board.map(row => [...row]);

    switch (direction) {
      case 'LEFT':
        // Direct left move
        newBoard = moveLeft(newBoard);
        break;
      case 'RIGHT':
        // Rotate 180 degrees, move left, rotate back
        newBoard = moveLeft(rotateBoard(rotateBoard(newBoard)));
        newBoard = rotateBoard(rotateBoard(newBoard));
        break;
      case 'UP':
        // Rotate counter-clockwise, move left, rotate clockwise
        newBoard = rotateBoardCounter(newBoard);
        newBoard = moveLeft(newBoard);
        newBoard = rotateBoard(newBoard);
        break;
      case 'DOWN':
        // Rotate clockwise, move left, rotate counter-clockwise
        newBoard = rotateBoard(newBoard);
        newBoard = moveLeft(newBoard);
        newBoard = rotateBoardCounter(newBoard);
        break;
      default:
        return board;  // Invalid direction - return unchanged
    }

    // Check if board actually changed (valid move)
    const changed = JSON.stringify(newBoard) !== JSON.stringify(board);

    // Only add new tile if move was valid (board changed)
    if (changed) {
      addRandomTile(newBoard);
    }

    return newBoard;
  }

  /**
   * Calculate total sum of all tiles on the board.
   * 
   * This is used for display purposes. The actual score tracking
   * is done by calculating increments from merges.
   * 
   * @param {Array<Array<number>>} board - Game board
   * @returns {number} Sum of all tile values
   */
  function calculateScore(board) {
    return board.reduce((total, row) => {
      return total + row.reduce((sum, cell) => sum + cell, 0);
    }, 0);
  }
  
  /**
   * Calculate score increment from tile merges.
   * 
   * Compares old and new board states to find merged tiles.
   * When two tiles merge, the new merged tile value is added to score.
   * Example: Two 4s merge to make 8 -> score increases by 8.
   * 
   * @param {Array<Array<number>>} board - New board state
   * @param {Array<Array<number>>} oldBoard - Previous board state
   * @returns {number} Score increment from merges in this move
   */
  function calculateScoreIncrement(board, oldBoard) {
    let increment = 0;
    // Compare each cell position
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        // If merged cell value increased and both are non-zero, it was a merge
        // 0 -> some value is just a new tile, not a merge
        if (board[i][j] > oldBoard[i][j] && board[i][j] !== 0 && oldBoard[i][j] !== 0) {
          increment += board[i][j];  // Add merged tile value to score
        }
      }
    }
    return increment;
  }

  /**
   * Check if player has won (reached 2048 tile).
   * 
   * Scans the entire board for any tile with value >= 2048.
   * 
   * @param {Array<Array<number>>} board - Game board to check
   * @returns {boolean} True if any tile >= 2048, false otherwise
   */
  function checkWin(board) {
    for (let row of board) {
      for (let cell of row) {
        if (cell >= 2048) {
          return true;  // Found 2048 tile - player wins!
        }
      }
    }
    return false;
  }

  /**
   * Check if game is over (no valid moves possible).
   * 
   * Game is over when:
   * 1. Board is full (no empty cells), AND
   * 2. No adjacent tiles have the same value (can't merge)
   * 
   * @param {Array<Array<number>>} board - Game board to check
   * @returns {boolean} True if game is over, false if moves are still possible
   */
  function checkGameOver(board) {
    // First check: Are there any empty cells?
    // If yes, game is not over (can still move)
    for (let row of board) {
      for (let cell of row) {
        if (cell === 0) return false;  // Empty cell found - game continues
      }
    }

    // Second check: Are there any mergeable adjacent tiles?
    // Check each cell with its right and bottom neighbors
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        const cell = board[i][j];
        // Check if adjacent cells have same value (can merge)
        if (
          (j < BOARD_SIZE - 1 && board[i][j + 1] === cell) ||  // Right neighbor
          (i < BOARD_SIZE - 1 && board[i + 1][j] === cell)     // Bottom neighbor
        ) {
          return false;  // Found mergeable tiles - game continues
        }
      }
    }

    // Board is full and no merges possible - game over
    return true;
  }

  /**
   * Handle a game move in the specified direction.
   * 
   * This function:
   * 1. Saves current board state
   * 2. Performs the move
   * 3. Calculates score increment from merges
   * 4. Updates local state
   * 5. Saves to backend (if game session exists)
   * 6. Checks for win/game over conditions
   * 
   * Wrapped in useCallback to prevent unnecessary re-renders.
   * 
   * @param {string} direction - Direction to move: 'LEFT', 'RIGHT', 'UP', 'DOWN'
   */
  const moveGame = useCallback(async (direction) => {
    // Save current board state for score calculation
    const oldBoard = JSON.parse(JSON.stringify(board));  // Deep copy
    
    // Perform the move - returns new board state
    const newBoard = move(board, direction);
    
    // Calculate how much score increased from merges in this move
    const increment = calculateScoreIncrement(newBoard, oldBoard);
    const newScore = score + increment;
    
    // Update local state with new board and score
    setBoard(newBoard);
    setScore(newScore);

    // Save game state to backend if game session exists
    if (gameId) {
      try {
        await gameService.updateGame(gameId, { board: newBoard, score: newScore }, newScore);
      } catch (error) {
        console.error('Failed to update game:', error);
      }
    }

    // Check if player has won (reached 2048)
    if (!gameWon && checkWin(newBoard)) {
      setGameWon(true);  // Show win message
    }

    // Check if game is over (no moves possible)
    if (checkGameOver(newBoard)) {
      setGameOver(true);  // Show game over message
      // End game session in backend
      if (gameId) {
        try {
          await gameService.endGame(gameId);
        } catch (error) {
          console.error('Failed to end game:', error);
        }
      }
    }
  }, [board, score, gameId, gameWon]);

  /**
   * Handle keyboard input for game moves.
   * 
   * Maps arrow key presses to game directions and triggers moves.
   * Prevents default browser scrolling behavior for arrow keys.
   * 
   * @param {KeyboardEvent} e - Keyboard event from window
   */
  const handleKeyDown = useCallback((e) => {
    // Ignore input if game is over
    if (gameOver) return;

    // Map keyboard arrow keys to game directions
    const directionMap = {
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
    };

    // Check if pressed key is an arrow key
    const direction = directionMap[e.key];
    if (direction) {
      e.preventDefault();  // Prevent browser default behavior (scrolling)
      moveGame(direction); // Execute the move
    }
  }, [gameOver, moveGame]);

  /**
   * Start a new game session.
   * 
   * Resets all game state, creates a fresh board, and creates a new
   * game session in the backend database to track this game.
   */
  const startNewGame = async () => {
    // Initialize fresh game board
    const newBoard = initializeBoard();
    
    // Reset all game state
    setBoard(newBoard);       // Reset board to initial state
    setScore(0);              // Reset score to zero
    setGameWon(false);        // Clear win state
    setGameOver(false);       // Clear game over state
    setGameId(null);          // Clear previous game ID

    // Create new game session in backend
    setIsLoading(true);
    try {
      const gameData = await gameService.createGame({ board: newBoard, score: 0 });
      setGameId(gameData.id);  // Store game session ID for future updates
    } catch (error) {
      console.error('Failed to create game:', error);
      // Game continues locally even if backend save fails
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize game when component mounts
  useEffect(() => {
    startNewGame();
  }, []);  // Empty dependency array - only run once on mount

  // Set up keyboard event listeners for arrow key controls
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    // Cleanup: remove event listener when component unmounts
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);  // Re-setup if handleKeyDown changes

  /**
   * Get background color for a tile based on its value.
   * 
   * Each tile value has a specific color to create visual distinction.
   * Colors get darker as values increase (following 2048 color scheme).
   * 
   * @param {number} value - Tile value (0, 2, 4, 8, 16, etc.)
   * @returns {string} Hex color code for the tile
   */
  const getTileColor = (value) => {
    const colors = {
      0: '#eee4da',
      2: '#eee4da',
      4: '#ede0c8',
      8: '#f2b179',
      16: '#f59563',
      32: '#f67c5f',
      64: '#f65e3b',
      128: '#edcf72',
      256: '#edcc61',
      512: '#edc850',
      1024: '#edc53f',
      2048: '#edc22e',
    };
    return colors[value] || '#3c3a32';
  };

  return (
    <div className="game-container">
      <nav className="game-nav">
        <div className="nav-left">
          <h1>2048</h1>
        </div>
        <div className="nav-center">
          <button onClick={startNewGame} className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Loading...' : 'New Game'}
          </button>
        </div>
        <div className="nav-right">
          <Link to="/leaderboard" className="nav-link">Leaderboard</Link>
          <span className="user-info">{user.username}</span>
          <button onClick={logout} className="btn btn-secondary nav-button">
            Logout
          </button>
        </div>
      </nav>

      <div className="game-info">
        <div className="score-container">
          <div className="score-box">
            <div className="score-label">Score</div>
            <div className="score-value">{score}</div>
          </div>
          {user.best_score > 0 && (
            <div className="score-box">
              <div className="score-label">Best</div>
              <div className="score-value">{user.best_score}</div>
            </div>
          )}
        </div>
      </div>

      <div className="game-instructions">
        <p>Use arrow keys to move. Join the tiles to reach 2048!</p>
      </div>

      <div className="game-board-container">
        <div className="game-board">
          {board.map((row, rowIndex) => (
            <div key={rowIndex} className="board-row">
              {row.map((cell, cellIndex) => (
                <div
                  key={`${rowIndex}-${cellIndex}`}
                  className="board-cell"
                  style={{
                    backgroundColor: cell === 0 ? '#eee4da59' : getTileColor(cell),
                  }}
                >
                  {cell !== 0 && (
                    <span
                      className="tile"
                      style={{
                        color: cell >= 8 ? '#f9f6f2' : '#776e65',
                      }}
                    >
                      {cell}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {gameWon && !gameOver && (
          <div className="game-overlay">
            <div className="game-message">
              <h2>You Win!</h2>
              <p>You reached 2048!</p>
              <button onClick={() => setGameWon(false)} className="btn btn-primary">
                Continue Playing
              </button>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="game-overlay">
            <div className="game-message">
              <h2>Game Over!</h2>
              <p>Final Score: {score}</p>
              <button onClick={startNewGame} className="btn btn-primary">
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mobile-controls">
        <div className="control-row">
          <button onClick={() => moveGame('UP')} className="control-btn">
            ↑
          </button>
        </div>
        <div className="control-row">
          <button onClick={() => moveGame('LEFT')} className="control-btn">
            ←
          </button>
          <button onClick={() => moveGame('DOWN')} className="control-btn">
            ↓
          </button>
          <button onClick={() => moveGame('RIGHT')} className="control-btn">
            →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Game;

