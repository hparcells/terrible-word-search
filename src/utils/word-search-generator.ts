type Direction = 'UP' | 'UP_RIGHT' | 'RIGHT' | 'DOWN_RIGHT' | 'DOWN' | 'DOWN_LEFT' | 'LEFT' | 'UP_LEFT';
type Vector = [number, number];
type Grid = Array<Array<string | null>>;

export interface WordSearchGenerationOptions {
  word: string;
  size: {
    width: number;
    height: number;
  };
}

export interface WordSearchAnswer {
  x: number;
  y: number;
  direction: Direction;
}

export interface WordSearchResult {
  grid: string[][];
  answer: WordSearchAnswer;
}

interface EmptyCell {
  x: number;
  y: number;
  options: string[];
}

/** Give up on generating after this long. */
const TIME_LIMIT_MS = 15000;
/** How long to work before letting the browser handle input and repaint. */
const YIELD_INTERVAL_MS = 50;

// Direction vectors as [dx, dy]
const DIRECTION_VECTORS: Record<Direction, Vector> = {
  UP:         [ 0, -1],
  UP_RIGHT:   [ 1, -1],
  RIGHT:      [ 1,  0],
  DOWN_RIGHT: [ 1,  1],
  DOWN:       [ 0,  1],
  DOWN_LEFT:  [-1,  1],
  LEFT:       [-1,  0],
  UP_LEFT:    [-1, -1]
};

const ALL_DIRECTIONS = Object.values(DIRECTION_VECTORS);

// Every line through the grid is covered once by these four directions. The
// other four are handled by also looking for the reversed word.
const CANONICAL_DIRECTIONS: Vector[] = [[1, 0], [0, 1], [1, 1], [-1, 1]];

/**
 * Whether `target` can be read starting at (x, y) and going along (dx, dy).
 * Out of bounds and empty cells never match.
 */
function matchesAt(grid: Grid, target: string, x: number, y: number, [dx, dy]: Vector): boolean {
  for(let i = 0; i < target.length; i++) {
    const row = grid[y + dy * i];

    if(!row || row[x + dx * i] !== target[i]) {
      return false;
    }
  }

  return true;
}

/**
 * Count how many times any of the targets appear in the grid.
 */
function countOccurrences(grid: Grid, targets: string[]): number {
  let count = 0;

  for(const direction of CANONICAL_DIRECTIONS) {
    for(let y = 0; y < grid.length; y++) {
      for(let x = 0; x < grid[y].length; x++) {
        count += targets.filter(target => matchesAt(grid, target, x, y, direction)).length;
      }
    }
  }

  return count;
}

/**
 * Whether placing `letter` in the empty cell (x, y) would complete another
 * occurrence of the word. Only looks at lines which pass through the cell.
 */
function wouldCreateOccurrence(grid: Grid, x: number, y: number, letter: string, targets: string[]): boolean {
  grid[y][x] = letter;

  const createsOccurrence = CANONICAL_DIRECTIONS.some(direction => {
    const [dx, dy] = direction;

    return targets.some(target => {
      for(let back = 0; back < target.length; back++) {
        if(matchesAt(grid, target, x - dx * back, y - dy * back, direction)) {
          return true;
        }
      }

      return false;
    });
  });

  grid[y][x] = null;

  return createsOccurrence;
}

/**
 * Get a shuffled copy of an array using Fisher-Yates.
 */
