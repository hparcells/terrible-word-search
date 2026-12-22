type Direction =
  'UP' | 'UP_RIGHT' | 'RIGHT' | 'DOWN_RIGHT' | 'DOWN' | 'DOWN_LEFT' | 'LEFT' | 'UP_LEFT';
type Vector = [number, number];
type Grid = (string | null)[][];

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

export interface WordLocation {
  start: { x: number; y: number };
  end: { x: number; y: number };
}

interface EmptyCell {
  x: number;
  y: number;
  options: string[];
}

/** Give up on generating after this long. */
const TIME_LIMIT_MS = 15000;
/** How long to work before letting the browser handle input and repaint. */
const SLICE_DURATION_MS = 50;

// Direction vectors as [dx, dy]
const DIRECTION_VECTORS: Record<Direction, Vector> = {
  UP: [0, -1],
  UP_RIGHT: [1, -1],
  RIGHT: [1, 0],
  DOWN_RIGHT: [1, 1],
  DOWN: [0, 1],
  DOWN_LEFT: [-1, 1],
  LEFT: [-1, 0],
  UP_LEFT: [-1, -1]
};

const ALL_DIRECTIONS = Object.values(DIRECTION_VECTORS);

// Every line through the grid is covered once by these four directions. The
// other four are handled by also looking for the reversed word.
const CANONICAL_DIRECTIONS: Vector[] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, 1]
];

/**
 * Whether `target` can be read starting at (x, y) and going along (dx, dy).
 * Out of bounds and empty cells never match.
 */
function matchesAt(grid: Grid, target: string, x: number, y: number, [dx, dy]: Vector): boolean {
  const endY = y + dy * (target.length - 1);

  if (y < 0 || y >= grid.length || endY < 0 || endY >= grid.length) {
    return false;
  }

  for (let i = 0; i < target.length; i++) {
    if (grid[y + dy * i][x + dx * i] !== target[i]) {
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

  for (const direction of CANONICAL_DIRECTIONS) {
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        count += targets.filter((target) => matchesAt(grid, target, x, y, direction)).length;
      }
    }
  }

  return count;
}

/**
 * Find the first and last letters of a word in a grid, or null if it isn't there.
 */
export function findWord(grid: string[][], word: string): WordLocation | null {
  for (const direction of ALL_DIRECTIONS) {
    const [dx, dy] = direction;

    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (matchesAt(grid, word, x, y, direction)) {
          return {
            start: { x, y },
            end: { x: x + dx * (word.length - 1), y: y + dy * (word.length - 1) }
          };
        }
      }
    }
  }

  return null;
}

/**
 * Whether placing `letter` in the empty cell (x, y) would complete another
 * occurrence of the word. Only looks at lines which pass through the cell.
 */
