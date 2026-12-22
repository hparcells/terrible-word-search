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
    <label className='mt-2 flex w-fit cursor-pointer items-center gap-1'>
      <input
        type='checkbox'
        checked={isChecked}
        onChange={handleChange}
      />
      Show solution
    </label>
  );
}

export default SolutionCheckbox;
