import React, { useState } from 'react';
import { PaperPlaneIcon, SparklesIcon, SaveIcon, LoadIcon } from './icons';

interface InputPanelProps {
    inventory: string[];
    onActionSubmit: (action: string) => void;
    onNewGame: () => void;
    onSaveGame: () => void;
    onLoadGame: () => void;
    isLoading: boolean;
    isGameOver: boolean;
    hasSaveData: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({ inventory, onActionSubmit, onNewGame, onSaveGame, onLoadGame, isLoading, isGameOver, hasSaveData }) => {
    const [action, setAction] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (action.trim() && !isLoading && !isGameOver) {
            onActionSubmit(action.trim());
            setAction('');
        }
    };

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-lg p-6 flex flex-col h-full border border-gray-700">
            <h2 className="text-2xl font-bold text-gray-100 mb-4 border-b border-gray-600 pb-2">Controls</h2>
            
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-amber-400 mb-2">Inventory</h3>
                <div className="bg-gray-900/50 rounded-md p-3 min-h-[6rem] border border-gray-700">
                    {inventory.length > 0 ? (
                        <ul className="list-disc list-inside text-gray-300">
                            {inventory.map((item, index) => (
                                <li key={index} className="capitalize">{item}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic">Your pockets are empty.</p>
                    )}
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-auto">
                <div className="flex flex-col gap-4">
                     <label htmlFor="action-input" className="font-semibold text-cyan-400">What do you do next?</label>
                    <div className="flex gap-2">
                        <input
                            id="action-input"
                            type="text"
                            value={action}
                            onChange={(e) => setAction(e.target.value)}
                            placeholder={isGameOver ? "The story has ended." : "e.g., go north, inspect the chest..."}
                            disabled={isLoading || isGameOver}
                            className="w-full bg-gray-900/50 text-gray-200 placeholder-gray-500 rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 disabled:opacity-50"
                        />
                        <button
                            type="submit"
                            disabled={isLoading || isGameOver}
                            aria-label="Submit action"
                            className="bg-cyan-600 text-white rounded-md px-4 py-2 flex items-center justify-center font-semibold hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed transition duration-200"
                        >
                           <PaperPlaneIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </form>
            
            <div className="mt-6 flex flex-col sm:flex-row gap-2">
                 <button
                    onClick={onNewGame}
                    disabled={isLoading}
                    className="flex-1 bg-amber-600 text-white rounded-md px-4 py-2 flex items-center justify-center gap-2 font-semibold hover:bg-amber-500 disabled:bg-amber-800 disabled:cursor-not-allowed transition duration-200"
                >
                    <SparklesIcon className="w-5 h-5" />
                    <span>New Game</span>
                </button>
                <button
                    onClick={onSaveGame}
                    disabled={isLoading || isGameOver}
                    className="flex-1 bg-sky-600 text-white rounded-md px-4 py-2 flex items-center justify-center gap-2 font-semibold hover:bg-sky-500 disabled:bg-sky-800 disabled:cursor-not-allowed transition duration-200"
                >
                    <SaveIcon className="w-5 h-5" />
                    <span>Save</span>
                </button>
                 <button
                    onClick={onLoadGame}
                    disabled={isLoading || !hasSaveData}
                    className="flex-1 bg-emerald-600 text-white rounded-md px-4 py-2 flex items-center justify-center gap-2 font-semibold hover:bg-emerald-500 disabled:bg-emerald-800 disabled:cursor-not-allowed transition duration-200"
                >
                    <LoadIcon className="w-5 h-5" />
                    <span>Load</span>
                </button>
            </div>
        </div>
    );
};
