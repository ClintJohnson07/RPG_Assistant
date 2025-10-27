import React, { useState, useEffect, useCallback } from 'react';
import type { User } from 'firebase/auth';
import { Header } from './components/Header';
import { ChatView } from './components/ChatView';
import { CampaignManager } from './components/CampaignManager';
import { CorpusManager } from './components/CorpusManager';
import { Login } from './components/Login';
import type { View, CorpusFile, Campaign, Game } from './types';
import { 
    onAuthChange,
    addGameToCloud,
    getAllGamesFromCloud,
    deleteGameFromCloud,
    addFileToGameInCloud,
    deleteFileFromGameInCloud,
    saveCampaignToCloud,
    getAllCampaignsFromCloud,
    deleteCampaignFromCloud
} from './services/firebaseService';

function App() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeView, setActiveView] = useState<View>('rules');
    const [games, setGames] = useState<Game[]>([]);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);

    useEffect(() => {
        const unsubscribe = onAuthChange(async (user) => {
            setUser(user);
            if (user) {
                const [gameData, campaignData] = await Promise.all([
                    getAllGamesFromCloud(user.uid),
                    getAllCampaignsFromCloud(user.uid),
                ]);
                setGames(gameData);
                setCampaigns(campaignData);
            } else {
                setGames([]);
                setCampaigns([]);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleAddGame = useCallback(async (name: string) => {
        if (!user) return;
        const newGame = await addGameToCloud(user.uid, name);
        setGames(prev => [...prev, newGame]);
    }, [user]);
    
    const handleDeleteGame = useCallback(async (id: string) => {
        if (!user) return;
        await deleteGameFromCloud(user.uid, id);
        setGames(prev => prev.filter(g => g.id !== id));
    }, [user]);

    const handleAddFileToGame = useCallback(async (gameId: string, file: Omit<CorpusFile, 'id'>) => {
        if (!user) return;
        const newFile = await addFileToGameInCloud(user.uid, gameId, file);
        setGames(prev => prev.map(g => {
            if (g.id === gameId) {
                return { ...g, files: [...g.files, newFile] };
            }
            return g;
        }));
    }, [user]);

    const handleDeleteFileFromGame = useCallback(async (gameId: string, fileId: string) => {
        if (!user) return;
        await deleteFileFromGameInCloud(user.uid, gameId, fileId);
        setGames(prev => prev.map(g => {
            if (g.id === gameId) {
                return { ...g, files: g.files.filter(f => f.id !== fileId) };
            }
            return g;
        }));
    }, [user]);
    
    const handleSaveCampaign = useCallback(async (campaign: Campaign) => {
        if (!user) return;
        await saveCampaignToCloud(user.uid, campaign);
        setCampaigns(prev => {
            const exists = prev.find(c => c.id === campaign.id);
            if (exists) {
                return prev.map(c => c.id === campaign.id ? campaign : c);
            }
            return [...prev, campaign];
        });
    }, [user]);

    const handleDeleteCampaign = useCallback(async (id: string) => {
        if (!user) return;
        await deleteCampaignFromCloud(user.uid, id);
        setCampaigns(prev => prev.filter(c => c.id !== id));
    }, [user]);

    if (loading) {
        return <div className="flex h-screen items-center justify-center bg-brand-bg text-brand-primary-light">Loading...</div>
    }

    if (!user) {
        return <Login />;
    }

    const renderActiveView = () => {
        switch (activeView) {
            case 'rules':
                return <ChatView mode="rules" games={games} />;
            case 'adventure':
                return <ChatView mode="adventure" games={games} />;
            case 'corpus':
                return <CorpusManager 
                            games={games} 
                            onAddGame={handleAddGame}
                            onDeleteGame={handleDeleteGame}
                            onAddFileToGame={handleAddFileToGame}
                            onDeleteFileFromGame={handleDeleteFileFromGame}
                        />;
            case 'campaign':
                return <CampaignManager campaigns={campaigns} onSaveCampaign={handleSaveCampaign} onDeleteCampaign={handleDeleteCampaign} />;
            default:
                return <ChatView mode="rules" games={games} />;
        }
    };

    return (
        <div className="flex flex-col h-screen font-sans bg-brand-bg">
            <Header activeView={activeView} setActiveView={setActiveView} user={user} />
            <main className="flex-grow overflow-hidden">
                {renderActiveView()}
            </main>
        </div>
    );
}

export default App;