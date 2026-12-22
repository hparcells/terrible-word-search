import React, { useState } from 'react';
import ReactGA from 'react-ga';
import domToImage from 'dom-to-image';
import { saveAs } from 'file-saver';

import ActionButtons from './ActionButtons';
import OptionsForm, { Options } from './OptionsForm';
import WordSearchDisplay from './WordSearchDisplay';

import { defaultWordSearch } from '../utils/default-word-search';
import { useStoredState } from '../utils/use-stored-state';
import { generateTerribleWordSearch } from '../utils/word-search-generator';

import '../styles/index.css';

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
    }catch(error) {
      setError(error.message);
    }

    setIsGenerating(false);
  }
  function handleExport() {
    const domNode = document.getElementById('wordsearch');

    if(domNode) {
      domToImage.toBlob(domNode as Node, {
        // width: domNode.clientWidth,
        height: domNode.clientHeight,
        bgcolor: '#ffffff'
      }).then((blob) => {
        saveAs(blob, `${options.word.toLowerCase()}.png`)
      });
    }
  }

  return (
    <div>
      <OptionsForm options={options} onChange={setOptions} />
      <ActionButtons isGenerating={isGenerating} onGenerate={handleGenerate} onExport={handleExport} />
      {error ? <p id='error' role='alert'>{error}</p> : null}
      <WordSearchDisplay word={wordsearch.word} grid={wordsearch.wordsearch} />
    </div>
  );
}

ReactGA.initialize('UA-134185568-6');
ReactGA.pageview('/');

export default App;