function wouldCreateOccurrence(
  grid: Grid,
  x: number,
  y: number,
  letter: string,
  targets: string[]
): boolean {
  grid[y][x] = letter;

  const createsOccurrence = CANONICAL_DIRECTIONS.some((direction) => {
    const [dx, dy] = direction;

    return targets.some((target) => {
      for (let back = 0; back < target.length; back++) {
        if (matchesAt(grid, target, x - dx * back, y - dy * back, direction)) {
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

  for (let i = shuffled.length - 1; i > 0; i--) {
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

  for (const direction of Object.keys(DIRECTION_VECTORS) as Direction[]) {
    const [dx, dy] = DIRECTION_VECTORS[direction];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const endX = x + dx * (word.length - 1);
        const endY = y + dy * (word.length - 1);

        if (endX >= 0 && endX < width && endY >= 0 && endY < height) {
          placements.push({ x, y, direction });
        }
      }
    }
  }

  return placements;
}

function placeWord(grid: Grid, word: string, { x, y, direction }: WordSearchAnswer): void {
  const [dx, dy] = DIRECTION_VECTORS[direction];

  for (let i = 0; i < word.length; i++) {
    grid[y + dy * i][x + dx * i] = word[i];
  }
}

/**
 * Find the cell with the fewest safe letters, or null if there are no cells.
 */
function findMostConstrainedCell(emptyCells: Map<number, EmptyCell>): EmptyCell | null {
  let mostConstrained: EmptyCell | null = null;

  for (const cell of emptyCells.values()) {
    if (mostConstrained === null || cell.options.length < mostConstrained.options.length) {
      mostConstrained = cell;
    }
  }

  return mostConstrained;
}

/**
 * Fill every empty cell with letters from the word without creating another
 * occurrence of it. Returns false if it reaches a cell with no safe letter.
 *
 * Always fills the cell with the fewest safe letters next. The safe letters of
 * each cell are cached, as filling a cell only affects the cells in line with
 * it that are less than a word's length away.
 *
 * This yields wherever it's fine to pause. See `runInSlices`.
 */
function* fillGrid(grid: Grid, letters: string[], targets: string[]): Generator<void, boolean> {
  const width = grid[0].length;
  const emptyCells = new Map<number, EmptyCell>();

  function getSafeLetters(x: number, y: number) {
    return letters.filter((letter) => !wouldCreateOccurrence(grid, x, y, letter, targets));
  }
  function fillCell({ x, y, options }: EmptyCell) {
    grid[y][x] = options[Math.floor(Math.random() * options.length)];
    emptyCells.delete(y * width + x);

    for (const [dx, dy] of ALL_DIRECTIONS) {
      for (let step = 1; step < targets[0].length; step++) {
        const nx = x + dx * step;
        const ny = y + dy * step;
        const neighbor = emptyCells.get(ny * width + nx);

        // Going past the side of the grid gives the key of a cell in another row.
        if (neighbor?.x === nx) {
          neighbor.options = getSafeLetters(nx, ny);
        }
      }
    }
  }

  for (let y = 0; y < grid.length; y++) {
    yield;

    for (let x = 0; x < width; x++) {
      if (grid[y][x] === null) {
        emptyCells.set(y * width + x, { x, y, options: getSafeLetters(x, y) });
      }
    }
  }

  let cell = findMostConstrainedCell(emptyCells);

  while (cell) {
    yield;

    if (cell.options.length === 0) {
      return false;
    }

    fillCell(cell);
    cell = findMostConstrainedCell(emptyCells);
  }

  return true;
}

/**
 * Try placements in a random order until one can be filled. Returns null if
 * none of them can.
 */
function* findWordSearch({
  word,
  size: { width, height }
}: WordSearchGenerationOptions): Generator<void, WordSearchResult | null> {
  const letters = Array.from(new Set(word));
  // A palindrome reads the same both ways, so only look for it once.
  const reversed = word.split('').reverse().join('');
  const targets = word === reversed ? [word] : [word, reversed];

  for (const placement of shuffle(getValidPlacements(word, width, height))) {
    const grid: Grid = Array.from({ length: height }, () => Array<string | null>(width).fill(null));
    placeWord(grid, word, placement);

    const isFilled = yield* fillGrid(grid, letters, targets);

    if (isFilled && countOccurrences(grid, targets) === 1) {
      return {
        grid: grid as string[][],
        // The answer is 1-indexed.
        answer: { x: placement.x + 1, y: placement.y + 1, direction: placement.direction }
      };
    }
  }

  return null;
}

/**
 * Run a task to completion, pausing now and then so the page stays responsive.
 * Rejects with `timeoutMessage` if it isn't done by the deadline.
 */
async function runInSlices<T>(
  task: Generator<void, T>,
  deadline: number,
  timeoutMessage: string
): Promise<T> {
  const sliceEnd = Date.now() + SLICE_DURATION_MS;
  let result = task.next();

  while (!result.done && Date.now() < sliceEnd) {
    result = task.next();
  }

  if (result.done) {
    return result.value;
  }
  if (Date.now() >= deadline) {
    throw new Error(timeoutMessage);
  }

  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

  return runInSlices(task, deadline, timeoutMessage);
}

function validateOptions({ word, size: { width, height } }: WordSearchGenerationOptions): void {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Error('The width and height must be whole numbers greater than zero.');
  }
  if (word.length < 3) {
    throw new Error('The word must be at least three characters long.');
  }
  if (word.length > width && word.length > height) {
    throw new Error('The word is too long to fit. Try a larger size.');
  }
  if (new Set(word).size === 1) {
    throw new Error(
      'The word must have at least two different letters, otherwise it would appear more than once.'
    );
  }
}

/**
 * Generate a terrible word search: one word, hidden exactly once, surrounded
 * by nothing but its own letters.
 *
 * Rejects if the options are invalid, or if no word search is found within the
 * time limit.
 */
export async function generateTerribleWordSearch(
  options: WordSearchGenerationOptions
): Promise<WordSearchResult> {
  validateOptions(options);

  const { word } = options;
  const result = await runInSlices(
    findWordSearch(options),
    Date.now() + TIME_LIMIT_MS,
    `Took too long to generate a word search for "${word}". Try again, or use a smaller size or a different word.`
  );

  if (!result) {
    throw new Error(
      `Could not generate a word search for "${word}". Try a different size or word.`
    );
  }

  return result;
}
