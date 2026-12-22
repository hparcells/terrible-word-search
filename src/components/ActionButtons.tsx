interface ActionButtonsProps {
  isGenerating: boolean;
  onGenerate: () => void;
  onExport: () => void;
}

function ActionButtons({ isGenerating, onGenerate, onExport }: ActionButtonsProps) {
  return (
    <>
      <button
        onClick={onGenerate}
        disabled={isGenerating}
        style={{ marginTop: '5px' }}
      >
        {isGenerating ? 'Generating...' : 'Generate'}
      </button>
      <button
        onClick={onExport}
        style={{ marginTop: '5px' }}
      >
        Export as Image
      </button>
    </>
  );
}

export default ActionButtons;
