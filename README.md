# 4x4 Tic-Tac-Toe Solver

A Node.js command-line program that takes a 4x4 Tic-Tac-Toe board, checks that the board is valid, and reports the winner (if any) and whether the game is over.

## Prerequisites

- [Node.js](https://nodejs.org/) (a current LTS release or newer)
- npm (comes with Node.js)

Install the dependencies once from the project root:

```sh
npm install
```

## Running the program

Build the program, then run it with a board string as the only argument:

```sh
npm run build
node dist/index.js "x|x|x|x|o|o|o|||||||||"
```

Output:

```
Player X is the winner.
Game is over 
```

To skip the build step, run the TypeScript source directly with `tsx`:

```sh
npx tsx src/index.ts "x|x|x|x|o|o|o|||||||||"
```

### Installing as a command

To run the program as `tic-tac-toe` from any folder, build it and link it globally:

```sh
npm run build
npm link
tic-tac-toe "x|x|x|x|o|o|o|||||||||"
```

To remove the command later, run `npm unlink -g tic-tac-toe`.

> **Always put the board in quotes.** The `|` character is the pipe operator in every shell (bash, PowerShell, cmd). Without quotes, the shell splits the board into separate commands.

### Other scripts

| Command             | What it does                                          |
| ------------------- | ----------------------------------------------------- |
| `npm run build`     | Bundles `src/index.ts` into `dist/index.js` with esbuild |
| `npm run dev`       | Same as `build`, but rebuilds whenever a file changes |
| `npm run typecheck` | Type-checks the source with `tsc`, without writing output |

### Program output

The program prints one line for each condition that applies:

| Message                   | When                                   |
| ------------------------- | -------------------------------------- |
| `Player X is the winner.` | X has a winning pattern                |
| `Player O is the winner.` | O has a winning pattern                |
| `No moves are left.`      | Every cell is filled                   |
| `Game is over `           | Someone has won, or no moves are left  |

An in-progress board with no winner prints nothing.

### Exit codes

| Code | Meaning                                                                 |
| ---- | ----------------------------------------------------------------------- |
| `0`  | The board was valid and was evaluated                                   |
| `1`  | The board argument was missing or invalid (the reason is printed first) |

## Board input format

The board is a single string of **16 cells separated by `|`**, so it always contains exactly 15 `|` characters. Cells are read left to right, top to bottom:

```
 1 |  2 |  3 |  4
 5 |  6 |  7 |  8
 9 | 10 | 11 | 12
13 | 14 | 15 | 16
```

Each cell must be one of:

| Value         | Meaning               |
| ------------- | --------------------- |
| `x` or `X`    | Player X              |
| `o` or `O`    | Player O              |
| *(nothing)*   | Empty cell            |

Spaces and any other characters are not allowed, even inside an empty cell.

### Validation rules

A board is rejected (with exit code `1`) when any of these is true:

| Problem                                  | Message                                                          |
| ---------------------------------------- | ---------------------------------------------------------------- |
| No board argument                        | `Missing board argument.` followed by usage help                 |
| Not exactly 16 cells                     | `Length of playing board must have exactly 16 cells`             |
| A cell is not X, O, or empty             | `Slots in playing board must be values X/x, O/o, or empty`       |
| Move counts are impossible               | `Invalid Playing Board, either X or O should have equal turns`   |

X always moves first, so a valid board has **either the same number of X's and O's, or one more X than O**.

### Winning patterns

A player wins by holding all four cells of any of these patterns:

- Any **row** (4 patterns)
- Any **column** (4 patterns)
- Either **diagonal** (2 patterns)
- Any **2x2 square** (9 patterns)
- The **four corners** (1 pattern)

The program does not check whether a board could have come from a real game. If both players hold a winning pattern, it reports both as winners.

### Example boards

```sh
# Empty board: nothing printed
node dist/index.js "|||||||||||||||"

# X wins (top row)
node dist/index.js "x|x|x|x|o|o|o|||||||||"

# X wins (main diagonal)
node dist/index.js "x|o||||x|o|||o|x|||||x"

# X wins (top-left 2x2 square)
node dist/index.js "x|x|||x|x|||o|o|o|||||"

# Draw: no winner, no moves left
node dist/index.js "x|o|x|o|x|o|o|x|o|x|x|o|o|x|o|x"

# Invalid: X has two more moves than O
node dist/index.js "x|x||||||||||||||"
```

More examples, with expected results, are in [test/inputs.json](test/inputs.json).

## Debugging in VS Code

The project includes a ready-made debug configuration in [.vscode/launch.json](.vscode/launch.json).

1. Open the project folder in VS Code.
2. Set breakpoints in any file under `src/`.
3. Open the **Run and Debug** view (`Ctrl+Shift+D`), choose **Launch Program**, and press `F5`.

Before launching, VS Code runs the `esbuild` task from [.vscode/tasks.json](.vscode/tasks.json), which runs `npm run build`. The program then runs from `dist/index.js`, and source maps map your breakpoints back to the TypeScript files. Output appears in the integrated terminal.

To debug a different board, change the `args` value in [.vscode/launch.json](.vscode/launch.json):

```jsonc
"args": ["x|x|x|x|o|o|o|||||||||"],
```

### Debugging the tests

1. Open a **JavaScript Debug Terminal** (Command Palette → `Debug: JavaScript Debug Terminal`).
2. Set breakpoints in `src/` or `test/`.
3. Run `npm test` in that terminal. The debugger stops at your breakpoints.

## Running the tests

The tests use [Vitest](https://vitest.dev/) and are in the [test/](test/) folder:

| File                                                      | What it tests                                             |
| --------------------------------------------------------- | --------------------------------------------------------- |
| [test/BoardValidation.test.ts](test/BoardValidation.test.ts) | Board validation rules and options                        |
| [test/TicTacToe.test.ts](test/TicTacToe.test.ts)             | Winner detection, board parsing, game-over and moves-left checks |
| [test/index.test.ts](test/index.test.ts)                     | The command-line program's output and exit codes          |

The `TicTacToe` and validation tests also run every case in [test/inputs.json](test/inputs.json).

Run all tests once:

```sh
npm test
```

Re-run tests automatically when files change:

```sh
npm run test:watch
```

Run a single test file:

```sh
npx vitest run test/TicTacToe.test.ts
```

## Project structure

```
src/
  index.ts                 Command-line entry point
  TicTacToe.ts             Winner detection and board parsing
  BoardValidation.ts       Board validation rules
  TicTacToeConstants.ts    Bitmasks for every winning pattern
  IValidationOptions.ts    Validation options type
  IBoardValidationResult.ts  Validation result type
test/
  *.test.ts                Vitest test files
  inputs.json              Example boards with expected results
```
