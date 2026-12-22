'use client';

import { useState } from 'react';
import { toBlob } from 'html-to-image';
import { saveAs } from 'file-saver';

import ActionButtons from '../components/ActionButtons';
import OptionsForm, { Options } from '../components/OptionsForm';
import PageHeader from '../components/PageHeader';
import SolutionCheckbox from '../components/SolutionCheckbox';
import WordSearchDisplay from '../components/WordSearchDisplay';

import { defaultWordSearch } from '../utils/default-word-search';
import { useStoredState } from '../utils/use-stored-state';
import { generateTerribleWordSearch } from '../utils/word-search-generator';

const defaultOptions: Options = {
  word: '',
  size: {
    width: 15,
    height: 15
  }
};

export default function Page() {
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
    <main className='mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12'>
      <PageHeader />
      <div className='grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]'>
        <section
          aria-label='Options'
          className='flex min-w-0 flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-6'
        >
          <OptionsForm
            options={options}
            onChange={setOptions}
          />
          {error ? (
            <p
              role='alert'
              className='rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800'
            >
              {error}
            </p>
          ) : null}
          <ActionButtons
            isGenerating={isGenerating}
            onGenerate={handleGenerate}
            onExport={handleExport}
          />
          <SolutionCheckbox
            isChecked={isSolutionShown}
            onChange={setIsSolutionShown}
          />
        </section>
        <section
          aria-label='Word search'
          className='min-w-0'
        >
          <WordSearchDisplay
            word={wordsearch.word}
            grid={wordsearch.wordsearch}
            isSolutionShown={isSolutionShown}
          />
        </section>
      </div>
    </main>
  );
}
