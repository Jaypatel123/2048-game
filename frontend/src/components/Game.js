import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { gameService } from '../api/gameService';
import './Game.css';

const BOARD_SIZE = 4;

const Game = () => {
  const [board, setBoard] = useState(initializeBoard());
  const [score, setScore] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameId, setGameId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Initialize empty board
  function initializeBoard() {
    const newBoard = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0));
    addRandomTile(newBoard);
    addRandomTile(newBoard);
    return newBoard;
  }

  // Add random tile (2 or 4)
  function addRandomTile(board) {
    const emptyCells = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === 0) {
          emptyCells.push({ row: i, col: j });
        }
      }
    }

    if (emptyCells.length > 0) {
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  // Move tiles left and merge
  function moveLeft(board) {
    const newBoard = board.map(row => {
      const filtered = row.filter(val => val !== 0);
      const merged = [];
      let i = 0;

      while (i < filtered.length) {
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
          merged.push(filtered[i] * 2);
          i += 2;
        } else {
          merged.push(filtered[i]);
          i += 1;
        }
      }

      while (merged.length < BOARD_SIZE) {
        merged.push(0);
      }

      return merged;
    });

    return newBoard;
  }

  // Rotate board 90 degrees clockwise
  function rotateBoard(board) {
    return board[0].map((_, index) =>
      board.map(row => row[index]).reverse()
    );
  }

  // Rotate board counter-clockwise
  function rotateBoardCounter(board) {
    return board[0].map((_, index) =>
      board.map(row => row[BOARD_SIZE - 1 - index])
    );
  }

  // Move tiles in different directions
  function move(board, direction) {
    let newBoard = board.map(row => [...row]);

    switch (direction) {
      case 'LEFT':
        newBoard = moveLeft(newBoard);
        break;
      case 'RIGHT':
        newBoard = moveLeft(rotateBoard(rotateBoard(newBoard)));
        newBoard = rotateBoard(rotateBoard(newBoard));
        break;
      case 'UP':
        newBoard = rotateBoardCounter(newBoard);
        newBoard = moveLeft(newBoard);
        newBoard = rotateBoard(newBoard);
        break;
      case 'DOWN':
        newBoard = rotateBoard(newBoard);
        newBoard = moveLeft(newBoard);
        newBoard = rotateBoardCounter(newBoard);
        break;
      default:
        return board;
    }

    // Check if board changed
    const changed = JSON.stringify(newBoard) !== JSON.stringify(board);

    if (changed) {
      addRandomTile(newBoard);
    }

    return newBoard;
  }

  // Calculate score - just return the sum of all tiles (for display purposes)
  // The actual score increment happens on merges
  function calculateScore(board) {
    return board.reduce((total, row) => {
      return total + row.reduce((sum, cell) => sum + cell, 0);
    }, 0);
  }
  
  // Calculate score increment from merges
  function calculateScoreIncrement(board, oldBoard) {
    let increment = 0;
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] > oldBoard[i][j] && board[i][j] !== 0 && oldBoard[i][j] !== 0) {
          // A tile increased in value, which means it was merged
          increment += board[i][j];
        }
      }
    }
    return increment;
  }

  // Check if game is won
  function checkWin(board) {
    for (let row of board) {
      for (let cell of row) {
        if (cell >= 2048) {
          return true;
        }
      }
    }
    return false;
  }

  // Check if game is over
  function checkGameOver(board) {
    // Check for empty cells
    for (let row of board) {
      for (let cell of row) {
        if (cell === 0) return false;
      }
    }

    // Check for possible merges
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        const cell = board[i][j];
        if (
          (j < BOARD_SIZE - 1 && board[i][j + 1] === cell) ||
          (i < BOARD_SIZE - 1 && board[i + 1][j] === cell)
        ) {
          return false;
        }
      }
    }

    return true;
  }

  // Move game - wrapped in useCallback to avoid recreating on every render
  const moveGame = useCallback(async (direction) => {
    const oldBoard = JSON.parse(JSON.stringify(board)); // Deep copy
    const newBoard = move(board, direction);
    
    // Calculate score increment from merges
    const increment = calculateScoreIncrement(newBoard, oldBoard);
    const newScore = score + increment;
    
    setBoard(newBoard);
    setScore(newScore);

    // Save game state
    if (gameId) {
      try {
        await gameService.updateGame(gameId, { board: newBoard, score: newScore }, newScore);
      } catch (error) {
        console.error('Failed to update game:', error);
      }
    }

    // Check win condition
    if (!gameWon && checkWin(newBoard)) {
      setGameWon(true);
    }

    // Check game over
    if (checkGameOver(newBoard)) {
      setGameOver(true);
      if (gameId) {
        try {
          await gameService.endGame(gameId);
        } catch (error) {
          console.error('Failed to end game:', error);
        }
      }
    }
  }, [board, score, gameId, gameWon]);

  // Handle keyboard input
  const handleKeyDown = useCallback((e) => {
    if (gameOver) return;

    const directionMap = {
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
    };

    const direction = directionMap[e.key];
    if (direction) {
      e.preventDefault();
      moveGame(direction);
    }
  }, [gameOver, moveGame]);

  // Start new game
  const startNewGame = async () => {
    const newBoard = initializeBoard();
    setBoard(newBoard);
    setScore(0);
    setGameWon(false);
    setGameOver(false);
    setGameId(null);

    // Create new game session
    setIsLoading(true);
    try {
      const gameData = await gameService.createGame({ board: newBoard, score: 0 });
      setGameId(gameData.id);
    } catch (error) {
      console.error('Failed to create game:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load saved game
  useEffect(() => {
    startNewGame();
  }, []);

  // Setup keyboard listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Get tile color based on value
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

