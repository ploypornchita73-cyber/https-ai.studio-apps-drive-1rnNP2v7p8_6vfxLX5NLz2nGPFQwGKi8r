import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Player, Fruit, GameStatus } from './types';
import { BOT_NAMES, INITIAL_LIVES, GRID_SIZE, POINTS_PER_FRUIT, ROUND_TIMER_SECONDS } from './constants';
import GameBoard from './components/GameBoard';
import PlayerHUD from './components/PlayerHUD';
import Modal from './components/Modal';

const App: React.FC = () => {
    const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.Lobby);
    const [players, setPlayers] = useState<Player[]>([]);
    const [fruits, setFruits] = useState<Fruit[]>([]);
    const [round, setRound] = useState<number>(0);
    const [roundMessage, setRoundMessage] = useState<string>('');
    const [winner, setWinner] = useState<Player | null>(null);
    const [playerName, setPlayerName] = useState<string>('You');
    const [timer, setTimer] = useState<number>(ROUND_TIMER_SECONDS);

    const audioRefs = useRef({
      bgMusic: typeof Audio !== "undefined" ? document.getElementById('background-music') as HTMLAudioElement : null,
      select: typeof Audio !== "undefined" ? document.getElementById('select-sound') as HTMLAudioElement : null,
      poison: typeof Audio !== "undefined" ? document.getElementById('poison-sound') as HTMLAudioElement : null,
      score: typeof Audio !== "undefined" ? document.getElementById('score-sound') as HTMLAudioElement : null,
      win: typeof Audio !== "undefined" ? document.getElementById('win-sound') as HTMLAudioElement : null,
      lose: typeof Audio !== "undefined" ? document.getElementById('lose-sound') as HTMLAudioElement : null,
    });

    const playSound = (sound: keyof typeof audioRefs.current) => {
        const audio = audioRefs.current[sound];
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => console.error("Audio play failed:", e));
        }
    };

    const generateFruits = useCallback((poisonCount: number) => {
        const newFruits: Fruit[] = [];
        const fruitEmojis = ['🍎', '🍌', '🍇', '🍓', '🍉', '🍒', '🍑', '🥭', '🍍', '🥝', '🥥', '🥑'];
        
        for (let i = 0; i < GRID_SIZE; i++) {
            newFruits.push({
                id: i,
                emoji: fruitEmojis[i % fruitEmojis.length],
                isPoisoned: false,
                isRevealed: false,
            });
        }

        // Shuffle and assign poison
        newFruits.sort(() => Math.random() - 0.5);
        for (let i = 0; i < poisonCount; i++) {
            if(i < newFruits.length) newFruits[i].isPoisoned = true;
        }

        // Shuffle again to randomize positions
        newFruits.sort(() => Math.random() - 0.5);

        setFruits(newFruits);
    }, []);

    const startGame = () => {
        playSound('select');
        if (audioRefs.current.bgMusic) {
          audioRefs.current.bgMusic.volume = 0.2;
          audioRefs.current.bgMusic.play().catch(e => console.error("BG music failed:", e));
        }
        const humanPlayer: Player = { id: 'player1', name: playerName.trim() || 'Player', score: 0, lives: INITIAL_LIVES, isHuman: true };
        const botPlayers: Player[] = BOT_NAMES.map((name, i) => ({
            id: `bot${i + 1}`,
            name,
            score: 0,
            lives: INITIAL_LIVES,
            isHuman: false,
        }));
        setPlayers([humanPlayer, ...botPlayers]);
        setRound(0);
        setWinner(null);
        setGameStatus(GameStatus.RoundStarting);
    };

    const startNextRound = useCallback(() => {
        const nextRound = round + 1;
        setRound(nextRound);
        setRoundMessage(`Round ${nextRound}`);
        setPlayers(prev => prev.map(p => ({ ...p, lastPick: null })));
        
        // Increase difficulty
        const poisonCount = Math.min(nextRound, Math.floor(GRID_SIZE / 2));
        generateFruits(poisonCount);
        
        setTimeout(() => {
            setRoundMessage(`${poisonCount} poisoned fruits!`);
            setTimeout(() => {
                setGameStatus(GameStatus.PlayerTurn);
                setRoundMessage('Your turn to pick a fruit!');
            }, 2000);
        }, 2000);
    }, [round, generateFruits]);

    const handleTimeUp = useCallback(() => {
        playSound('poison');
        setPlayers(prev => prev.map(p => {
            if (p.isHuman) {
                return {
                    ...p,
                    lives: p.lives - 1,
                    // Use a special fruitId to indicate a timeout
                    lastPick: { fruitId: -1, wasPoisoned: true }
                };
            }
            return p;
        }));
        setRoundMessage("Time's up! You lost a life.");
        setGameStatus(GameStatus.BotsTurn);
    }, []);

    const handleFruitPick = (fruitId: number) => {
        if (gameStatus !== GameStatus.PlayerTurn) return;

        playSound('select');
        const pickedFruit = fruits.find(f => f.id === fruitId);
        if (!pickedFruit || pickedFruit.isRevealed) return;
        
        const wasPoisoned = pickedFruit.isPoisoned;
        
        if(wasPoisoned) {
            playSound('poison');
        } else {
            playSound('score');
        }

        setPlayers(prev => prev.map(p => {
            if (p.isHuman) {
                return {
                    ...p,
                    lives: wasPoisoned ? p.lives - 1 : p.lives,
                    score: wasPoisoned ? p.score : p.score + POINTS_PER_FRUIT,
                    lastPick: { fruitId, wasPoisoned }
                };
            }
            return p;
        }));

        setFruits(prev => prev.map(f => f.id === fruitId ? { ...f, isRevealed: true } : f));
        setGameStatus(GameStatus.BotsTurn);
    };

    const handleGameOver = useCallback(() => {
        const alivePlayers = players.filter(p => p.lives > 0);
        let finalWinner: Player | null = null;
        if (alivePlayers.length > 0) {
            finalWinner = alivePlayers.sort((a, b) => b.score - a.score)[0];
        } else { // Everyone lost, winner is highest score
            finalWinner = players.sort((a, b) => b.score - a.score)[0];
        }
        setWinner(finalWinner);

        if (finalWinner?.isHuman) {
          playSound('win');
        } else {
          playSound('lose');
        }

        setGameStatus(GameStatus.GameOver);
    }, [players]);

    useEffect(() => {
        if (gameStatus === GameStatus.RoundStarting) {
            startNextRound();
        }
    }, [gameStatus, startNextRound]);
    
    // Timer effect
    useEffect(() => {
        if (gameStatus === GameStatus.PlayerTurn) {
            setTimer(ROUND_TIMER_SECONDS);
            const interval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [gameStatus]);

    // Check for timeout
    useEffect(() => {
        if (timer <= 0 && gameStatus === GameStatus.PlayerTurn) {
            handleTimeUp();
        }
    }, [timer, gameStatus, handleTimeUp]);

    useEffect(() => {
        if (gameStatus === GameStatus.BotsTurn) {
            setRoundMessage("Bots are picking...");
            const bots = players.filter(p => !p.isHuman && p.lives > 0);
            const unrevealedFruits = fruits.filter(f => !f.isRevealed);

            let botDelay = 1000;
            bots.forEach(bot => {
                setTimeout(() => {
                    if (unrevealedFruits.length > 0) {
                        const randomIndex = Math.floor(Math.random() * unrevealedFruits.length);
                        const pickedFruit = unrevealedFruits.splice(randomIndex, 1)[0];
                        
                        const wasPoisoned = pickedFruit.isPoisoned;
                        
                        setPlayers(prev => prev.map(p => {
                            if (p.id === bot.id) {
                                return {
                                    ...p,
                                    lives: wasPoisoned ? p.lives - 1 : p.lives,
                                    score: wasPoisoned ? p.score : p.score + POINTS_PER_FRUIT,
                                    lastPick: { fruitId: pickedFruit.id, wasPoisoned }
                                };
                            }
                            return p;
                        }));
                        setFruits(prev => prev.map(f => f.id === pickedFruit.id ? { ...f, isRevealed: true } : f));
                    }
                }, botDelay);
                botDelay += 1500;
            });
            
            setTimeout(() => {
                 setGameStatus(GameStatus.RoundOver);
            }, botDelay);
        }
    }, [gameStatus, players, fruits]);

    useEffect(() => {
        if (gameStatus === GameStatus.RoundOver) {
            setRoundMessage("Round over! Revealing results...");
            
            const alivePlayers = players.filter(p => p.lives > 0);
            const humanPlayer = players.find(p => p.isHuman);

            if (!humanPlayer || humanPlayer.lives <= 0 || alivePlayers.length <= 1) {
                setTimeout(handleGameOver, 4000);
            } else {
                setTimeout(() => setGameStatus(GameStatus.RoundStarting), 4000);
            }
        }
    }, [gameStatus, players, handleGameOver]);


    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-indigo-900 flex flex-col items-center justify-center p-4 text-center">
            <h1 className="text-5xl md:text-6xl font-press-start text-yellow-300 mb-2 drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)]">Poisoned Fruit</h1>
            
            {gameStatus !== GameStatus.Lobby && (
                 <div className="w-full max-w-4xl mx-auto mb-4">
                    <PlayerHUD players={players} />
                </div>
            )}
           
            {gameStatus === GameStatus.Lobby && (
                <Modal>
                    <h2 className="text-3xl font-bold mb-4 text-green-400">Welcome!</h2>
                    <p className="mb-4 text-lg">Enter your name to begin:</p>
                     <input
                        type="text"
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full bg-gray-900 border-2 border-purple-500 rounded-lg px-4 py-2 mb-6 text-white text-center text-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                        maxLength={12}
                    />
                    <button
                        onClick={startGame}
                        className="bg-green-500 hover:bg-green-400 text-gray-900 font-bold py-3 px-8 rounded-lg text-xl transition-transform transform hover:scale-105"
                    >
                        Start Game
                    </button>
                </Modal>
            )}

            {(gameStatus !== GameStatus.Lobby && gameStatus !== GameStatus.GameOver) && (
                <div className="w-full max-w-2xl">
                    <div className="h-12 flex items-center justify-between px-4 mb-4 bg-black bg-opacity-50 rounded-lg">
                        <p className="text-xl text-yellow-300 animate-pulse">{roundMessage}</p>
                         {gameStatus === GameStatus.PlayerTurn && (
                            <div className="flex items-center space-x-2">
                                <span className="text-xl text-white">Time:</span>
                                <span className={`text-2xl font-press-start ${timer <= 5 ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
                                    {timer}
                                </span>
                            </div>
                        )}
                    </div>
                    <GameBoard fruits={fruits} onFruitPick={handleFruitPick} disabled={gameStatus !== GameStatus.PlayerTurn} />
                </div>
            )}

            {gameStatus === GameStatus.GameOver && winner && (
                <Modal>
                    <h2 className="text-4xl font-bold mb-4 text-red-500">Game Over!</h2>
                    <p className="text-2xl mb-2 text-yellow-300">
                        {winner.isHuman ? "Congratulations, you win!" : `${winner.name} is the winner!`}
                    </p>
                    <div className="text-left w-full max-w-sm mx-auto my-6 p-4 bg-white/10 rounded-lg">
                        <h3 className="text-xl font-bold text-center mb-3">Final Scores:</h3>
                        {players.sort((a,b) => b.score - a.score).map(p => (
                             <div key={p.id} className={`flex justify-between items-center text-lg p-1 ${p.id === winner.id ? 'text-green-400 font-bold' : ''}`}>
                                <span>{p.name}</span>
                                <span>{p.score} points</span>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={startGame}
                        className="bg-blue-500 hover:bg-blue-400 text-white font-bold py-3 px-8 rounded-lg text-xl transition-transform transform hover:scale-105"
                    >
                        Play Again
                    </button>
                </Modal>
            )}
        </div>
    );
};

export default App;