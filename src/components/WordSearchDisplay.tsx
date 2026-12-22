import { capitalize } from '@reverse/string';

import LetterGrid from './LetterGrid';
import SolutionHighlight from './SolutionHighlight';

interface WordSearchDisplayProps {
  word: string;
  grid: string[][];
  isSolutionShown: boolean;
}

function WordSearchDisplay({ word, grid, isSolutionShown }: WordSearchDisplayProps) {
  return (
    <div className='overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm'>
      <div className='mx-auto w-fit sm:p-4'>
        {/* This element is what gets exported as an image. */}
        <div
          id='wordsearch'
          className='flex flex-col items-center gap-4 p-4 font-cutive text-black'
        >
          {grid.length === 0 ? null : <p>{capitalize(word.toLowerCase())} word search.</p>}
          <div className='relative'>
            {isSolutionShown ? (
              <SolutionHighlight
                word={word}
                grid={grid}
              />
            ) : null}
            <div className='relative'>
              <LetterGrid grid={grid} />
            </div>
          </div>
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
