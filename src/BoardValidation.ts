import { IValidationOptions } from "./IValidationOptions";
import { IBoardValidationResult } from "./IBoardValidationResult";

export function isValid4x4TicTacToeBoard(
    playerBoard: string,
    options: IValidationOptions = {}
  ): IBoardValidationResult {
    const { checkTurnBalance = true, caseInsensitive = true, xIsFirst = true } = options;
  
    const normalized = caseInsensitive ? playerBoard.toLowerCase() : playerBoard;
    const cells = normalized.split('|');
  
    // A 4x4 board must have exactly 16 cells (15 delimiters)
    if (cells.length !== 16) {
      return {result: false, errorMessage: 'Length of playing board must have exactly 16 cells'};
    }
  
    let xCount = 0;
    let oCount = 0;
  
    for (const cell of cells) {
      if (cell === 'x') {
        xCount++;
      } else if (cell === 'o') {
        oCount++;
      } else if (cell !== '') {
        // Contains invalid characters or whitespace
        return {result: false, errorMessage: 'Slots in playing board must be values X/x, O/o, or empty'};
      }
    }
  
    if (checkTurnBalance) {
      // Assuming X goes first: X can equal O or have 1 more move than O.
      // Assuming O goes first: O can equal X or have 1 more move than X.
      const isValidTurnCount = xIsFirst ? (xCount === oCount || xCount === oCount + 1) : (oCount === xCount || oCount === xCount + 1);
      if (!isValidTurnCount) {
        return {result: false, errorMessage: 'Invalid Playing Board, either X or O should have equal turns'};
      }
    }
  
    return {result: true};
  }