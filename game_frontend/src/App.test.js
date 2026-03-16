import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

test("renders Tic Tac Toe title and status", () => {
  render(<App />);
  expect(screen.getByText(/tic tac toe/i)).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent(/next player/i);
});

test("allows turn-taking and detects a win", () => {
  render(<App />);

  // Click cells to make X win across top row: (0,1,2)
  const cell0 = screen.getByRole("gridcell", { name: /row 1, column 1/i });
  const cell1 = screen.getByRole("gridcell", { name: /row 1, column 2/i });
  const cell2 = screen.getByRole("gridcell", { name: /row 1, column 3/i });

  const cell4 = screen.getByRole("gridcell", { name: /row 2, column 2/i });
  const cell5 = screen.getByRole("gridcell", { name: /row 2, column 3/i });

  // X
  fireEvent.click(cell0);
  // O
  fireEvent.click(cell4);
  // X
  fireEvent.click(cell1);
  // O
  fireEvent.click(cell5);
  // X wins
  fireEvent.click(cell2);

  expect(screen.getByRole("status")).toHaveTextContent(/winner:\s*x/i);
});

test("new game clears the board and resets turn to X", () => {
  render(<App />);

  const cell0 = screen.getByRole("gridcell", { name: /row 1, column 1/i });
  fireEvent.click(cell0);

  fireEvent.click(screen.getByRole("button", { name: /new game/i }));

  expect(screen.getByRole("status")).toHaveTextContent(/next player:\s*x/i);
  // Cell should be empty again
  expect(screen.getByRole("gridcell", { name: /row 1, column 1/i })).toHaveTextContent("");
});
