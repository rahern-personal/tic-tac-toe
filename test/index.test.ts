import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

/**
 * index.ts is a CLI entry point that runs on import, so each test sets
 * process.argv, resets the module cache, and re-imports it while capturing
 * console output.
 */

class ExitCalled extends Error {
  constructor(public code: number | string | null | undefined) {
    super(`process.exit(${code})`);
  }
}

const originalArgv = process.argv;
let logSpy: ReturnType<typeof vi.spyOn>;
let errorSpy: ReturnType<typeof vi.spyOn>;
let exitSpy: ReturnType<typeof vi.spyOn>;

async function runCli(boardArg: string | undefined): Promise<string[]> {
  process.argv = ['node', 'index.js', ...(boardArg === undefined ? [] : [boardArg])];
  vi.resetModules();
  await import('../src/index');
  return logSpy.mock.calls.map((call) => String(call[0]));
}

beforeEach(() => {
  logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  // Throw so execution stops at process.exit, like the real thing.
  exitSpy = vi.spyOn(process, 'exit').mockImplementation(((code) => {
    throw new ExitCalled(code);
  }) as typeof process.exit);
});

afterEach(() => {
  process.argv = originalArgv;
  vi.restoreAllMocks();
});

describe('index (CLI)', () => {
  it('prints nothing for an empty, in-progress board', async () => {
    expect(await runCli('|||||||||||||||')).toEqual([]);
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it('announces X as the winner and that the game is over', async () => {
    expect(await runCli('x|x|x|x|o|o|o|||||||||')).toEqual([
      'Player X is the winner.',
      'Game is over ',
    ]);
  });

  it('announces O as the winner and that the game is over', async () => {
    expect(await runCli('x|x||x|o|o|o|o|x|||||||')).toEqual([
      'Player O is the winner.',
      'Game is over ',
    ]);
  });

  it('reports no moves left and game over for a full board with no winner', async () => {
    expect(await runCli('x|o|x|o|x|o|o|x|o|x|x|o|o|x|o|x')).toEqual([
      'No moves are left.',
      'Game is over ',
    ]);
  });

  it('reports winner, no moves left, and game over for a full winning board', async () => {
    expect(await runCli('x|x|x|x|o|o|x|o|o|x|o|o|o|x|o|x')).toEqual([
      'Player X is the winner.',
      'No moves are left.',
      'Game is over ',
    ]);
  });

  it('accepts uppercase input', async () => {
    expect(await runCli('X|X|X|X|O|O|O|||||||||')).toEqual([
      'Player X is the winner.',
      'Game is over ',
    ]);
  });

  it.each([
    ['too few cells', 'x|o|x', 'Length of playing board must have exactly 16 cells'],
    ['invalid character', 'x|z||||||||||||||', 'Slots in playing board must be values X/x, O/o, or empty'],
    ['turn imbalance', 'x|x||||||||||||||', 'Invalid Playing Board, either X or O should have equal turns'],
  ])('logs the error and exits with code 1 for %s', async (_label, input, message) => {
    await expect(runCli(input)).rejects.toBeInstanceOf(ExitCalled);
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(logSpy.mock.calls.map((c) => c[0])).toEqual([message]);
  });

  it('prints an error with usage and exits with code 1 when no board argument is given', async () => {
    await expect(runCli(undefined)).rejects.toBeInstanceOf(ExitCalled);
    expect(exitSpy).toHaveBeenCalledWith(1);
    const errors = errorSpy.mock.calls.map((c) => String(c[0]));
    expect(errors[0]).toBe('Missing board argument.');
    expect(errors.some((line) => line.startsWith('Usage:'))).toBe(true);
    expect(logSpy).not.toHaveBeenCalled();
  });
});
