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
                className='px-0.5 text-center'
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
