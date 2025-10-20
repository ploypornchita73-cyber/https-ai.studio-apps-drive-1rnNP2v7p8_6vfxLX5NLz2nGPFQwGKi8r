import React from 'react';
import { Player } from '../types';
import Hearts from './Hearts';

interface PlayerHUDProps {
  players: Player[];
}

const PlayerHUD: React.FC<PlayerHUDProps> = ({ players }) => {

  const getEffectClasses = (player: Player) => {
    if (player.lastPick?.wasPoisoned) return 'border-red-500 animate-shake';
    if (player.lastPick?.wasPoisoned === false) return 'border-green-500 animate-pulse';
    return 'border-gray-600';
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {players.map((player) => (
          <div
            key={player.id}
            className={`bg-black bg-opacity-50 p-3 rounded-lg border-2 transition-colors duration-500 ${getEffectClasses(player)} ${player.lives <= 0 ? 'opacity-50' : ''}`}
          >
            <h3 className={`text-lg font-bold truncate ${player.isHuman ? 'text-yellow-300' : 'text-cyan-400'}`}>
              {player.name}
            </h3>
            <div className="text-2xl text-white font-bold">{player.score}</div>
            <Hearts lives={player.lives} />
          </div>
        ))}
      </div>
      <style>{`
          @keyframes shake {
              10%, 90% { transform: translate3d(-1px, 0, 0); }
              20%, 80% { transform: translate3d(2px, 0, 0); }
              30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
              40%, 60% { transform: translate3d(4px, 0, 0); }
          }
          .animate-shake {
              animation: shake 0.6s cubic-bezier(.36,.07,.19,.97) both;
              transform: translate3d(0, 0, 0);
          }
      `}</style>
    </>
  );
};

export default PlayerHUD;