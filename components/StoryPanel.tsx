import React, { useRef, useEffect } from 'react';
import type { StoryPart } from '../types';

interface StoryPanelProps {
    story: StoryPart[];
    isLoading: boolean;
}

const getTextColor = (type: StoryPart['type']) => {
    switch (type) {
        case 'action':
            return 'text-cyan-300 italic';
        case 'system':
            return 'text-amber-400';
        case 'error':
            return 'text-red-400 font-bold';
        case 'narrative':
        default:
            return 'text-gray-300';
    }
};

export const StoryPanel: React.FC<StoryPanelProps> = ({ story, isLoading }) => {
    const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [story, isLoading]);

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-lg p-6 overflow-y-auto h-full border border-gray-700">
            <div className="prose prose-invert max-w-none prose-p:text-gray-300 prose-headings:text-gray-100">
                {story.map((part, index) => (
                    <p key={index} className={`${getTextColor(part.type)}`}>
                        {part.text}
                    </p>
                ))}
                {isLoading && (
                     <div className="flex items-center gap-3 text-gray-400">
                        <div className="w-4 h-4 border-2 border-dashed rounded-full animate-spin border-cyan-400"></div>
                        <span>The world is changing...</span>
                    </div>
                )}
                <div ref={endOfMessagesRef} />
            </div>
        </div>
    );
};
