import { describe, it, expect } from 'vitest';
import { isValid4x4TicTacToeBoard } from '../src/BoardValidation';
import cases from './inputs.json';

const CELL_COUNT_ERROR = 'Length of playing board must have exactly 16 cells';
const INVALID_CHAR_ERROR = 'Slots in playing board must be values X/x, O/o, or empty';
const TURN_ERROR = 'Invalid Playing Board, either X or O should have equal turns';

/** Builds a board string from an array of 16 cells. */
const board = (cells: string[]) => cells.join('|');
const EMPTY = board(Array(16).fill(''));

describe('isValid4x4TicTacToeBoard', () => {
  describe('cell count', () => {
    it('accepts an empty 16-cell board', () => {
      expect(isValid4x4TicTacToeBoard(EMPTY)).toEqual({ result: true });
    });

    it('rejects a board with 15 cells', () => {
      expect(isValid4x4TicTacToeBoard(board(Array(15).fill('')))).toEqual({
        result: false,
        errorMessage: CELL_COUNT_ERROR,
      });
    });

    it('rejects a board with 17 cells', () => {
      expect(isValid4x4TicTacToeBoard(board(Array(17).fill('')))).toEqual({
        result: false,
        errorMessage: CELL_COUNT_ERROR,
      });
    });

    it('rejects an empty string', () => {
      expect(isValid4x4TicTacToeBoard('').errorMessage).toBe(CELL_COUNT_ERROR);
    });

    it('checks cell count before cell contents', () => {
      expect(isValid4x4TicTacToeBoard('z|z').errorMessage).toBe(CELL_COUNT_ERROR);
    });
  });

  describe('cell contents', () => {
    it.each(['a', ' ', 'xx', '0', '-'])('rejects cell value %j', (bad) => {
      const cells = Array(16).fill('');
      cells[5] = bad;
      expect(isValid4x4TicTacToeBoard(board(cells))).toEqual({
        result: false,
        errorMessage: INVALID_CHAR_ERROR,
      });
    });

    it('accepts uppercase X and O by default', () => {
      const cells = Array(16).fill('');
      cells[0] = 'X';
      cells[1] = 'O';
      expect(isValid4x4TicTacToeBoard(board(cells)).result).toBe(true);
    });

    it('rejects uppercase X and O when caseInsensitive is false', () => {
      const cells = Array(16).fill('');
      cells[0] = 'X';
      expect(isValid4x4TicTacToeBoard(board(cells), { caseInsensitive: false })).toEqual({
        result: false,
        errorMessage: INVALID_CHAR_ERROR,
      });
    });

    it('accepts lowercase cells when caseInsensitive is false', () => {
      const cells = Array(16).fill('');
      cells[0] = 'x';
      expect(isValid4x4TicTacToeBoard(board(cells), { caseInsensitive: false }).result).toBe(true);
    });
  });

  describe('turn balance (X first, default)', () => {
    it('accepts equal X and O counts', () => {
      expect(isValid4x4TicTacToeBoard('x|o|x|o||||||||||||').result).toBe(true);
    });

    it('accepts X having one more move than O', () => {
      expect(isValid4x4TicTacToeBoard('x|o|x|||||||||||||').result).toBe(true);
    });

    it('rejects X having two more moves than O', () => {
      expect(isValid4x4TicTacToeBoard('x|x||||||||||||||')).toEqual({
        result: false,
        errorMessage: TURN_ERROR,
      });
    });

    it('rejects O having more moves than X', () => {
      expect(isValid4x4TicTacToeBoard('o|||||||||||||||')).toEqual({
        result: false,
        errorMessage: TURN_ERROR,
      });
    });

    it('accepts imbalanced boards when checkTurnBalance is false', () => {
      expect(isValid4x4TicTacToeBoard('x|x|x|||||||||||||', { checkTurnBalance: false }).result).toBe(true);
    });
  });

  describe('turn balance (O first)', () => {
    const opts = { xIsFirst: false };

    it('accepts O having one more move than X', () => {
      expect(isValid4x4TicTacToeBoard('o|||||||||||||||', opts).result).toBe(true);
    });

    it('accepts equal counts', () => {
      expect(isValid4x4TicTacToeBoard('o|x||||||||||||||', opts).result).toBe(true);
    });

    it('rejects X having more moves than O', () => {
      expect(isValid4x4TicTacToeBoard('x|||||||||||||||', opts).errorMessage).toBe(TURN_ERROR);
    });
  });

  describe('fixtures from inputs.json', () => {
    it.each(cases)('$name', ({ input, expected }) => {
      expect(isValid4x4TicTacToeBoard(input).result).toBe(expected.valid);
    });
  });
});
