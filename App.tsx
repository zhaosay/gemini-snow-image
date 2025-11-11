
import React, { useState, useCallback } from 'react';
import { generateImageFromImageAndPrompt } from './services/geminiService';

const UploadIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
    </svg>
);

const Spinner: React.FC = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const defaultPrompt = `請生成一張垂直三格雪景畫面圖片，每格的比例為 2:3。
畫面主角請參考上傳人物，臉部造型統一，並穿著「韓版大衣」，脖子上圍著藍色圍巾，手拿「透明雨傘」。整體氛圍乾淨柔和、具電影級色調分級，雪花或細雨等自然元素明顯可見，營造出季節感與情緒流動。
並且連貫性的三格故事情境如下：
1.上格：
取原圖主體的中近距離特寫，撐傘站於雪中，神情帶有淡淡情緒，畫面中有緩緩飄落的雪花，主角背景為連綿的雪林，營造柔和、靜謐的冬季氛圍。

2.中格：
全景遠景，主角背對鏡頭，獨自站在空曠雪地中。可見腳印延伸至遠方，畫面留有大量負空間，整體氛圍寂靜、遼闊。

3.下格：
極近距離側臉特寫，細節聚焦於眼神與膚質，捕捉雪花融化在肌膚上的細微光感。`;


const App: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>(defaultPrompt);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = useCallback(async () => {
        if (!imageFile || !prompt) {
            setError("Please upload an image and provide a prompt.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const resultImageUrl = await generateImageFromImageAndPrompt(imageFile, prompt);
            setGeneratedImage(resultImageUrl);
        } catch (e: any) {
            console.error(e);
            setError(e.message || "An unexpected error occurred. Please check the console.");
        } finally {
            setIsLoading(false);
        }
    }, [imageFile, prompt]);

    const isGenerateDisabled = !imageFile || !prompt || isLoading;

    return (
        <div className="bg-slate-900 text-white min-h-screen font-sans antialiased">
            <main className="container mx-auto p-4 sm:p-6 md:p-8">
                <header className="text-center mb-8 md:mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-indigo-500">
                            Gemini Image Storyboard
                        </span>
                    </h1>
                    <p className="mt-3 text-lg text-slate-400 max-w-2xl mx-auto">
                        Upload a reference character, describe a scene, and let AI generate a visual story.
                    </p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input Section */}
                    <div className="flex flex-col gap-6 p-6 bg-slate-800/50 rounded-2xl border border-slate-700 shadow-lg">
                        <div>
                            <h2 className="text-xl font-bold mb-3 text-sky-300">Step 1: Upload Reference Image</h2>
                            <label htmlFor="file-upload" className="cursor-pointer group">
                                <div className="relative border-2 border-dashed border-slate-600 rounded-xl hover:border-sky-500 transition-colors duration-300 p-4 text-center">
                                    <input id="file-upload" type="file" className="sr-only" accept="image/png, image/jpeg" onChange={handleImageChange} />
                                    {imagePreview ? (
                                        <div className="relative">
                                          <img src={imagePreview} alt="Preview" className="mx-auto max-h-60 rounded-lg shadow-md" />
                                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                                            <p className="text-white font-semibold">Change Image</p>
                                          </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-8">
                                            <UploadIcon className="w-12 h-12 text-slate-500 group-hover:text-sky-500 transition-colors" />
                                            <p className="mt-2 text-slate-400">
                                                <span className="font-semibold text-sky-400">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-slate-500">PNG, JPG up to 10MB</p>
                                        </div>
                                    )}
                                </div>
                            </label>
                        </div>

                        <div>
                            <h2 className="text-xl font-bold mb-3 text-sky-300">Step 2: Describe The Scene</h2>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Describe the image you want to create..."
                                className="w-full h-64 p-4 bg-slate-900/70 border border-slate-600 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-300 placeholder-slate-500 resize-y"
                            />
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={isGenerateDisabled}
                            className="w-full flex items-center justify-center gap-2 text-lg font-semibold bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-sky-500/30 focus:outline-none focus:ring-4 focus:ring-sky-500/50"
                        >
                            {isLoading ? <><Spinner /> Generating...</> : "Generate Image"}
                        </button>
                    </div>

                    {/* Output Section */}
                    <div className="flex flex-col items-center justify-center p-6 bg-slate-800/50 rounded-2xl border border-slate-700 shadow-lg min-h-[400px] lg:min-h-0">
                        {isLoading && (
                            <div className="text-center">
                                <Spinner />
                                <p className="mt-4 text-slate-300 animate-pulse">Generating your vision...</p>
                                <p className="mt-2 text-sm text-slate-400">This may take a moment.</p>
                            </div>
                        )}
                        {error && (
                            <div className="text-center text-red-400">
                                <p className="font-bold">Generation Failed</p>
                                <p className="text-sm mt-1">{error}</p>
                            </div>
                        )}
                        {!isLoading && !generatedImage && !error && (
                            <div className="text-center text-slate-500">
                                <p className="text-lg font-medium">Your generated image will appear here</p>
                                <p className="mt-1">Complete the steps on the left to begin</p>
                            </div>
                        )}
                        {generatedImage && (
                            <div className="w-full">
                                <h2 className="text-xl font-bold mb-4 text-center text-sky-300">Result</h2>
                                <img src={generatedImage} alt="Generated" className="w-full h-auto object-contain rounded-lg shadow-2xl" />
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
