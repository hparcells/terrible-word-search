import { findWord, generateTerribleWordSearch, WordSearchResult } from './word-search-generator';

// Generation is random, so check a number of grids for each case.
const GRIDS_PER_CASE = 25;

const DIRECTIONS: Record<string, number[]> = {
  UP: [0, -1],
  UP_RIGHT: [1, -1],
  RIGHT: [1, 0],
  DOWN_RIGHT: [1, 1],
  DOWN: [0, 1],
  DOWN_LEFT: [-1, 1],
  LEFT: [-1, 0],
  UP_LEFT: [-1, -1]
};

function readLetters(
  grid: string[][],
  [x, y]: number[],
  [dx, dy]: number[],
  length: number
): string {
  return Array.from({ length }, (_, i) => grid.at(y + dy * i)?.at(x + dx * i) ?? '').join('');
}

function isInside(grid: string[][], x: number, y: number): boolean {
  return y >= 0 && y < grid.length && x >= 0 && x < grid[y].length;
}

function countWord(grid: string[][], word: string): number {
  const last = word.length - 1;
  const matches = grid.flatMap((row, y) =>
    row.flatMap((_, x) =>
      Object.values(DIRECTIONS).filter(
        ([dx, dy]) =>
          isInside(grid, x + dx * last, y + dy * last) &&
          readLetters(grid, [x, y], [dx, dy], word.length) === word
      )
    )
  ).length;
  const isPalindrome = word === word.split('').reverse().join('');

  // Palindromes are found once from each end.
  return isPalindrome ? matches / 2 : matches;
}

describe('countWord', () => {
  it('counts words in every direction', () => {
    const grid = ['CAT', 'AAA', 'TAC'].map((row) => row.split(''));

    expect(countWord(grid, 'CAT')).toBe(4);
    expect(countWord(grid, 'DOG')).toBe(0);
  });

  it('counts a palindrome once', () => {
    expect(countWord([['N', 'O', 'O', 'N']], 'NOON')).toBe(1);
  });
});

describe.each([
  { word: 'KAYAK', width: 15, height: 15, description: 'a palindrome' },
  { word: 'BANANA', width: 15, height: 15, description: 'repeating letters' },
  { word: 'CAT', width: 10, height: 10, description: 'a short word' },
  { word: 'TOO', width: 10, height: 10, description: 'a double letter' },
  { word: 'MISSISSIPPI', width: 20, height: 12, description: 'a wide grid' },
  { word: 'HELLO', width: 4, height: 12, description: 'a grid narrower than the word' }
])('$word in $width x $height ($description)', ({ word, width, height }) => {
  let results: WordSearchResult[] = [];
  let grids: string[][][] = [];

  beforeAll(async () => {
    results = await Promise.all(
      Array.from({ length: GRIDS_PER_CASE }, () =>
        generateTerribleWordSearch({ word, size: { width, height } })
      )
    );

    grids = results.map(({ grid }) => grid);
  });

  it('is the right size', () => {
    expect(grids).toHaveLength(GRIDS_PER_CASE);

    grids.forEach((grid) => {
      expect(grid).toHaveLength(height);
      expect(grid.map((row) => row.length)).toEqual(Array(height).fill(width));
    });
  });

  it('has the word', () => {
    grids.forEach((grid) => {
      expect(countWord(grid, word)).toBeGreaterThan(0);
    });
  });

  it('has the word exactly once', () => {
    grids.forEach((grid) => {
      expect(countWord(grid, word)).toBe(1);
    });
  });

  it('gives the position and direction of the word', () => {
    results.forEach(({ grid, answer: { x, y, direction } }) => {
      // The answer is 1-indexed.
      expect(readLetters(grid, [x - 1, y - 1], DIRECTIONS[direction], word.length)).toBe(word);
    });
  });

  it('only has letters from the word', () => {
    const letters = new Set(word);

    grids.forEach((grid) => {
      expect(grid.flat().filter((letter) => !letters.has(letter))).toEqual([]);
    });
  });
});

