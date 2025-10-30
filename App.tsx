import React, { useState, useCallback, useEffect } from 'react';
import { OptionSelector } from './components/OptionSelector';
import { ImageDisplay } from './components/ImageDisplay';
import { generateImage } from './services/geminiService';
import { PROMPT_OPTIONS, SURPRISE_ME_PROMPTS } from './constants';
import type { PromptOptions } from './types';
import { HistoryGallery } from './components/HistoryGallery';

const SurpriseMeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
);


const App: React.FC = () => {
    const [subject, setSubject] = useState<string>('');
    const [options, setOptions] = useState<PromptOptions>({
        style: PROMPT_OPTIONS.styles[0],
        shot: PROMPT_OPTIONS.shots[0],
        timeOfDay: PROMPT_OPTIONS.timesOfDay[0],
        lighting: PROMPT_OPTIONS.lighting[0],
        composition: PROMPT_OPTIONS.compositions[0],
        color: PROMPT_OPTIONS.colors[0],
        aspectRatio: PROMPT_OPTIONS.aspectRatios[0],
    });
    const [numberOfImages, setNumberOfImages] = useState<number>(1);
    const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [lastPrompt, setLastPrompt] = useState<string>('');
    const [history, setHistory] = useState<string[]>([]);

    // Lade Verlauf aus localStorage bei der Initialisierung
    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('imageHistory');
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            }
        } catch (error) {
            console.error("Fehler beim Parsen des Verlaufs aus localStorage", error);
        }
    }, []);

    // Speichere Verlauf in localStorage bei Änderungen
    useEffect(() => {
        try {
            localStorage.setItem('imageHistory', JSON.stringify(history));
        } catch (error) {
            console.error("Fehler beim Speichern des Verlaufs in localStorage", error);
        }
    }, [history]);

    const handleOptionChange = useCallback(<K extends keyof PromptOptions,>(key: K, value: PromptOptions[K]) => {
        setOptions(prev => ({ ...prev, [key]: value }));
    }, []);

    const runImageGeneration = useCallback(async (promptToUse: string) => {
        setIsLoading(true);
        setError(null);
        setGeneratedImages(null);
        
        try {
            const imageUrls = await generateImage(promptToUse, options.aspectRatio, numberOfImages);
            setGeneratedImages(imageUrls);
            setHistory(prev => [...imageUrls, ...prev].slice(0, 50));
        } catch (err) {
            console.error(err);
            setError('Bild konnte nicht generiert werden. Bitte versuchen Sie es später erneut.');
        } finally {
            setIsLoading(false);
        }
    }, [options.aspectRatio, numberOfImages]);

    const handleGenerateClick = () => {
        if (!subject.trim()) {
            setError('Bitte geben Sie ein Hauptmotiv ein.');
            return;
        }

        const promptParts = [
            options.style,
            subject,
            `Bildausschnitt: ${options.shot}`,
            `Tageszeit: ${options.timeOfDay}`,
            `Beleuchtung: ${options.lighting}`,
            `Komposition: ${options.composition}`,
            `Farbpalette: ${options.color}`,
            'ultra-realistisch',
            'detailreich',
            'hohe qualität'
        ];
        const fullPrompt = promptParts.join(', ');

        setLastPrompt(fullPrompt);
        runImageGeneration(fullPrompt);
    };

    const handleRegenerateClick = () => {
        if (lastPrompt) {
            runImageGeneration(lastPrompt);
        } else {
            setError("Zuerst ein Bild generieren, um diese Funktion zu nutzen.");
        }
    };

    const handleSurpriseMeClick = () => {
        const randomSubject = SURPRISE_ME_PROMPTS[Math.floor(Math.random() * SURPRISE_ME_PROMPTS.length)];
        setSubject(randomSubject);
    };

    const handleHistoryClick = (base64Image: string) => {
        setGeneratedImages([base64Image]);
        setError(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-base-100 flex flex-col">
            <header className="bg-base-200 shadow-md p-4 sticky top-0 z-10">
                <h1 className="text-2xl md:text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
                    KI Bild-Generator
                </h1>
            </header>

            <main className="flex-grow container mx-auto p-4 md:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-base-200 p-6 rounded-lg shadow-lg flex flex-col space-y-6 h-fit">
                        <h2 className="text-xl font-semibold border-b border-base-300 pb-2 text-text-primary">Erstellen Sie Ihren Prompt</h2>
                        
                        <div>
                            <label htmlFor="subject" className="block text-sm font-medium text-text-secondary mb-2">1. Hauptmotiv</label>
                             <div className="relative">
                                <input
                                    id="subject"
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="z.B. ein majestätischer Löwe in der Savanne"
                                    className="w-full bg-base-300 border border-base-300 rounded-md shadow-sm p-3 pr-10 text-text-primary focus:ring-brand-primary focus:border-brand-primary transition"
                                />
                                <button 
                                    onClick={handleSurpriseMeClick}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-text-secondary hover:text-brand-primary transition-colors"
                                    aria-label="Überrasche mich"
                                    title="Überrasche mich"
                                >
                                   <SurpriseMeIcon />
                                </button>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <OptionSelector label="2. Stil" value={options.style} onChange={(v) => handleOptionChange('style', v)} options={PROMPT_OPTIONS.styles} />
                            <OptionSelector label="3. Bildausschnitt" value={options.shot} onChange={(v) => handleOptionChange('shot', v)} options={PROMPT_OPTIONS.shots} />
                            <OptionSelector label="4. Tageszeit" value={options.timeOfDay} onChange={(v) => handleOptionChange('timeOfDay', v)} options={PROMPT_OPTIONS.timesOfDay} />
                            <OptionSelector label="5. Beleuchtung" value={options.lighting} onChange={(v) => handleOptionChange('lighting', v)} options={PROMPT_OPTIONS.lighting} />
                            <OptionSelector label="6. Komposition" value={options.composition} onChange={(v) => handleOptionChange('composition', v)} options={PROMPT_OPTIONS.compositions} />
                            <OptionSelector label="7. Farbpalette" value={options.color} onChange={(v) => handleOptionChange('color', v)} options={PROMPT_OPTIONS.colors} />
                            <OptionSelector label="8. Seitenverhältnis" value={options.aspectRatio} onChange={(v) => handleOptionChange('aspectRatio', v)} options={PROMPT_OPTIONS.aspectRatios} />
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-2">9. Anzahl Bilder</label>
                                <select
                                    value={numberOfImages}
                                    onChange={(e) => setNumberOfImages(parseInt(e.target.value, 10))}
                                    className="w-full bg-base-300 border border-base-300 rounded-md shadow-sm p-3 text-text-primary focus:ring-brand-primary focus:border-brand-primary transition"
                                >
                                    {[1, 2, 3, 4].map(n => <option key={n} value={n} className="bg-base-200 text-text-primary">{n}</option>)}
                                </select>
                            </div>
                        </div>

                        <button
                            onClick={handleGenerateClick}
                            disabled={isLoading}
                            className="w-full mt-4 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold py-3 px-4 rounded-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity duration-300 flex items-center justify-center"
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Generiere...
                                </>
                            ) : (
                                'Bild generieren'
                            )}
                        </button>
                    </div>

                    <div className="bg-base-200 p-6 rounded-lg shadow-lg flex items-center justify-center min-h-[400px] lg:min-h-0 lg:sticky top-24">
                        <ImageDisplay isLoading={isLoading} error={error} imageUrls={generatedImages} onRegenerate={handleRegenerateClick} />
                    </div>
                </div>

                <HistoryGallery images={history} onImageClick={handleHistoryClick} />
            </main>
        </div>
    );
};

export default App;
