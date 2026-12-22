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

const labelClasses = 'flex flex-col gap-1.5 text-sm font-medium text-stone-700';
const inputClasses =
  'h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-base font-normal text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-2 focus:-outline-offset-1 focus:outline-stone-900';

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
    <div className='grid grid-cols-2 gap-4'>
      <label className={`${labelClasses} col-span-2`}>
        Word
        <input
          className={inputClasses}
          type='text'
          placeholder='KAYAK'
          autoComplete='off'
          spellCheck={false}
          value={word}
          onChange={handleWordChange}
        />
      </label>
      <label className={labelClasses}>
        Width
        <input
          className={inputClasses}
          type='number'
          value={size.width}
          onChange={handleWidthChange}
        />
      </label>
      <label className={labelClasses}>
        Height
        <input
          className={inputClasses}
          type='number'
          value={size.height}
          onChange={handleHeightChange}
        />
      </label>
    </div>
  );
}

export default OptionsForm;
