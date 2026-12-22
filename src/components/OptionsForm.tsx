import { ChangeEvent } from 'react';

export interface Options {
  word: string;
  // The inputs give us strings, which are converted when generating.
  size: {
    width: number | string;
    height: number | string;
  };
}

interface OptionsFormProps {
  options: Options;
  onChange: (options: Options) => void;
}

function OptionsForm({ options, onChange }: OptionsFormProps) {
  const { word, size } = options;

  function handleWordChange(event: ChangeEvent<HTMLInputElement>) {
    // Capitalize the word, and remove spaces and symbols.
    onChange({ ...options, word: event.target.value.toUpperCase().replace(/\W/g, '') });
  }
  function handleWidthChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({ ...options, size: { ...size, width: event.target.value } });
  }
  function handleHeightChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({ ...options, size: { ...size, height: event.target.value } });
  }

  return (
    <div className='flex flex-col items-start gap-1'>
      <label>
        Word:{' '}
        <input
          className='w-44 rounded border border-neutral-500 bg-white px-1'
          type='text'
          value={word}
          onChange={handleWordChange}
        />
      </label>
      <label>
        Width:{' '}
        <input
          className='w-44 rounded border border-neutral-500 bg-white px-1'
          type='number'
          value={size.width}
          onChange={handleWidthChange}
        />
      </label>
      <label>
        Height:{' '}
        <input
          className='w-44 rounded border border-neutral-500 bg-white px-1'
          type='number'
          value={size.height}
          onChange={handleHeightChange}
        />
      </label>
    </div>
  );
}

export default OptionsForm;
