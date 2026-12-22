interface LetterGridProps {
  grid: string[][];
}

function LetterGrid({ grid }: LetterGridProps) {
  return (
    <table>
      <tbody>
        {grid.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((letter, letterIndex) => (
              <td
                key={letterIndex}
                className='size-5 min-w-5 text-center leading-0'
              >
                {letter}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default LetterGrid;
