interface ActionButtonsProps {
  isGenerating: boolean;
  onGenerate: () => void;
  onExport: () => void;
}

function ActionButtons({ isGenerating, onGenerate, onExport }: ActionButtonsProps) {
  return (
    <div className='mt-2 flex gap-1'>
      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className='rounded border border-neutral-500 bg-neutral-100 px-2 py-0.5 enabled:cursor-pointer enabled:hover:bg-white disabled:opacity-50'
      >
        {isGenerating ? 'Generating...' : 'Generate'}
      </button>
      <button
        onClick={onExport}
        className='rounded border border-neutral-500 bg-neutral-100 px-2 py-0.5 enabled:cursor-pointer enabled:hover:bg-white disabled:opacity-50'
      >
        Export as Image
      </button>
    </div>
  );
}

export default ActionButtons;
