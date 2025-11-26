import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Sparkles, Loader2, Image as ImageIcon, Scan, ArrowRight } from 'lucide-react';
import { analyzeImage } from '../services/geminiService';

interface AnalyzeProps {
  initialImageUrl?: string | null;
}

export const Analyze: React.FC<AnalyzeProps> = ({ initialImageUrl }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialImageUrl) {
      setPreviewUrl(initialImageUrl);
      setResult(null);
      setLoadError(null);
      
      const fetchImage = async () => {
        try {
          const response = await fetch(initialImageUrl, { mode: 'cors' });
          if (!response.ok) throw new Error("Network response was not ok");
          const blob = await response.blob();
          const file = new File([blob], "image_to_analyze.jpg", { type: blob.type });
          setSelectedFile(file);
        } catch (e) {
          console.warn("Failed to load initial image automatically (CORS or network error).", e);
          setLoadError("Could not automatically load this image for analysis. Please try saving it and uploading manually.");
        }
      };
      fetchImage();
    }
  }, [initialImageUrl]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null); 
      setLoadError(null);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setLoadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    
    setIsAnalyzing(true);
    const textPrompt = prompt.trim() || "Analyze this image and provide a detailed summary of what it contains, including any text, objects, and key details.";
    
    try {
      const analysis = await analyzeImage(selectedFile, textPrompt);
      setResult(analysis);
    } catch (error) {
      setResult("An error occurred while analyzing the image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="mb-8">
        <h2 className="text-3xl font-bold font-heading text-slate-900 dark:text-white mb-2 flex items-center">
          <Scan className="mr-3 text-indigo-600" size={32} />
          Image Analysis
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg">
          Upload photos of notes, campus landmarks, or events to get instant AI insights.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div 
            className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all duration-300 ${
              previewUrl 
                ? 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-900/10' 
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500'
            }`}
          >
            {previewUrl ? (
              <div className="relative w-full">
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  className="w-full h-64 object-contain rounded-2xl shadow-sm bg-white dark:bg-slate-900/50" 
                />
                <button 
                  onClick={removeFile}
                  className="absolute -top-3 -right-3 bg-red-500 text-white p-1.5 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer w-full flex flex-col items-center py-8"
              >
                <div className="bg-indigo-100 dark:bg-indigo-900/30 p-4 rounded-full mb-4 text-indigo-600 dark:text-indigo-400">
                  <Upload size={32} />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">Upload an Image</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
                  Click to browse. Supports JPG, PNG, and WebP.
                </p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*"
              className="hidden"
            />
          </div>
          
          {loadError && (
             <div className="text-xs text-orange-500 bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg border border-orange-200 dark:border-orange-800">
               {loadError}
             </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ml-1">
              What should I look for?
            </label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. 'Summarize the text in these notes' or 'What building is this?'"
                className="w-full bg-slate-50 dark:bg-slate-900 border-0 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500/50 resize-none min-h-[100px] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all text-base"
              />
              <div className="absolute bottom-3 right-3 text-xs text-slate-400">
                Powered by Gemini 3 Pro
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || isAnalyzing}
              className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles size={20} className="mr-2" />
                  Analyze Image
                </>
              )}
            </button>
          </div>
        </div>

        <div className="h-full">
           <div className={`h-full min-h-[400px] bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 p-8 shadow-sm relative overflow-hidden transition-all ${result ? 'opacity-100' : 'opacity-80'}`}>
              {!result && !isAnalyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 p-8 text-center">
                  <ImageIcon size={48} className="mb-4 opacity-50" />
                  <p className="font-medium text-lg">Analysis results will appear here</p>
                  <p className="text-sm mt-2 max-w-xs opacity-70">Upload an image and ask a question to get started.</p>
                </div>
              )}

              {isAnalyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm z-10">
                   <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full animate-pulse flex items-center justify-center mb-4">
                     <Sparkles className="text-white animate-spin-slow" size={24} />
                   </div>
                   <p className="font-bold text-slate-800 dark:text-white text-lg animate-pulse">Thinking...</p>
                </div>
              )}

              {result && (
                <div className="animate-fade-in-up">
                  <div className="flex items-center mb-6">
                    <div className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 p-2 rounded-xl mr-3">
                      <Sparkles size={20} />
                    </div>
                    <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white">Analysis Result</h3>
                  </div>
                  <div className="prose dark:prose-invert max-w-none">
                    <div className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap text-base">
                      {result}
                    </div>
                  </div>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};