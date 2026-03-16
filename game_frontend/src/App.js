import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

const BOARD_SIZE = 3;
const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;

const PLAYERS = /** @type {const} */ ({
  X: "X",
  O: "O",
});

// PUBLIC_INTERFACE
function App() {
  /** Theme is kept from template and defaults to light as per style guide. */
  const [theme, setTheme] = useState("light");

  /** Game state */
  const [board, setBoard] = useState(Array(CELL_COUNT).fill(null));
  const [xIsNext, setXIsNext] = useState(true);

  /** Used for keyboard focus ring when using arrow keys */
  const [focusedIndex, setFocusedIndex] = useState(0);

  // Effect to apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const nextPlayer = xIsNext ? PLAYERS.X : PLAYERS.O;

  const winnerInfo = useMemo(() => calculateWinner(board), [board]);
  const winner = winnerInfo?.winner ?? null;
  const winningLine = winnerInfo?.line ?? [];

  const isDraw = useMemo(() => {
    if (winner) return false;
    return board.every((cell) => cell !== null);
  }, [board, winner]);

  const statusText = useMemo(() => {
    if (winner) return `Winner: ${winner}`;
    if (isDraw) return "Draw game";
    return `Next player: ${nextPlayer}`;
  }, [winner, isDraw, nextPlayer]);

  // PUBLIC_INTERFACE
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  function placeMark(index) {
    // Prevent moves after game is decided
    if (winner || isDraw) return;
    // Prevent overwriting a cell
    if (board[index] !== null) return;

    setBoard((prev) => {
      const copy = prev.slice();
      copy[index] = nextPlayer;
      return copy;
    });
    setXIsNext((prev) => !prev);
  }

  // PUBLIC_INTERFACE
  const resetBoardKeepTurn = () => {
    /** Clears board but keeps the current player (useful for quick rematches). */
    setBoard(Array(CELL_COUNT).fill(null));
  };

  // PUBLIC_INTERFACE
  const newGame = () => {
    /** Clears board and resets turn to X. */
    setBoard(Array(CELL_COUNT).fill(null));
    setXIsNext(true);
    setFocusedIndex(0);
  };

  function onCellKeyDown(e, index) {
    // Space/Enter places a mark for keyboard users
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      placeMark(index);
      return;
    }

    // Arrow key navigation across 3x3 grid
    const row = Math.floor(index / BOARD_SIZE);
    const col = index % BOARD_SIZE;

    let next = null;

    switch (e.key) {
      case "ArrowUp":
        next = ((row - 1 + BOARD_SIZE) % BOARD_SIZE) * BOARD_SIZE + col;
        break;
      case "ArrowDown":
        next = ((row + 1) % BOARD_SIZE) * BOARD_SIZE + col;
        break;
      case "ArrowLeft":
        next = row * BOARD_SIZE + ((col - 1 + BOARD_SIZE) % BOARD_SIZE);
        break;
      case "ArrowRight":
        next = row * BOARD_SIZE + ((col + 1) % BOARD_SIZE);
        break;
      default:
        break;
    }

    if (next !== null) {
      e.preventDefault();
      setFocusedIndex(next);
      const el = document.querySelector(`[data-cell-index="${next}"]`);
      if (el && typeof el.focus === "function") el.focus();
    }
  }

  return (
    <div className="App">
      <main className="page">
        <header className="topbar">
          <div className="brand">
            <div className="brandMark" aria-hidden="true">
              TTT
            </div>
            <div className="brandText">
              <h1 className="title">Tic Tac Toe</h1>
              <p className="subtitle">Local two‑player • 3×3 grid</p>
            </div>
          </div>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            type="button"
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>
        </header>

        <section className="card" aria-label="Game panel">
          <div className="statusRow" role="status" aria-live="polite">
            <div className="statusText">{statusText}</div>

            <div className="pillRow" aria-label="Player indicators">
              <div
                className={[
                  "pill",
                  nextPlayer === PLAYERS.X && !winner && !isDraw ? "active" : "",
                  winner === PLAYERS.X ? "winner" : "",
                ].join(" ")}
                aria-label="Player X"
                title="Player X"
              >
                X
              </div>
              <div
                className={[
                  "pill",
                  nextPlayer === PLAYERS.O && !winner && !isDraw ? "active" : "",
                  winner === PLAYERS.O ? "winner" : "",
                ].join(" ")}
                aria-label="Player O"
                title="Player O"
              >
                O
              </div>
            </div>
          </div>

          <div className="boardWrap">
            <div
              className="board"
              role="grid"
              aria-label="Tic tac toe board"
              aria-rowcount={BOARD_SIZE}
              aria-colcount={BOARD_SIZE}
            >
              {board.map((value, index) => {
                const isWinningCell = winningLine.includes(index);
                const isDisabled = Boolean(winner) || Boolean(isDraw) || value !== null;

                return (
                  <button
                    key={index}
                    type="button"
                    className={[
                      "cell",
                      value ? `cell-${value}` : "",
                      isWinningCell ? "cell-winning" : "",
                    ].join(" ")}
                    onClick={() => placeMark(index)}
                    onKeyDown={(e) => onCellKeyDown(e, index)}
                    data-cell-index={index}
                    role="gridcell"
                    aria-rowindex={Math.floor(index / BOARD_SIZE) + 1}
                    aria-colindex={(index % BOARD_SIZE) + 1}
                    aria-label={`Row ${Math.floor(index / BOARD_SIZE) + 1}, Column ${
                      (index % BOARD_SIZE) + 1
                    }${value ? `, ${value}` : ""}`}
                    disabled={isDisabled}
                    tabIndex={index === focusedIndex ? 0 : -1}
                  >
                    <span className="cellValue" aria-hidden="true">
                      {value}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="hint">
              Tip: Use <kbd>Arrow</kbd> keys to move, <kbd>Enter</kbd>/<kbd>Space</kbd> to place.
            </p>
          </div>

          <div className="controls" aria-label="Game controls">
            <button className="btn btn-secondary" type="button" onClick={resetBoardKeepTurn}>
              Reset board
            </button>
            <button className="btn btn-primary" type="button" onClick={newGame}>
              New game
            </button>
          </div>
        </section>

        <footer className="footer">
          <span className="footerText">
            Win detection: 3 in a row • Draw detection when board is full
          </span>
        </footer>
      </main>
    </div>
  );
}

/**
 * Returns winner and the indices that make up the winning line.
 * @param {(null|'X'|'O')[]} squares
 * @returns {{winner: ('X'|'O'), line: number[]} | null}
 */
function calculateWinner(squares) {
  const lines = [
    // Rows
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    // Cols
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    // Diagonals
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const line of lines) {
    const [a, b, c] = line;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line };
    }
  }
  return null;
}

export default App;
