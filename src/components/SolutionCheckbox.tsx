import { ChangeEvent } from 'react';

interface SolutionCheckboxProps {
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
}

function SolutionCheckbox({ isChecked, onChange }: SolutionCheckboxProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.checked);
  }

  return (
    <label className='flex cursor-pointer items-center justify-between text-sm font-medium text-stone-700'>
      Show solution
      <input
        type='checkbox'
        checked={isChecked}
        onChange={handleChange}
        className='relative h-6 w-11 cursor-pointer appearance-none rounded-full bg-stone-300 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow-sm before:transition-transform checked:bg-stone-900 checked:before:translate-x-5 checked:before:bg-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900'
      />
    </label>
  );
}

export default SolutionCheckbox;
