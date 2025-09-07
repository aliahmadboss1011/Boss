import { GoogleGenAI, Type } from "@google/genai";
import type { GameState, GeminiResponse } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `You are a master storyteller and game master for a classic text-based adventure game. Your goal is to create a rich, immersive, and challenging fantasy world. You will receive the player's current situation, their inventory, and their action. Respond with the outcome in a JSON format. The story should be engaging and adapt to the player's choices. Make the world feel alive with interesting characters, mysterious locations, and challenging puzzles. Be descriptive and evocative. If the player dies or wins, set gameOver to true and provide a concluding reason. Your descriptions should be a few paragraphs long. The inventory should reflect items the player explicitly picks up.`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        description: {
            type: Type.STRING,
            description: "The narrative description of what happens next. This should be detailed and immersive."
        },
        inventory: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING
            },
            description: "The player's updated inventory list. Only include items they are carrying."
        },
        gameOver: {
            type: Type.BOOLEAN,
            description: "Set to true if the player has won or lost the game."
        },
        gameOverReason: {
            type: Type.STRING,
            description: "If gameOver is true, this field explains why the game ended."
        }
    },
    required: ["description", "inventory", "gameOver"]
};


export const getNextStep = async (gameState: GameState, action: string): Promise<GeminiResponse> => {
    const isNewGame = action === 'START_GAME';

    const prompt = isNewGame
        ? `The player has started a new game. Create a compelling opening scenario for a fantasy text adventure. The player should be in a slightly perilous or mysterious situation, with a clear possible first action.`
        : `Current Scene: ${gameState.currentScene}\n\nInventory: [${gameState.inventory.join(', ')}]\n\nPlayer Action: "${action}"`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.8,
                topP: 0.95,
            }
        });
        
        const jsonText = response.text.trim();
        const parsedResponse: GeminiResponse = JSON.parse(jsonText);
        return parsedResponse;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("The story could not continue. The ancient spirits are silent. Please try again.");
    }
};
