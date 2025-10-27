import React, { useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.min.mjs';
import type { CorpusFile, Game } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { TrashIcon } from './icons/TrashIcon';
import { PlusIcon } from './icons/PlusIcon';

// Set worker source for pdf.js
const PDF_WORKER_URL = 'https://unpkg.com/pdfjs-dist@4.5.136/build/pdf.worker.min.mjs';
pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

interface CorpusManagerProps {
    games: Game[];
    onAddGame: (name: string) => void;
    onDeleteGame: (id: string) => void;
    onAddFileToGame: (gameId: string, file: Omit<CorpusFile, 'id'>) => void;
    onDeleteFileFromGame: (gameId: string, fileId: string) => void;
}

const GameCard: React.FC<{
    game: Game;
    onDeleteGame: (id: string) => void;
    onAddFile: (gameId: string, file: Omit<CorpusFile, 'id'>) => void;
    onDeleteFile: (gameId: string, fileId: string) => void;
}> = ({ game, onDeleteGame, onAddFile, onDeleteFile }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setIsProcessing(true);
        setError(null);
        
        for (const file of files) {
            if (file.type !== 'application/pdf') {
                setError(`File "${file.name}" is not a PDF and was skipped.`);
                continue;
            }
            try {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
                let fullText = '';

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map(item => 'str' in item ? item.str : '').join(' ');
                    fullText += pageText + '\n\n';
                }

                onAddFile(game.id, { name: file.name, text: fullText });
            } catch (err) {
                console.error("Error processing PDF:", err);
                setError(`Failed to process "${file.name}". Is it a valid PDF?`);
            }
        }
        setIsProcessing(false);
        if(fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="bg-brand-surface p-4 rounded-lg border border-white/10">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-brand-primary-light">{game.name}</h3>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleUploadClick}
                        disabled={isProcessing}
                        className="flex items-center gap-1 text-sm px-3 py-1.5 bg-brand-primary/80 text-white rounded-md hover:bg-brand-primary disabled:opacity-50"
                    >
                       <UploadIcon className="w-4 h-4" /> {isProcessing ? 'Processing...' : 'Upload PDF(s)'}
                    </button>
                    <button
                        onClick={() => { if(window.confirm(`Are you sure you want to delete the "${game.name}" system and all its rulebooks?`)) onDeleteGame(game.id) }}
                        className="text-red-400 p-2 rounded-full hover:bg-red-500/20"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf" multiple disabled={isProcessing} />
                </div>
            </div>

            {error && <p className="text-sm text-red-400 mb-2">{error}</p>}

            <div className="space-y-2 pl-4 border-l-2 border-brand-primary/20">
                {game.files.length > 0 ? (
                    game.files.map(file => (
                        <div key={file.id} className="flex justify-between items-center bg-brand-bg/50 p-2 rounded-md">
                            <span className="text-sm">{file.name}</span>
                            <button onClick={() => onDeleteFile(game.id, file.id)} className="text-gray-400 hover:text-red-400"><TrashIcon className="w-4 h-4"/></button>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-brand-text-muted italic">No rulebooks uploaded for this system yet.</p>
                )}
            </div>
        </div>
    )
}


export const CorpusManager: React.FC<CorpusManagerProps> = ({ games, onAddGame, onDeleteGame, onAddFileToGame, onDeleteFileFromGame }) => {
    
    const handleAddGame = () => {
        const name = prompt("Enter the name for the new game system:");
        if (name && name.trim()) {
            onAddGame(name.trim());
        }
    };
    
    return (
        <div className="p-4 md:p-6 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-serif text-brand-primary-light">My Rulebooks</h2>
                <button
                    onClick={handleAddGame}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-md hover:bg-brand-primary-light"
                >
                    <PlusIcon className="w-5 h-5" />
                    Create Game System
                </button>
            </div>

            <div className="space-y-6">
                {games.length > 0 ? (
                    games.map(game => (
                        <GameCard 
                            key={game.id} 
                            game={game} 
                            onDeleteGame={onDeleteGame} 
                            onAddFile={onAddFileToGame}
                            onDeleteFile={onDeleteFileFromGame}
                        />
                    ))
                ) : (
                    <div className="text-center text-brand-text-muted py-16">
                        <p>Create a game system to begin uploading your PDF rulebooks.</p>
                        <p className="text-sm mt-2">This allows you to group multiple books (e.g., Player's Guide, GM's Guide) under one game.</p>
                    </div>
                )}
            </div>
        </div>
    );
};