function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];

  for(let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

/**
 * Find every position and direction where the word fits in the grid.
 */
function getValidPlacements(word: string, width: number, height: number): WordSearchAnswer[] {
  const placements: WordSearchAnswer[] = [];

  for(const direction of Object.keys(DIRECTION_VECTORS) as Direction[]) {
    const [dx, dy] = DIRECTION_VECTORS[direction];

    for(let y = 0; y < height; y++) {
      for(let x = 0; x < width; x++) {
        const endX = x + dx * (word.length - 1);
        const endY = y + dy * (word.length - 1);

        if(endX >= 0 && endX < width && endY >= 0 && endY < height) {
          placements.push({ x, y, direction });
        }
      }
    }
  }

  return placements;
}

function placeWord(grid: Grid, word: string, { x, y, direction }: WordSearchAnswer): void {
  const [dx, dy] = DIRECTION_VECTORS[direction];

  for(let i = 0; i < word.length; i++) {
    grid[y + dy * i][x + dx * i] = word[i];
  }
}

/**
 * Create a function to call regularly during generation. It throws once the
 * time limit is reached, and pauses now and then so the page stays responsive.
 */
function createCheckpoint(word: string): () => Promise<void> | undefined {
  const deadline = Date.now() + TIME_LIMIT_MS;
  let lastYield = Date.now();

  return () => {
    const now = Date.now();

    if(now >= deadline) {
      throw new Error(`Took too long to generate a word search for "${word}". Try again, or use a smaller size or a different word.`);
    }
    if(now - lastYield < YIELD_INTERVAL_MS) {
      return undefined;
    }

    return new Promise<void>(resolve => setTimeout(() => {
      lastYield = Date.now();
      resolve();
    }, 0));
  };
}

/**
 * Fill every empty cell with letters from the word without creating another
 * occurrence of it. Returns false if it reaches a cell with no safe letter.
 *
 * Always fills the cell with the fewest safe letters next. The safe letters of
 * each cell are cached, as filling a cell only affects the cells in line with
 * it that are less than a word's length away.
 */
async function fillGrid(
  grid: Grid,
  letters: string[],
  targets: string[],
  checkpoint: () => Promise<void> | undefined
): Promise<boolean> {
  const getSafeLetters = (x: number, y: number) =>
    letters.filter(letter => !wouldCreateOccurrence(grid, x, y, letter, targets));

  const width = grid[0].length;
  const emptyCells = new Map<number, EmptyCell>();

  for(let y = 0; y < grid.length; y++) {
    await checkpoint();

    for(let x = 0; x < width; x++) {
      if(grid[y][x] === null) {
        emptyCells.set(y * width + x, { x, y, options: getSafeLetters(x, y) });
      }
    }
  }

  while(emptyCells.size > 0) {
    // Only wait when there is a pause, as awaiting for every cell is slow.
    const pause = checkpoint();
    if(pause) {
      await pause;
    }

    let next: EmptyCell | undefined;
    emptyCells.forEach(cell => {
      if(!next || cell.options.length < next.options.length) {
        next = cell;
      }
    });

    const { x, y, options } = next as unknown as EmptyCell;
    if(options.length === 0) {
      return false;
    }

    grid[y][x] = options[Math.floor(Math.random() * options.length)];
    emptyCells.delete(y * width + x);

    for(const [dx, dy] of ALL_DIRECTIONS) {
      for(let step = 1; step < targets[0].length; step++) {
        const nx = x + dx * step;
        const ny = y + dy * step;
        const neighbor = nx >= 0 && nx < width ? emptyCells.get(ny * width + nx) : undefined;

        if(neighbor) {
          neighbor.options = getSafeLetters(nx, ny);
        }
      }
    }
  }

  return true;
}

/**
 * Generate a terrible word search: one word, hidden exactly once, surrounded
 * by nothing but its own letters.
 *
 * Tries placements in a random order until one can be filled. Rejects if the
 * options are invalid, or if no word search is found within the time limit.
 */
export async function generateTerribleWordSearch(options: WordSearchGenerationOptions): Promise<WordSearchResult> {
  const { word, size: { width, height } } = options;

  if(!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Error('The width and height must be whole numbers greater than zero.');
  }
  if(word.length < 3) {
    throw new Error('The word must be at least three characters long.');
  }
  if(word.length > width && word.length > height) {
    throw new Error('The word is too long to fit. Try a larger size.');
  }

  const letters = Array.from(new Set(word.split('')));
  if(letters.length === 1) {
    throw new Error('The word must have at least two different letters, otherwise it would appear more than once.');
  }

  // A palindrome reads the same both ways, so only look for it once.
  const reversed = word.split('').reverse().join('');
  const targets = word === reversed ? [word] : [word, reversed];

  const checkpoint = createCheckpoint(word);

  for(const placement of shuffle(getValidPlacements(word, width, height))) {
    const grid: Grid = Array.from({ length: height }, () => Array(width).fill(null));
    placeWord(grid, word, placement);

    if(await fillGrid(grid, letters, targets, checkpoint) && countOccurrences(grid, targets) === 1) {
      return {
        grid: grid as string[][],
        // The answer is 1-indexed.
        answer: { x: placement.x + 1, y: placement.y + 1, direction: placement.direction }
      };
    }
  }

  throw new Error(`Could not generate a word search for "${word}". Try a different size or word.`);
}
