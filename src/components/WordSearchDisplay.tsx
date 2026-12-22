import React from 'react';
import { capitalize } from '@reverse/string';

import LetterGrid from './LetterGrid';

interface WordSearchDisplayProps {
  word: string;
  grid: string[][];
}

function WordSearchDisplay({ word, grid }: WordSearchDisplayProps) {
  return (
    <div id='wordsearch-wrapper-wrapper'>
      <div id='wordsearch-wrapper'>
        {/* This element is what gets exported as an image. */}
        <div id='wordsearch'>
          {grid.length === 0 ? null : <p>{capitalize(word.toLowerCase())} word search.</p>}
          <LetterGrid grid={grid} />
          {
            word
              ? <div id='wordsearch-word'>
                  <p style={{ marginBottom: '-12px' }}>Words to find:</p>
                  <p>{word}</p>
                </div>
              : null
          }
        </div>
      </div>
    </div>
  );
}

export default WordSearchDisplay;
