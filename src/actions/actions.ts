import { WordSearchOptionsActionObject, WordSearchStateActionObject } from './action-types';

export function changeWord(word: string): WordSearchOptionsActionObject {
  return { type: 'CHANGE_WORD', word };
}
export function changeWidth(width: number): WordSearchOptionsActionObject {
  return { type: 'CHANGE_WIDTH', width };
}
export function changeHeight(height: number): WordSearchOptionsActionObject {
  return { type: 'CHANGE_HEIGHT', height };
}

export function generate(word: string, wordsearch: string[][]): WordSearchStateActionObject {
  return { type: 'GENERATE', word, wordsearch };
}
