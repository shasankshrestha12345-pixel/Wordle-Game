
function Student({ rows, keyboardStatus, onKeyClick }) {
  return (
    <div className="keyboard">

      {rows.map((row, rowIndex) => (
        <div className="keyboard-row" key={rowIndex}>

          {row.map((key) => (
            <button
              key={key}
              className={`key ${keyboardStatus[key] || ''} ${
                key === 'ENTER' || key === 'BACK' ? 'special-key' : ''
              }`}
              onClick={() => onKeyClick(key)}
            >
              {key === 'BACK' ? '⌫' : key}
            </button>
          ))}

        </div>
      ))}

    </div>
  );
}

export default Student;
