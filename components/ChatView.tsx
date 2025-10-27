import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Message, Game } from '../types';
import { getGeminiResponse } from '../services/geminiService';
import { BotIcon } from './icons/BotIcon';
import { UserIcon } from './icons/UserIcon';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

interface ChatViewProps {
  mode: 'rules' | 'adventure';
  games: Game[];
}

const gameSystems = [
  "Dungeons & Dragons 5e",
  "Pathfinder 2e",
  "Cyberpunk RED",
  "Call of Cthulhu",
  "Vampire: The Masquerade",
  "Other/Generic"
];

const placeholders = {
    rules: 'e.g., How does grappling work?',
    adventure: 'e.g., Give me a plot hook for a fantasy city.'
};

const systemInstructions = {
    rules: (game: string) => `You are an expert Game Master for ${game}. Provide clear, concise, and accurate rules explanations based on the official rulebooks. If a rule is ambiguous, state that and offer common interpretations. Format your answers for easy readability using markdown.`,
    adventure: (game: string) => `You are a creative storyteller and world-builder for ${game}. Generate imaginative and engaging content like adventure hooks, NPC descriptions, or location details. Use vivid language and provide actionable ideas for a Game Master. Format your answers with markdown.`,
    custom: (game: string, context: string) => `You are an expert Game Master for ${game}. Your task is to answer the user's question based *only* on the provided text from the rulebook(s). Do not use any external knowledge. If the answer is not in the text, state that you cannot find the answer in the provided document(s). Here is the combined text from the rulebook(s):\n\n${context}`
};

export const ChatView: React.FC<ChatViewProps> = ({ mode, games }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedGame, setSelectedGame] = useState(gameSystems[0]);
    const [selectedSource, setSelectedSource] = useState('default');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        setMessages([]);
        setSelectedSource('default'); // Reset source when mode changes
    }, [mode]);

    const handleSendMessage = useCallback(async (e?: React.FormEvent<HTMLFormElement>) => {
        e?.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        let systemInstruction: string;
        const game = games.find(g => g.id === selectedSource);

        if (mode === 'rules' && game && game.files.length > 0) {
            const combinedText = game.files.map(f => `--- START OF ${f.name} ---\n${f.text}\n--- END OF ${f.name} ---`).join('\n\n');
            systemInstruction = systemInstructions.custom(selectedGame, combinedText);
        } else {
            systemInstruction = systemInstructions[mode](selectedGame);
        }
        
        const response = await getGeminiResponse(input, systemInstruction);

        const modelMessage: Message = { role: 'model', content: response };
        setMessages(prev => [...prev, modelMessage]);
        setIsLoading(false);
    }, [input, isLoading, mode, selectedGame, selectedSource, games]);

    const parseMarkdown = (text: string) => {
        const rawMarkup = marked.parse(text, { breaks: true, gfm: true });
        const sanitized = DOMPurify.sanitize(rawMarkup as string);
        return { __html: sanitized };
    };
    
    const selectedGameName = games.find(g => g.id === selectedSource)?.name;

    return (
        <div className="flex flex-col h-full max-h-[calc(100vh-80px)]">
            <div className="p-4 border-b border-white/10 flex items-center justify-center flex-wrap gap-4">
                <div className="flex items-center gap-2">
                    <label htmlFor="game-select" className="text-brand-text-muted">Game System:</label>
                    <select
                        id="game-select"
                        value={selectedGame}
                        onChange={(e) => setSelectedGame(e.target.value)}
                        className="bg-brand-surface border border-white/20 rounded-md px-3 py-2 text-brand-text focus:ring-2 focus:ring-brand-primary focus:outline-none"
                    >
                        {gameSystems.map(system => <option key={system} value={system}>{system}</option>)}
                    </select>
                </div>
                 {mode === 'rules' && (
                    <div className="flex items-center gap-2">
                         <label htmlFor="source-select" className="text-brand-text-muted">Source:</label>
                        <select
                            id="source-select"
                            value={selectedSource}
                            onChange={(e) => setSelectedSource(e.target.value)}
                            className="bg-brand-surface border border-white/20 rounded-md px-3 py-2 text-brand-text focus:ring-2 focus:ring-brand-primary focus:outline-none"
                            disabled={games.length === 0}
                        >
                            <option value="default">Default Knowledge</option>
                            {games.map(game => <option key={game.id} value={game.id}>{game.name}</option>)}
                        </select>
                    </div>
                 )}
            </div>
            <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-6">
                {messages.length === 0 && (
                    <div className="text-center text-brand-text-muted h-full flex flex-col justify-center items-center">
                         <BotIcon className="w-16 h-16 mb-4"/>
                        <h2 className="text-2xl font-bold text-brand-text mb-2">
                           {mode === 'rules' ? 'Rules Assistant' : 'Adventure Spark'}
                        </h2>
                        <p>Ask me anything about {selectedGame}!</p>
                        {mode === 'rules' && games.length > 0 && selectedSource !== 'default' && (
                            <p className="mt-2 text-sm bg-brand-surface p-2 rounded-md">
                                Using <span className="font-semibold text-brand-primary-light">{selectedGameName}</span> rulebooks as the source.
                            </p>
                        )}
                    </div>
                )}
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && <BotIcon className="w-8 h-8 flex-shrink-0 text-brand-primary" />}
                        <div className={`max-w-xl lg:max-w-3xl px-5 py-3 rounded-2xl ${
                            msg.role === 'user' 
                                ? 'bg-brand-primary text-white rounded-br-none' 
                                : 'bg-brand-surface text-brand-text rounded-bl-none prose prose-invert prose-p:text-brand-text prose-headings:text-brand-primary-light prose-strong:text-brand-primary-light'
                        }`}
                        dangerouslySetInnerHTML={parseMarkdown(msg.content)}>
                        </div>
                        {msg.role === 'user' && <UserIcon className="w-8 h-8 flex-shrink-0 text-brand-primary-light" />}
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-start gap-4">
                        <BotIcon className="w-8 h-8 flex-shrink-0 text-brand-primary" />
                        <div className="bg-brand-surface px-5 py-3 rounded-2xl rounded-bl-none">
                            <div className="flex items-center space-x-2">
                                <span className="w-2 h-2 bg-brand-primary rounded-full animate-pulse"></span>
                                <span className="w-2 h-2 bg-brand-primary rounded-full animate-pulse [animation-delay:0.2s]"></span>
                                <span className="w-2 h-2 bg-brand-primary rounded-full animate-pulse [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-white/10">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={placeholders[mode]}
                        className="flex-grow bg-brand-surface border border-white/20 rounded-full px-5 py-3 text-brand-text placeholder-brand-text-muted focus:ring-2 focus:ring-brand-primary focus:outline-none"
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading || !input.trim()} className="bg-brand-primary text-white rounded-full p-3 hover:bg-brand-primary-light disabled:bg-brand-surface disabled:text-brand-text-muted transition-colors duration-200">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
                    </button>
                </form>
            </div>
        </div>
    );
};