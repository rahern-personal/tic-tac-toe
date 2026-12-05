#!/usr/bin/env node
import { TicTacToe } from "./TicTacToe";

const args: string[] = process.argv.slice(2);
const playerBoard = args[0];

if (playerBoard === undefined)
{
    console.error('Missing board argument.');
    console.error('Usage: tic-tac-toe "<board>"');
    console.error('  where <board> is 16 cells separated by "|", each cell X, O, or empty.');
    console.error('  Example: tic-tac-toe "x|o||||x|o|||o|x|||||x"');
    process.exit(1);
}

const tickTacToeEngine: TicTacToe = new TicTacToe();
const isValidBoard = tickTacToeEngine.checkValidBoardConfigruation(playerBoard);

if(!isValidBoard)
{
    process.exit(1);
}

const playerXBoard = tickTacToeEngine.parsePlayerBoard(playerBoard, true);
const playerOBoard = tickTacToeEngine.parsePlayerBoard(playerBoard, false);

if(tickTacToeEngine.checkWinner(playerXBoard))
{
    console.log('Player X is the winner.');
}

if(tickTacToeEngine.checkWinner(playerOBoard))
{
    console.log('Player O is the winner.');
}

if(!tickTacToeEngine.anyMovesLeft(playerBoard))
{
    console.log('No moves are left.')
}

if(tickTacToeEngine.isGameOver(playerBoard)){
    console.log('Game is over ');
}

