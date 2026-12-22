import { capitalize } from '@reverse/string';

import LetterGrid from './LetterGrid';

interface WordSearchDisplayProps {
  word: string;
  grid: string[][];
}

function WordSearchDisplay({ word, grid }: WordSearchDisplayProps) {
  return (
    <div className='flex justify-center'>
      <div className='m-4 bg-white'>
        {/* This element is what gets exported as an image. */}
        <div
          id='wordsearch'
          className='flex flex-col items-center gap-4 p-4 font-cutive'
        >
          {grid.length === 0 ? null : <p>{capitalize(word.toLowerCase())} word search.</p>}
          <LetterGrid grid={grid} />
          {word ? (
            <div className='flex flex-col items-center'>
              <p>Words to find:</p>
              <p>{word}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default WordSearchDisplay;
