import React, { useState } from 'react';
import { Fruit } from '../types';

interface FruitIconProps {
    fruit: Fruit;
    onFruitPick: (fruitId: number) => void;
    disabled: boolean;
}

const FruitIcon: React.FC<FruitIconProps> = ({ fruit, onFruitPick, disabled }) => {
    const { id, emoji, isRevealed, isPoisoned } = fruit;
    const [isClicked, setIsClicked] = useState(false);

    const getBaseClasses = () => "aspect-square rounded-lg flex items-center justify-center text-4xl md:text-5xl transition-all duration-300 transform";

    const getRevealedClasses = () => {
        if (isPoisoned) {
            return 'bg-red-500 border-2 border-red-300 rotate-[360deg] scale-110 shadow-lg shadow-red-500/50';
        } else {
            return 'bg-green-500 border-2 border-green-300 scale-110 shadow-lg shadow-green-500/50';
        }
    };

    const getHiddenClasses = () => {
        return `bg-purple-800 border-2 border-purple-400 cursor-pointer ${!disabled ? 'hover:bg-purple-700 hover:scale-105' : 'cursor-not-allowed opacity-70'}`;
    };

    const handleClick = () => {
        if (!disabled && !isRevealed) {
            setIsClicked(true);
            onFruitPick(id);
            setTimeout(() => setIsClicked(false), 300); // Corresponds to animation duration
        }
    };
    
    return (
        <>
            <div 
                onClick={handleClick}
                className={`${getBaseClasses()} ${isRevealed ? getRevealedClasses() : getHiddenClasses()} ${isClicked ? 'animate-shrink-bounce' : ''}`}
            >
                <span className={`transition-opacity duration-500 ${isRevealed ? 'opacity-100' : 'opacity-0'}`}>
                    {isPoisoned ? '☠️' : emoji}
                </span>
                <div className={`absolute transition-opacity duration-500 ${isRevealed ? 'opacity-0' : 'opacity-100'}`}>
                    ❔
                </div>
            </div>
            <style>{`
                @keyframes shrink-bounce {
                    0% { transform: scale(1); }
                    50% { transform: scale(0.85); }
                    100% { transform: scale(1); }
                }
                .animate-shrink-bounce {
                    animation: shrink-bounce 0.3s ease-in-out;
                }
            `}</style>
        </>
    );
};

export default FruitIcon;