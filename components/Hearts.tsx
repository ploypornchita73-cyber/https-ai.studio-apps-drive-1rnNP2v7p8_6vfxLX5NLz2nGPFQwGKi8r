import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_LIVES } from '../constants';

interface HeartsProps {
    lives: number;
}

const Hearts: React.FC<HeartsProps> = ({ lives }) => {
    const prevLivesRef = useRef(lives);
    const [lostLifeIndex, setLostLifeIndex] = useState<number | null>(null);

    useEffect(() => {
        if (lives < prevLivesRef.current) {
            // The index of the heart that was lost
            setLostLifeIndex(prevLivesRef.current - 1);
            const timer = setTimeout(() => {
                setLostLifeIndex(null); // Remove class after animation
            }, 500);
             return () => clearTimeout(timer);
        }
        // Update ref to current lives for the next render
        prevLivesRef.current = lives;
    }, [lives]);

    return (
        <>
            <div className="flex items-center mt-1">
                {Array.from({ length: INITIAL_LIVES }).map((_, i) => (
                    <span 
                        key={i} 
                        className={`text-2xl transition-opacity duration-300 ${i < lives ? 'text-red-500 opacity-100' : 'text-gray-600 opacity-50'} ${i === lostLifeIndex ? 'animate-fade-out-heart' : ''}`}
                    >
                        ♥
                    </span>
                ))}
            </div>
            <style>{`
                @keyframes fade-out-heart {
                    0% {
                        opacity: 1;
                        transform: scale(1.2);
                        color: #ef4444; /* red-500 */
                    }
                    100% {
                        opacity: 0.5;
                        transform: scale(1);
                        color: #4b5563; /* gray-600 */
                    }
                }
                .animate-fade-out-heart {
                    animation: fade-out-heart 0.5s ease-out forwards;
                }
            `}</style>
        </>
    );
};

export default Hearts;