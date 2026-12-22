export type WordSearchOptionsActionObject
  = { type: 'CHANGE_WORD', word: string }
  | { type: 'CHANGE_WIDTH', width: number }
  | { type: 'CHANGE_HEIGHT', height: number };

// tslint:disable-next-line: interface-over-type-literal
export type WordSearchStateActionObject
  = { type: 'GENERATE', word: string, wordsearch: string[][] };

export type ActionObject = WordSearchOptionsActionObject | WordSearchStateActionObject;