describe('invalid options', () => {
  it.each(['', 'A', 'AB'])('rejects "%s" for being too short', async (word) => {
    await expect(
      generateTerribleWordSearch({ word, size: { width: 10, height: 10 } })
    ).rejects.toThrow('The word must be at least three characters long.');
  });

  it('rejects a word with only one different letter', async () => {
    await expect(
      generateTerribleWordSearch({ word: 'AAA', size: { width: 10, height: 10 } })
    ).rejects.toThrow('The word must have at least two different letters');
  });

  it('rejects a word longer than both the width and height', async () => {
    await expect(
      generateTerribleWordSearch({ word: 'BANANA', size: { width: 5, height: 5 } })
    ).rejects.toThrow('The word is too long to fit. Try a larger size.');
  });

  it.each([
    [0, 10],
    [10, 0],
    [-5, 10],
    [10.5, 10],
    [10, 10.5],
    [NaN, 10],
    [10, Infinity]
  ])('rejects a size of %d x %d', async (width, height) => {
    await expect(
      generateTerribleWordSearch({ word: 'KAYAK', size: { width, height } })
    ).rejects.toThrow('The width and height must be whole numbers greater than zero.');
  });
});

describe('time limit', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('gives up after 15 seconds', async () => {
    const start = 1_000_000;
    let now = start;

    // Every look at the clock takes 100 milliseconds.
    jest.spyOn(Date, 'now').mockImplementation(() => {
      now += 100;

      return now;
    });

    await expect(
      generateTerribleWordSearch({ word: 'KAYAK', size: { width: 50, height: 50 } })
    ).rejects.toThrow('Took too long to generate a word search for "KAYAK".');

    expect(now - start).toBeGreaterThanOrEqual(15_000);
    expect(now - start).toBeLessThan(16_000);
  });
});

describe('findWord', () => {
  function createGrid(width: number, height: number): string[][] {
    return Array.from({ length: height }, () => Array<string>(width).fill('.'));
  }
  function createGridWithWord(word: string, [x, y]: number[], [dx, dy]: number[]): string[][] {
    const grid = createGrid(9, 9);

    word.split('').forEach((letter, i) => {
      grid[y + dy * i][x + dx * i] = letter;
    });

    return grid;
  }

  it.each(Object.entries(DIRECTIONS))('finds a word going %s', (_, [dx, dy]) => {
    const grid = createGridWithWord('CAT', [4, 4], [dx, dy]);

    expect(findWord(grid, 'CAT')).toEqual({
      start: { x: 4, y: 4 },
      end: { x: 4 + dx * 2, y: 4 + dy * 2 }
    });
  });

  it.each([
    { corner: 'top left', from: [0, 0], directions: ['RIGHT', 'DOWN', 'DOWN_RIGHT'] },
    { corner: 'top right', from: [8, 0], directions: ['LEFT', 'DOWN', 'DOWN_LEFT'] },
    { corner: 'bottom left', from: [0, 8], directions: ['RIGHT', 'UP', 'UP_RIGHT'] },
    { corner: 'bottom right', from: [8, 8], directions: ['LEFT', 'UP', 'UP_LEFT'] }
  ])('finds words from the $corner corner', ({ from: [x, y], directions }) => {
    directions.forEach((direction) => {
      const [dx, dy] = DIRECTIONS[direction];

      // The word is as long as the grid, so it also ends at an edge.
      expect(findWord(createGridWithWord('CROCODILE', [x, y], [dx, dy]), 'CROCODILE')).toEqual({
        start: { x, y },
        end: { x: x + dx * 8, y: y + dy * 8 }
      });
    });
  });

  it('returns null when the word is not there', () => {
    expect(findWord(createGrid(9, 9), 'CAT')).toBeNull();
    expect(findWord([], 'CAT')).toBeNull();
  });

  it('does not find part of a word', () => {
    expect(findWord(createGridWithWord('CA', [4, 4], [1, 0]), 'CAT')).toBeNull();
  });

  it('does not continue a word past the edge', () => {
    const grid = [
      ['.', 'C', 'A'],
      ['T', '.', '.'],
      ['.', '.', '.']
    ];

    expect(findWord(grid, 'CAT')).toBeNull();
  });
});
