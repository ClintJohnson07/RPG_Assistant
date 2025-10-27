import React, { useState, useEffect } from 'react';
import type { Campaign, NPC, Location, PlotHook } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

type NoteCategory = 'npcs' | 'locations' | 'plotHooks';

interface CampaignManagerProps {
    campaigns: Campaign[];
    onSaveCampaign: (campaign: Campaign) => void;
    onDeleteCampaign: (id: string) => void;
}

const NoteCard: React.FC<{
    item: NPC | Location | PlotHook;
    onDelete: (id: string) => void;
}> = ({ item, onDelete }) => (
    <div className="bg-brand-surface p-4 rounded-lg border border-white/10 flex flex-col justify-between">
        <div>
            <h4 className="font-bold text-brand-primary-light">{'name' in item ? item.name : item.title}</h4>
            <p className="text-sm text-brand-text-muted mt-1 whitespace-pre-wrap">{item.description}</p>
        </div>
        <button onClick={() => onDelete(item.id)} className="text-red-400 hover:text-red-600 self-end mt-2">
            <TrashIcon className="w-5 h-5"/>
        </button>
    </div>
);

const AddNoteForm: React.FC<{
    category: NoteCategory;
    onAdd: (category: NoteCategory, data: { name?: string; title?: string; description: string }) => void;
    onCancel: () => void;
}> = ({ category, onAdd, onCancel }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const data = category === 'plotHooks' ? { title: name, description } : { name, description };
        if (name.trim() && description.trim()) {
            onAdd(category, data);
        }
    };
    
    const isPlotHook = category === 'plotHooks';

    return (
        <form onSubmit={handleSubmit} className="bg-brand-surface p-4 rounded-lg border border-brand-primary/50 flex flex-col gap-4">
            <h4 className="text-lg font-semibold text-brand-primary-light">Add New {
                { npcs: 'NPC', locations: 'Location', plotHooks: 'Plot Hook' }[category]
            }</h4>
            <input 
                type="text" 
                placeholder={isPlotHook ? 'Title' : 'Name'}
                value={name} 
                onChange={e => setName(e.target.value)} 
                className="bg-brand-bg border border-white/20 rounded-md px-3 py-2 focus:ring-2 focus:ring-brand-primary"
            />
            <textarea 
                placeholder="Description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="bg-brand-bg border border-white/20 rounded-md px-3 py-2 h-24 resize-none focus:ring-2 focus:ring-brand-primary"
            />
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-md bg-brand-surface hover:bg-white/10">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-md bg-brand-primary hover:bg-brand-primary-light">Add</button>
            </div>
        </form>
    );
};

export const CampaignManager: React.FC<CampaignManagerProps> = ({ campaigns, onSaveCampaign, onDeleteCampaign }) => {
    const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);
    const [addingNoteTo, setAddingNoteTo] = useState<NoteCategory | null>(null);

    useEffect(() => {
        if (campaigns.length > 0 && !activeCampaignId) {
            setActiveCampaignId(campaigns[0].id);
        }
        if (campaigns.length === 0) {
            setActiveCampaignId(null);
        }
    }, [campaigns, activeCampaignId]);
    
    const activeCampaign = campaigns.find(c => c.id === activeCampaignId);

    const addCampaign = () => {
        const name = prompt("Enter new campaign name:");
        const system = prompt("Enter game system (e.g., D&D 5e):");
        if (name && system) {
            const newCampaign: Campaign = {
                id: Date.now().toString(),
                name,
                system,
                npcs: [],
                locations: [],
                plotHooks: [],
            };
            onSaveCampaign(newCampaign);
            setActiveCampaignId(newCampaign.id);
        }
    };

    const addNote = (category: NoteCategory, data: { name?: string; title?: string; description: string }) => {
        if (!activeCampaign) return;
        const newNote = { id: Date.now().toString(), ...data };
        const updatedCampaign = {
            ...activeCampaign,
            [category]: [...activeCampaign[category], newNote],
        };
        onSaveCampaign(updatedCampaign);
        setAddingNoteTo(null);
    };
    
    const deleteNote = (category: NoteCategory, id: string) => {
         if (!activeCampaign) return;
         const updatedCampaign = {
             ...activeCampaign,
             [category]: activeCampaign[category].filter(item => item.id !== id),
         };
         onSaveCampaign(updatedCampaign);
    };

    return (
        <div className="p-4 md:p-6 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <label htmlFor="campaign-select" className="text-brand-text-muted">Campaign:</label>
                    <select
                        id="campaign-select"
                        value={activeCampaignId ?? ''}
                        onChange={(e) => setActiveCampaignId(e.target.value)}
                        className="bg-brand-surface border border-white/20 rounded-md px-3 py-2 text-brand-text min-w-[200px]"
                    >
                        <option value="" disabled>Select a campaign</option>
                        {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                 <div className="flex items-center gap-2">
                    {activeCampaign && (
                        <button onClick={() => { if(window.confirm('Are you sure?')) onDeleteCampaign(activeCampaign.id)}} className="px-4 py-2 bg-red-800/50 text-red-300 rounded-md hover:bg-red-700/50">
                            Delete Campaign
                        </button>
                    )}
                    <button onClick={addCampaign} className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-md hover:bg-brand-primary-light">
                        <PlusIcon className="w-5 h-5"/> New Campaign
                    </button>
                </div>
            </div>

            {activeCampaign ? (
                <div className="space-y-8">
                    {Object.entries({ npcs: 'NPCs', locations: 'Locations', plotHooks: 'Plot Hooks' }).map(([key, title]) => (
                        <div key={key}>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-2xl font-serif text-brand-primary-light">{title}</h3>
                                <button onClick={() => setAddingNoteTo(key as NoteCategory)} className="flex items-center gap-1 text-brand-primary hover:text-brand-primary-light">
                                    <PlusIcon className="w-5 h-5"/> Add
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {addingNoteTo === key && (
                                    <AddNoteForm 
                                        category={key as NoteCategory} 
                                        onAdd={addNote} 
                                        onCancel={() => setAddingNoteTo(null)}
                                    />
                                )}
                                {activeCampaign[key as NoteCategory].map((item) => (
                                    <NoteCard key={item.id} item={item} onDelete={(id) => deleteNote(key as NoteCategory, id)} />
                                ))}
                                {activeCampaign[key as NoteCategory].length === 0 && addingNoteTo !== key && (
                                    <p className="text-brand-text-muted italic col-span-full">No {title.toLowerCase()} added yet.</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center text-brand-text-muted h-full flex flex-col justify-center items-center">
                    <p>Select a campaign to view its notes, or create a new one to get started.</p>
                </div>
            )}
        </div>
    );
};