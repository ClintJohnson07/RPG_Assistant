
import React from 'react';

export const BotIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2C6.486 2 2 6.486 2 12v4.142c0 2.965 2.535 5.358 5.5 5.358h9c2.965 0 5.5-2.393 5.5-5.358V12c0-5.514-4.486-10-10-10zm0 2c4.411 0 8 3.589 8 8v4.142c0 1.861-1.639 3.358-3.5 3.358h-9C5.639 19.5 4 17.993 4 16.142V12c0-4.411 3.589-8 8-8z" />
        <path d="M12 12c1.654 0 3-1.346 3-3s-1.346-3-3-3-3 1.346-3 3 1.346 3 3 3zm0-4c.551 0 1 .449 1 1s-.449 1-1 1-1-.449-1-1 .449-1 1-1z" />
        <path d="M13 14h-2a3 3 0 0 0-3 3v1h8v-1a3 3 0 0 0-3-3z" />
    </svg>
);
