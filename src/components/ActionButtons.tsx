interface ActionButtonsProps {
  isGenerating: boolean;
  onGenerate: () => void;
  onExport: () => void;
}

const buttonClasses =
  'h-11 w-full cursor-pointer rounded-lg px-4 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900';

function ActionButtons({ isGenerating, onGenerate, onExport }: ActionButtonsProps) {
  return (
    <div className='flex flex-col gap-2'>
      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className={`${buttonClasses} bg-stone-900 text-white hover:bg-stone-700 disabled:cursor-wait disabled:bg-stone-500`}
      >
        {isGenerating ? 'Generating...' : 'Generate'}
      </button>
      <button
        onClick={onExport}
        className={`${buttonClasses} border border-stone-300 bg-white hover:bg-stone-100`}
      >
        Export as Image
      </button>
    </div>
  );
}

export default ActionButtons;
