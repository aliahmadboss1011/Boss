import React, { useState, useCallback, useEffect } from 'react';
import { StoryPanel } from './components/StoryPanel';
import { InputPanel } from './components/InputPanel';
import { getNextStep } from './services/geminiService';
import type { GameState, StoryPart } from './types';

const SAVE_KEY = 'geminiAdventureSave';

const initialGameState: GameState = {
    story: [
        { type: 'system', text: 'Welcome to Gemini Adventure! Click "New Game" to begin your journey, or "Load" if you have a saved game.' }
    ],
    inventory: [],
    isGameOver: true,
    currentScene: 'The story has not yet begun.',
};

function App() {
    const [gameState, setGameState] = useState<GameState>(initialGameState);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [hasSaveData, setHasSaveData] = useState<boolean>(false);

    useEffect(() => {
        // Check for saved game on initial load
        try {
            const savedData = localStorage.getItem(SAVE_KEY);
            if (savedData) {
                setHasSaveData(true);
            }
        } catch (error) {
            console.error("Could not access local storage:", error);
        }
    }, []);

    const handleNewGame = useCallback(async () => {
        setIsLoading(true);
        setGameState({ ...initialGameState, story: [{ type: 'system', text: 'A new world is being woven...' }], isGameOver: true });
        try {
            const response = await getNextStep(initialGameState, 'START_GAME');
            setGameState({
                story: [{ type: 'narrative', text: response.description }],
                inventory: response.inventory,
                isGameOver: response.gameOver,
                currentScene: response.description,
            });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            setGameState({
                ...initialGameState,
                story: [
                    { type: 'system', text: 'Welcome to Gemini Adventure! Click "New Game" to begin your journey.' },
                    { type: 'error', text: `Failed to start new game: ${errorMessage}` }
                ],
            });
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleActionSubmit = useCallback(async (action: string) => {
        if (!action || isLoading || gameState.isGameOver) return;

        const newStory: StoryPart[] = [
            ...gameState.story,
            { type: 'action', text: `> ${action}` }
        ];
        
        setGameState(prevState => ({ ...prevState, story: newStory }));
        setIsLoading(true);

        try {
            const response = await getNextStep(gameState, action);
            const newNarrative: StoryPart = { type: 'narrative', text: response.description };
            
            const storyUpdates: StoryPart[] = [newNarrative];
            if (response.gameOver && response.gameOverReason) {
                storyUpdates.push({ type: 'system', text: response.gameOverReason });
            }

            setGameState(prevState => ({
                ...prevState,
                story: [...newStory, ...storyUpdates],
                inventory: response.inventory,
                isGameOver: response.gameOver,
                currentScene: response.description,
            }));

        } catch (error) {
             const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
             setGameState(prevState => ({
                ...prevState,
                story: [...newStory, { type: 'error', text: errorMessage }],
             }));
        } finally {
            setIsLoading(false);
        }
    }, [gameState, isLoading]);

    const handleSaveGame = useCallback(() => {
        // FIX: `isGameOver` is a property of `gameState`.
        if (gameState.isGameOver || isLoading) return;
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
            setGameState(prevState => ({
                ...prevState,
                story: [...prevState.story, { type: 'system', text: 'Game saved successfully.' }]
            }));
            setHasSaveData(true);
        } catch (error) {
            console.error("Failed to save game:", error);
            setGameState(prevState => ({
                ...prevState,
                story: [...prevState.story, { type: 'error', text: 'Failed to save game.' }]
            }));
        }
    // FIX: `isGameOver` is not a variable in scope. Since `gameState` is a dependency, this is correct.
    }, [gameState, isLoading]);

    const handleLoadGame = useCallback(() => {
        if (isLoading) return;
        try {
            const savedData = localStorage.getItem(SAVE_KEY);
            if (savedData) {
                const loadedState: GameState = JSON.parse(savedData);
                setGameState({
                    ...loadedState,
                    story: [...loadedState.story, { type: 'system', text: 'Game loaded successfully.' }]
                });
            } else {
                 setGameState(prevState => ({
                    ...prevState,
                    story: [...prevState.story, { type: 'error', text: 'No save data found to load.' }]
                }));
            }
        } catch (error) {
            console.error("Failed to load game:", error);
            setGameState(prevState => ({
                ...prevState,
                story: [...prevState.story, { type: 'error', text: 'Failed to load game. Save data might be corrupted.' }]
            }));
        }
    }, [isLoading]);

    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans bg-cover bg-center" style={{backgroundImage: 'url(https://picsum.photos/seed/adventure/1920/1080)'}}>
            <div className="bg-black/60 min-h-screen flex flex-col p-4 md:p-8">
                <header className="text-center mb-4 md:mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-100" style={{ fontFamily: "'Georgia', serif" }}>
                        Gemini Adventure
                    </h1>
                    <p className="text-gray-400 mt-2">A Dynamic Text RPG</p>
                </header>
                <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl w-full mx-auto">
                    <div className="lg:col-span-2 h-[60vh] lg:h-auto flex flex-col">
                        <StoryPanel story={gameState.story} isLoading={isLoading} />
                    </div>
                    <div className="lg:col-span-1 h-auto flex flex-col">
                         <InputPanel
                            inventory={gameState.inventory}
                            onActionSubmit={handleActionSubmit}
                            onNewGame={handleNewGame}
                            onSaveGame={handleSaveGame}
                            onLoadGame={handleLoadGame}
                            isLoading={isLoading}
                            isGameOver={gameState.isGameOver}
                            hasSaveData={hasSaveData}
                        />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default App;
