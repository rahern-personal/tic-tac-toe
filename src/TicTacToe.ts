import { isValid4x4TicTacToeBoard } from "./BoardValidation";
import { WIN_MASKS } from "./TicTacToeConstants";

export class TicTacToe {

    constructor() {

    }

    public checkWinner(playerBoard: number): boolean {
        for (let i = 0; i < WIN_MASKS.length; i++) {
            if ((playerBoard & WIN_MASKS[i]) === WIN_MASKS[i]) {
              return true;
            }
          }
          return false;
    };

    public anyMovesLeft(playerBoard: string): boolean {
        const emptyCount = playerBoard
        .split('|')
        .filter(s => s === "").length;
        return emptyCount > 0;
    };

    public isGameOver(playerBoard: string): boolean
    {   
        const playerXBoard = this.parsePlayerBoard(playerBoard, true);
        const playerOBoard = this.parsePlayerBoard(playerBoard, false);
        return this.checkWinner(playerXBoard) || this.checkWinner(playerOBoard) || !this.anyMovesLeft(playerBoard);
    };

    public parsePlayerBoard(playerBoard: string, isXPayer: boolean){
        const binaryString = playerBoard
        .split('|')
        .map((char) => {
            if (char === 'x' || char === 'X') return isXPayer ? '1' : '0';
            if (char === 'o' || char === 'O') return isXPayer ? '0' : '1';
            if (char === '') return '0'
            throw new Error(`Unexpected character: ${char}`);
        })
        .join('');
        return parseInt(binaryString, 2);
    }

    public checkValidBoardConfigruation(playerBoard: string): boolean {
        const validCheck = isValid4x4TicTacToeBoard(playerBoard);

        if(!validCheck.result){
            console.log(validCheck.errorMessage);
        }

        return validCheck.result;
    }
}