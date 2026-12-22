'use client';

import { useState } from 'react';
import { toBlob } from 'html-to-image';
import { saveAs } from 'file-saver';

import ActionButtons from './ActionButtons';
import OptionsForm, { Options } from './OptionsForm';
import SolutionCheckbox from './SolutionCheckbox';
import WordSearchDisplay from './WordSearchDisplay';

import { defaultWordSearch } from '../utils/default-word-search';
import { useStoredState } from '../utils/use-stored-state';
import { generateTerribleWordSearch } from '../utils/word-search-generator';

const defaultOptions: Options = {
  word: '',
  size: {
    width: 25,
    height: 20
  }
};

function App() {
  const [options, setOptions] = useStoredState('word-search-options', defaultOptions);
  const [wordsearch, setWordsearch] = useStoredState('word-search-state', defaultWordSearch);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSolutionShown, setIsSolutionShown] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    const { word, size } = options;

    setError('');
    setIsGenerating(true);

    try {
      const { grid } = await generateTerribleWordSearch({
        word,
        size: {
          width: Number(size.width),
          height: Number(size.height)
        }
      });

      setWordsearch({ word, wordsearch: grid });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    }

    setIsGenerating(false);
  }
  function handleExport() {
    const domNode = document.getElementById('wordsearch');

    if (domNode) {
      toBlob(domNode, {
        height: domNode.clientHeight,
        backgroundColor: '#ffffff',
        // Export at the same size on every screen.
        pixelRatio: 1
      }).then((blob) => {
        if (blob) {
          saveAs(blob, `${options.word.toLowerCase()}.png`);
        }
      });
    }
  }

  return (
    <div>
      <OptionsForm
        options={options}
        onChange={setOptions}
      />
      <ActionButtons
        isGenerating={isGenerating}
        onGenerate={handleGenerate}
        onExport={handleExport}
      />
      <SolutionCheckbox
        isChecked={isSolutionShown}
        onChange={setIsSolutionShown}
      />
      {error ? (
        <p
          role='alert'
          className='mt-2 text-red-800'
        >
          {error}
        </p>
      ) : null}
      <WordSearchDisplay
        word={wordsearch.word}
        grid={wordsearch.wordsearch}
        isSolutionShown={isSolutionShown}
      />
    </div>
  );
}

export default App;
