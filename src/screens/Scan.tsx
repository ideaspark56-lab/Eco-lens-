import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Image as ImageIcon, X, AlertCircle, Leaf } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { useAppStore } from '../store/useAppStore';

export function Scan() {
  const navigate = useNavigate();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisStage, setAnalysisStage] = useState(0);
  const { addScan } = useAppStore();

  const stages = [
    "Identifying object...",
    "Detecting material...",
    "Evaluating environmental considerations...",
    "Finding better actions..."
  ];

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError("Image is too large. Please select an image under 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target?.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    // Simulate progression for the UI
    const interval = setInterval(() => {
      setAnalysisStage(prev => (prev < 3 ? prev + 1 : prev));
    }, 1500);

    try {
        const mimeTypeMatch = selectedImage.match(/^data:(.*?);base64,/);
        const actualMimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: selectedImage,
          mimeType: actualMimeType,
          description: description
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image. Please try again.');
      }

      const data = await response.json();
      
      clearInterval(interval);
      setAnalysisStage(3);
      
      // Allow user to see final stage
      setTimeout(() => {
        const id = addScan({
          imageUrl: selectedImage,
          userDescription: description,
          ...data
        });
        navigate(`/result/${id}`);
      }, 800);

    } catch (err: any) {
      clearInterval(interval);
      setError(err.message || 'An error occurred during analysis.');
      setIsAnalyzing(false);
      setAnalysisStage(0);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 flex flex-col pb-24"
    >
      <div className="text-center pt-4">
        <h1 className="text-2xl md:text-3xl font-serif text-white mb-2">
          What are you about to throw away?
        </h1>
        <p className="text-sand/70 text-sm">
          Snap a photo for an environmental analysis.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center relative w-full max-w-sm mx-auto">
        <AnimatePresence mode="wait">
          {!selectedImage ? (
            <motion.div 
              key="upload"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full"
            >
              <GlassCard className="p-8 flex flex-col items-center text-center gap-6 border-dashed border-2 border-white/20">
                <div className="bg-white/5 p-4 rounded-full">
                  <Camera className="w-10 h-10 text-emerald-light opacity-80" />
                </div>
                <div className="space-y-3 w-full">
                  <button 
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full primary-button py-4 rounded-xl flex items-center justify-center gap-2 font-medium shadow-lg"
                  >
                    <Camera className="w-5 h-5" />
                    Take a Photo
                  </button>
                  <button 
                    onClick={() => uploadInputRef.current?.click()}
                    className="w-full glass-button py-3 rounded-xl flex items-center justify-center gap-2 text-white"
                  >
                    <ImageIcon className="w-5 h-5" />
                    Upload Image
                  </button>
                </div>
                
                <div className="text-xs text-sand/50 space-y-1 text-left w-full mt-4 bg-black/20 p-3 rounded-lg">
                  <p>✨ Better lighting = better analysis</p>
                  <p>✨ Show the whole object</p>
                  <p>✨ Avoid blurry photos</p>
                </div>
              </GlassCard>
            </motion.div>
          ) : (
            <motion.div 
              key="preview"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full space-y-4"
            >
              <div className="relative rounded-3xl overflow-hidden aspect-[4/5] shadow-2xl border border-white/10">
                <img 
                  src={selectedImage} 
                  alt="Selected item" 
                  className="w-full h-full object-cover"
                />
                
                {/* Overlay during analysis */}
                <AnimatePresence>
                  {isAnalyzing && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 bg-forest/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10"
                    >
                      <div className="relative w-16 h-16 mb-6">
                        <div className="absolute inset-0 border-4 border-emerald-light/20 rounded-full animate-ping"></div>
                        <div className="absolute inset-0 border-4 border-emerald-light border-t-transparent rounded-full animate-spin"></div>
                        <Leaf className="absolute inset-0 m-auto w-6 h-6 text-emerald-light" />
                      </div>
                      <h3 className="text-white font-medium mb-2">Analyzing...</h3>
                      <p className="text-sm text-emerald-light h-6 transition-all duration-300">
                        {stages[analysisStage]}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {!isAnalyzing && (
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 backdrop-blur-md rounded-full text-white transition-colors z-20"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {!isAnalyzing && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add an optional description (e.g. 'Broken plastic toy', 'Takeout container')..."
                    className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder:text-sand/50 resize-none focus:outline-none focus:border-emerald-light/50 transition-colors"
                    rows={2}
                  />
                  
                  <button 
                    onClick={handleAnalyze}
                    className="w-full primary-button py-4 rounded-2xl flex items-center justify-center gap-2 font-semibold text-lg shadow-xl"
                  >
                    Analyze with EcoLens
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <input 
        type="file" 
        ref={cameraInputRef} 
        onChange={handleImageSelect} 
        accept="image/*" 
        capture="environment"
        className="hidden" 
      />
      <input 
        type="file" 
        ref={uploadInputRef} 
        onChange={handleImageSelect} 
        accept="image/*" 
        className="hidden" 
      />

      {error && (
        <div className="fixed bottom-24 left-4 right-4 md:static p-4 bg-red-500/20 border border-red-500/50 rounded-xl flex items-start gap-3 backdrop-blur-md z-50">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-100">{error}</p>
        </div>
      )}
    </motion.div>
  );
}
