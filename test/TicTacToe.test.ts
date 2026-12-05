import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TicTacToe } from '../src/TicTacToe';
import { WIN_MASKS } from '../src/TicTacToeConstants';
import cases from './inputs.json';

const board = (cells: string[]) => cells.join('|');
const EMPTY = board(Array(16).fill(''));

/** Converts a 16-bit mask into a board string with `mark` on every set bit (MSB = first cell). */
const boardFromMask = (mask: number, mark: string) =>
  board(
    mask
      .toString(2)
      .padStart(16, '0')
      .split('')
      .map((b) => (b === '1' ? mark : ''))
  );

describe('TicTacToe', () => {
  let game: TicTacToe;

  beforeEach(() => {
    game = new TicTacToe();
  });

  describe('checkWinner', () => {
    it('returns false for an empty bitboard', () => {
      expect(game.checkWinner(0)).toBe(false);
    });

    it('returns true for a full bitboard', () => {
      expect(game.checkWinner(0xffff)).toBe(true);
    });

    it.each(WIN_MASKS.map((m) => [`0x${m.toString(16).padStart(4, '0')}`, m]))(
      'returns true for win mask %s',
      (_label, mask) => {
        expect(game.checkWinner(mask as number)).toBe(true);
      }
    );

    it('returns true when a win mask is a subset of the board', () => {
      expect(game.checkWinner(0x000f | 0x8000)).toBe(true);
    });

    it.each([
      ['three in a row', 0x0007],
      ['three in a column', 0x0111],
      ['three on a diagonal', 0x8420],
      ['three corners', 0x9008],
      ['scattered', 0x1842],
    ])('returns false for %s', (_label, bits) => {
      expect(game.checkWinner(bits)).toBe(false);
    });
  });

  describe('anyMovesLeft', () => {
    it('returns true for an empty board', () => {
      expect(game.anyMovesLeft(EMPTY)).toBe(true);
    });

    it('returns true when exactly one cell is empty', () => {
      const cells = Array(16).fill('x');
      cells[7] = '';
      expect(game.anyMovesLeft(board(cells))).toBe(true);
    });

    it('returns false for a full board', () => {
      expect(game.anyMovesLeft(board(Array(16).fill('o')))).toBe(false);
    });
  });

  describe('parsePlayerBoard', () => {
    it('returns 0 for an empty board for either player', () => {
      expect(game.parsePlayerBoard(EMPTY, true)).toBe(0);
      expect(game.parsePlayerBoard(EMPTY, false)).toBe(0);
    });

    it('maps the first cell to the most significant bit', () => {
      const cells = Array(16).fill('');
      cells[0] = 'x';
      expect(game.parsePlayerBoard(board(cells), true)).toBe(0x8000);
    });

    it('maps the last cell to the least significant bit', () => {
      const cells = Array(16).fill('');
      cells[15] = 'o';
      expect(game.parsePlayerBoard(board(cells), false)).toBe(0x0001);
    });

    it('separates X and O positions', () => {
      const input = 'x|o|x|o|o|x|o|x|x|o|x|o|o|x|o|x';
      const xBits = game.parsePlayerBoard(input, true);
      const oBits = game.parsePlayerBoard(input, false);
      expect(xBits).toBe(0b1010010110100101);
      expect(oBits).toBe(0b0101101001011010);
      expect(xBits & oBits).toBe(0);
      expect(xBits | oBits).toBe(0xffff);
    });

    it('treats uppercase X and O the same as lowercase', () => {
      expect(game.parsePlayerBoard('X|O||||||||||||||', true)).toBe(
        game.parsePlayerBoard('x|o||||||||||||||', true)
      );
      expect(game.parsePlayerBoard('X|O||||||||||||||', false)).toBe(
        game.parsePlayerBoard('x|o||||||||||||||', false)
      );
    });

    it('throws on an unexpected character', () => {
      expect(() => game.parsePlayerBoard('x|z||||||||||||||', true)).toThrow('Unexpected character: z');
    });

    it.each(WIN_MASKS)('round-trips win mask 0x%s', (mask) => {
      expect(game.parsePlayerBoard(boardFromMask(mask, 'x'), true)).toBe(mask);
    });
  });

  describe('isGameOver', () => {
    it('returns false for an empty board', () => {
      expect(game.isGameOver(EMPTY)).toBe(false);
    });

    it('returns true when X has won', () => {
      expect(game.isGameOver('x|x|x|x|o|o|o|||||||||')).toBe(true);
    });

    it('returns true when O has won', () => {
      expect(game.isGameOver('x|x||x|o|o|o|o|x|||||||')).toBe(true);
    });

    it('returns true for a full board with no winner', () => {
      // Taken from the "draw, full board" fixture
      const draw = cases.find((c) => c.name === 'draw, full board')!;
      expect(game.isGameOver(draw.input)).toBe(true);
    });

    it('returns false for an in-progress board with no winner', () => {
      expect(game.isGameOver('x|x|x|o|o|o|||||||||||')).toBe(false);
    });
  });

  describe('checkValidBoardConfigruation', () => {
    let logSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
      logSpy.mockRestore();
    });

    it('returns true and logs nothing for a valid board', () => {
      expect(game.checkValidBoardConfigruation(EMPTY)).toBe(true);
      expect(logSpy).not.toHaveBeenCalled();
    });

    it('returns false and logs the error for an invalid board', () => {
      expect(game.checkValidBoardConfigruation('x|o')).toBe(false);
      expect(logSpy).toHaveBeenCalledWith('Length of playing board must have exactly 16 cells');
    });
  });

  describe('fixtures from inputs.json', () => {
    const validCases = cases.filter((c) => c.expected.valid);

    it.each(validCases)('$name', ({ input, expected }) => {
      const xWins = game.checkWinner(game.parsePlayerBoard(input, true));
      const oWins = game.checkWinner(game.parsePlayerBoard(input, false));
      const winner = xWins && oWins ? 'both' : xWins ? 'x' : oWins ? 'o' : null;

      expect(winner).toBe(expected.winner);
      expect(game.isGameOver(input)).toBe(expected.gameOver);
    });
  });
});
