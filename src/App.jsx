
import { useState, useEffect } from 'react';
import Student from './Student.jsx';
import './App.css';

const WORDS = [
  'APPLE', 'GRAPE', 'HOUSE', 'MOUSE', 'PLANT',
  'BREAD', 'CHAIR', 'WATER', 'SMILE', 'DREAM',
  'LIGHT', 'NIGHT', 'HEART', 'MUSIC', 'WORLD',
  'TIGER', 'ZEBRA', 'BEACH', 'CLOUD', 'STONE',
  'TRAIN', 'SWEET', 'HAPPY', 'BRAVE', 'EARTH',
  'BRAIN', 'SHEEP', 'GREEN', 'BLACK', 'WHITE'
];

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
];

// Tile component
function Tile({ letter, status }) {
  return (
    <div className={`tile ${status} ${letter ? 'filled' : ''}`}>
      {letter}
    </div>
  );
}

// Row component
function Row({ guess, currentGuess, evaluateGuess }) {
  const letters = guess
    ? guess.split('')
    : currentGuess.split('');

  const result = guess ? evaluateGuess(guess) : [];

  return (
    <div className="row">
      {Array.from({ length: 5 }).map((_, index) => (
        <Tile
          key={index}
          letter={letters[index] || ''}
          status={guess ? result[index] : ''}
        />
      ))}
    </div>
  );
}

// GameBoard component
function GameBoard({ pastGuesses, currentGuess, evaluateGuess }) {
  return (
    <div className="board">
      {Array.from({ length: 6 }).map((_, index) => (
        <Row
          key={index}
          guess={pastGuesses[index]}
          currentGuess={
            index === pastGuesses.length ? currentGuess : ''
          }
          evaluateGuess={evaluateGuess}
        />
      ))}
    </div>
  );
}

function App() {
  // Main game states
  const [solutionWord, setSolutionWord] = useState(
    () => WORDS[Math.floor(Math.random() * WORDS.length)]
  );

  const [currentGuess, setCurrentGuess] = useState('');
  const [pastGuesses, setPastGuesses] = useState([]);
  const [gameStatus, setGameStatus] = useState('IN_PROGRESS');

  const [message, setMessage] = useState('');
  const [keyboardStatus, setKeyboardStatus] = useState({});

  // Evaluate letters in the submitted guess
  const evaluateGuess = (guess) => {
    const result = Array(5).fill('absent');
    const answerLetters = solutionWord.split('');
    const guessLetters = guess.split('');

    // Check correct positions first
    for (let i = 0; i < 5; i++) {
      if (guessLetters[i] === answerLetters[i]) {
        result[i] = 'correct';
        answerLetters[i] = null;
        guessLetters[i] = null;
      }
    }

    // Check letters in incorrect positions
    for (let i = 0; i < 5; i++) {
      if (guessLetters[i] !== null) {
        const index = answerLetters.indexOf(guessLetters[i]);

        if (index !== -1) {
          result[i] = 'present';
          answerLetters[index] = null;
        }
      }
    }

    return result;
  };

  // Synchronize virtual keyboard colours
  const updateKeyboard = (guess, result) => {
    const priority = {
      absent: 1,
      present: 2,
      correct: 3
    };

    setKeyboardStatus((previous) => {
      const updated = { ...previous };

      guess.split('').forEach((letter, index) => {
        const newStatus = result[index];
        const oldStatus = updated[letter];

        if (!oldStatus || priority[newStatus] > priority[oldStatus]) {
          updated[letter] = newStatus;
        }
      });

      return updated;
    });
  };

  // Submit a completed guess
  const submitGuess = () => {
    if (gameStatus !== 'IN_PROGRESS') return;

    if (currentGuess.length !== 5) {
      setMessage('Please enter a 5-letter word!');
      return;
    }

    if (!/^[A-Z]{5}$/.test(currentGuess)) {
      setMessage('Please enter only alphabetical letters.');
      return;
    }

    const result = evaluateGuess(currentGuess);
    const updatedGuesses = [...pastGuesses, currentGuess];

    setPastGuesses(updatedGuesses);
    updateKeyboard(currentGuess, result);
    setCurrentGuess('');
    setMessage('');

    if (currentGuess === solutionWord) {
      setGameStatus('WON');
    } else if (updatedGuesses.length === 6) {
      setGameStatus('LOST');
    }
  };

  // Handle physical and virtual keyboard input
  const handleKey = (key) => {
    if (gameStatus !== 'IN_PROGRESS') return;

    if (key === 'ENTER') {
      submitGuess();
    } else if (key === 'BACK' || key === 'BACKSPACE') {
      setCurrentGuess((previous) => previous.slice(0, -1));
      setMessage('');
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
      setCurrentGuess((previous) => previous + key);
      setMessage('');
    }
  };

  // Listen for physical keyboard events
  useEffect(() => {
    const handlePhysicalKey = (event) => {
      if (event.key === 'Enter') {
        handleKey('ENTER');
      } else if (event.key === 'Backspace') {
        handleKey('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        handleKey(event.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handlePhysicalKey);

    return () => {
      window.removeEventListener('keydown', handlePhysicalKey);
    };
  }, [gameStatus, currentGuess, pastGuesses, solutionWord]);

  // Start a new game
  const newGame = () => {
    let newWord = solutionWord;

    while (newWord === solutionWord) {
      newWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    }

    setSolutionWord(newWord);
    setCurrentGuess('');
    setPastGuesses([]);
    setGameStatus('IN_PROGRESS');
    setMessage('');
    setKeyboardStatus({});
  };

  return (
    <div className="game">

      <header className="header">
        <h1>WORDLE</h1>
        <p>Guess the five-letter word!</p>
      </header>

      <main className="game-container">

        <div className="instructions">
          <p>Guess the word in 6 attempts.</p>
          <p>Use your keyboard or click the letters below.</p>
        </div>

        <GameBoard
          pastGuesses={pastGuesses}
          currentGuess={currentGuess}
          evaluateGuess={evaluateGuess}
        />

        <div className="message">
          {message}
        </div>

        <Student
          rows={ROWS}
          keyboardStatus={keyboardStatus}
          onKeyClick={handleKey}
        />

        <button className="new-game" onClick={newGame}>
          New Game
        </button>

      </main>

      <footer>
        <p>Wordle Game | React Project</p>
      </footer>

      {/* Game over modal */}
      {gameStatus !== 'IN_PROGRESS' && (
        <div className="modal-overlay">
          <div className="game-modal" role="dialog" aria-modal="true">
            <h2>
              {gameStatus === 'WON' ? 'Congratulations!' : 'Game Over!'}
            </h2>

            <p>
              {gameStatus === 'WON'
                ? 'You guessed the correct word!'
                : 'You have used all six attempts.'}
            </p>

            <p>
              The correct word was:
              <strong> {solutionWord}</strong>
            </p>

            <button className="new-game" onClick={newGame}>
              Play Again
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
