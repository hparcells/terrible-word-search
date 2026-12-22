import React, { useState } from 'react';
import { capitalize } from '@reverse/string';
import ReactGA from 'react-ga';
import domToImage from 'dom-to-image';
import { saveAs } from 'file-saver';

import { defaultWordSearch } from '../utils/default-word-search';
import { useStoredState } from '../utils/use-stored-state';
import { generateTerribleWordSearch } from '../utils/word-search-generator';

import '../styles/index.css';

interface Options {
  word: string;
  // The inputs give us strings, which are converted when generating.
  size: {
    width: number | string;
    height: number | string;
  };
}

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

  function handleWordChange(event: any) {
    // Capitalize the word, and remove spaces and symbols.
    const word = event.target.value.toUpperCase().replace(/\W/g, '');

    setOptions({ ...options, word });
  }
  function handleWidthChange(event: any) {
    setOptions({ ...options, size: { ...options.size, width: event.target.value } });
  }
  function handleHeightChange(event: any) {
    setOptions({ ...options, size: { ...options.size, height: event.target.value } });
  }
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
      <div>
        <span>Word: <input type='text' value={options.word} onChange={handleWordChange} /></span>
      </div>
      <div>
        <span>Width: <input type='number' value={options.size.width} onChange={handleWidthChange} /></span>
      </div>
      <div>
        <span>Height: <input type='number' value={options.size.height} onChange={handleHeightChange} /></span>
      </div>
      <button onClick={handleGenerate} disabled={isGenerating} style={{ marginTop: '5px' }}>
        {isGenerating ? 'Generating...' : 'Generate'}
      </button>
      <button onClick={handleExport} style={{ marginTop: '5px' }}>Export as Image</button>
      {error ? <p id='error' role='alert'>{error}</p> : null}

      <div id='wordsearch-wrapper-wrapper'>
        <div id='wordsearch-wrapper'>
          <div id='wordsearch'>
            {
              wordsearch.wordsearch.length === 0
                ? null
                : <p>{capitalize(wordsearch.word.toLowerCase())} word search.</p>
            }
            <table>
              <tbody>
                {
                  wordsearch.wordsearch.map((row, index) => {
                    return (
                      <tr key={index}>
                        {
                          row.map((letter, index) => {
                            return <td key={index}>{letter}</td>;
                          })
                        }
                      </tr>
                    );
                  })
                }
              </tbody>
            </table>
    
            {
              wordsearch.word
                ? <div id="wordsearch-word">
                    <p style={{ marginBottom: '-12px' }}>Words to find:</p>
                    <p>{wordsearch.word}</p>
                  </div>
                : null
            }
          </div>
        </div>
      </div>
    </div>
  );
}

ReactGA.initialize('UA-134185568-6');
ReactGA.pageview('/');

export default App;
