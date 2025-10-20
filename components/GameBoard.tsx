
import React from 'react';
import { Fruit } from '../types';
import FruitIcon from './FruitIcon';

interface GameBoardProps {
  fruits: Fruit[];
  onFruitPick: (fruitId: number) => void;
  disabled: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({ fruits, onFruitPick, disabled }) => {
  return (
    <div className="grid grid-cols-4 gap-3 md:gap-4 p-4 bg-black bg-opacity-40 rounded-xl border-4 border-purple-500 shadow-lg shadow-purple-500/50">
      {fruits.map((fruit) => (
        <FruitIcon 
            key={fruit.id} 
            fruit={fruit} 
            onFruitPick={onFruitPick}
            disabled={disabled}
        />
      ))}
    </div>
  );
};

export default GameBoard;
