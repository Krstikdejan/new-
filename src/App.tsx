/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback } from 'react';
import { 
  Upload, 
  Video, 
  Sparkles, 
  Copy, 
  Check, 
  RefreshCw, 
  X,
  FileVideo,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generatePromptFromVideo } from './services/gemini';

export default function App() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('video/')) {
      setError('Please upload a valid video file.');
      return;
    }
    
    // Limit to 10MB for this demo to avoid base64 overhead issues in browser
    if (file.size > 10 * 1024 * 1024) {
      setError('Video file is too large. Please upload a clip under 10MB.');
      return;
    }

    setError(null);
    setVideoFile(file);
    setGeneratedPrompt(null);
    
    const url = URL.createObjectURL(file);
    setVideoPreview(url);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleGenerate = async () => {
    if (!videoFile) return;

    setIsGenerating(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(videoFile);
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        try {
          const prompt = await generatePromptFromVideo(base64, videoFile.type);
          setGeneratedPrompt(prompt);
        } catch (err: any) {
          setError('Failed to analyze video. ' + (err.message || ''));
        } finally {
          setIsGenerating(false);
        }
      };
    } catch (err) {
      setError('Error processing video file.');
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedPrompt) {
      navigator.clipboard.writeText(generatedPrompt);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const reset = () => {
    setVideoFile(null);
    setVideoPreview(null);
    setGeneratedPrompt(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-3xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-600 text-xs font-medium uppercase tracking-wider mb-2"
          >
            <Sparkles size={12} className="text-zinc-400" />
            AI Video Analysis
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold tracking-tight gradient-text"
          >
            Video2Prompt
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-500 max-w-md mx-auto"
          >
            Upload a video clip and let Gemini generate a high-quality descriptive prompt for your next creation.
          </motion.p>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {!videoFile ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className="relative group cursor-pointer"
            >
              <div className="absolute -inset-1 bg-linear-to-r from-zinc-200 to-zinc-100 rounded-2xl blur-sm opacity-25 group-hover:opacity-50 transition duration-500"></div>
              <div className="relative glass-card rounded-2xl p-12 flex flex-col items-center justify-center border-dashed border-2 border-zinc-300 group-hover:border-zinc-400 transition-colors h-[300px]">
                <div className="p-4 rounded-full bg-zinc-50 text-zinc-400 group-hover:text-zinc-600 group-hover:bg-zinc-100 transition-all mb-4">
                  <Upload size={32} />
                </div>
                <p className="text-lg font-medium text-zinc-700">Drop your video here</p>
                <p className="text-sm text-zinc-400 mt-1">or click to browse files</p>
                <p className="text-xs text-zinc-400 mt-4 uppercase tracking-widest font-mono">MP4, WEBM (Max 10MB)</p>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="video/*"
                  className="hidden"
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="glass-card rounded-2xl overflow-hidden relative">
                <video 
                  src={videoPreview || ''} 
                  controls 
                  className="w-full aspect-video object-cover bg-black"
                />
                <button 
                  onClick={reset}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-zinc-600">
                  <div className="p-2 rounded-lg bg-zinc-100">
                    <FileVideo size={20} />
                  </div>
                  <div className="text-sm">
                    <p className="font-medium truncate max-w-[200px]">{videoFile.name}</p>
                    <p className="text-zinc-400">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                </div>

                {!generatedPrompt && (
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 text-white font-medium hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-zinc-200"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw size={18} className="animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Generate Prompt
                      </>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex items-center gap-2 p-4 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100"
            >
              <AlertCircle size={16} />
              {error}
            </motion.div>
          )}

          <AnimatePresence>
            {generatedPrompt && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                    <ChevronRight size={14} />
                    Generated Prompt
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-zinc-200 text-zinc-600 text-sm font-medium hover:bg-zinc-50 transition-colors"
                    >
                      {isCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                      {isCopied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={handleGenerate}
                      disabled={isGenerating}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-zinc-200 text-zinc-600 text-sm font-medium hover:bg-zinc-50 transition-colors"
                    >
                      <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
                      Regenerate
                    </button>
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-6 font-mono text-sm leading-relaxed text-zinc-800 border-zinc-200 shadow-inner bg-zinc-50/50">
                  {generatedPrompt}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="pt-8 border-t border-zinc-100 text-center">
          <p className="text-xs text-zinc-400 font-mono uppercase tracking-[0.2em]">
            Powered by Gemini 3 Flash
          </p>
        </div>
      </div>
    </div>
  );
}
