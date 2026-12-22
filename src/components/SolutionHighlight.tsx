import { findWord } from '../utils/word-search-generator';

interface SolutionHighlightProps {
  word: string;
  grid: string[][];
}

/**
 * A line through the word, to be placed behind a grid of the same size.
 */
function SolutionHighlight({ word, grid }: SolutionHighlightProps) {
  const location = findWord(grid, word);

  if (!location) {
    return null;
  }

  const { start, end } = location;

  // Percentages keep the line on the middle of the cells, whatever their size.
  function getX(x: number) {
    return `${((x + 0.5) / grid[0].length) * 100}%`;
  }
  function getY(y: number) {
    return `${((y + 0.5) / grid.length) * 100}%`;
  }

  return (
    <svg
      aria-hidden
      className='absolute inset-0 size-full overflow-visible'
    >
      <line
        x1={getX(start.x)}
        y1={getY(start.y)}
        x2={getX(end.x)}
        y2={getY(end.y)}
        strokeWidth={15}
        strokeLinecap='round'
        className='stroke-yellow-300'
      />
    </svg>
  );
}

export default SolutionHighlight;
