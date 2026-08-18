import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Recycle, Wrench, Sprout, Trash2, CheckCircle2, 
  HelpCircle, Lightbulb, Zap, AlertTriangle, ChevronDown, MessageCircle 
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { useAppStore, ActionType } from '../store/useAppStore';
import { cn } from '../lib/utils';

const ActionIcon = ({ type, className }: { type: ActionType | string, className?: string }) => {
  switch (type.toLowerCase()) {
    case 'recycle': return <Recycle className={className} />;
    case 'reuse': return <Recycle className={className} />;
    case 'compost': return <Sprout className={className} />;
    case 'repair': return <Wrench className={className} />;
    default: return <Trash2 className={className} />;
  }
};

export function Result() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { scans, markActionComplete, toggleChatbot } = useAppStore();
  const [showWhy, setShowWhy] = useState(false);
  const [activeWhatIf, setActiveWhatIf] = useState<number | null>(null);

  const scan = scans.find(s => s.id === id);

  if (!scan) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-xl text-white">Scan not found</h2>
        <button onClick={() => navigate('/')} className="text-emerald-light">Return Home</button>
      </div>
    );
  }

  const handleComplete = (type: ActionType) => {
    markActionComplete(scan.id, type);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-20"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl md:text-2xl font-serif text-white truncate">{scan.object}</h1>
          <p className="text-sm text-sand/60">{scan.material} • {scan.confidence}% match</p>
        </div>
      </div>

      {/* Image Banner */}
      <div className="w-full h-48 md:h-64 rounded-[24px] overflow-hidden relative shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-t from-forest/90 to-transparent z-10" />
        <img src={scan.imageUrl} alt={scan.object} className="w-full h-full object-cover" />
      </div>

      {scan.safetyNotes && scan.safetyNotes.length > 0 && (
        <GlassCard className="p-4 border-amber-500/30 bg-amber-500/10 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <ul className="text-sm text-amber-100/90 list-disc list-inside space-y-1">
            {scan.safetyNotes.map((note, i) => <li key={i}>{note}</li>)}
          </ul>
        </GlassCard>
      )}

      {/* BEST ACTION */}
      <section className="space-y-4">
        <h2 className="text-xs uppercase tracking-[0.2em] text-emerald-light/80 ml-2 font-semibold">
          Recommended
        </h2>
        <GlassCard variant="accent" className="p-1 border border-emerald-light/30">
          <div className="p-6 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-light/20 text-emerald-light mb-2 border border-emerald-light/30">
              <ActionIcon type={scan.bestAction.type} className="w-8 h-8" />
            </div>
            
            <div>
              <h3 className="text-2xl font-serif text-white mb-2">{scan.bestAction.title}</h3>
              <p className="text-sm text-sand/80 max-w-sm mx-auto">
                {scan.bestAction.reason}
              </p>
            </div>
            
            <div className="pt-4 border-t border-white/10">
              <button 
                onClick={() => setShowWhy(!showWhy)}
                className="text-sm text-emerald-light flex items-center justify-center gap-2 mx-auto hover:text-white transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                Why this recommendation?
                <ChevronDown className={cn("w-4 h-4 transition-transform", showWhy && "rotate-180")} />
              </button>
              
              <AnimatePresence>
                {showWhy && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 text-sm text-sand/70 text-left bg-black/20 p-4 rounded-xl mt-4">
                      {scan.environmentalConcern}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </GlassCard>

        {/* Action Completion */}
        {scan.completedAction ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-center gap-2 p-4 bg-emerald-light/10 text-emerald-light rounded-xl border border-emerald-light/20">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">Action Completed ({scan.completedAction})</span>
            </div>
            {scan.userDescription && (
              <div className="text-xs text-sand/50 text-center px-4">
                You described this as: "{scan.userDescription}"
              </div>
            )}
          </div>
        ) : (
          <button 
            onClick={() => handleComplete(scan.bestAction.type as ActionType)}
            className="w-full primary-button py-4 rounded-2xl flex items-center justify-center gap-2 font-semibold shadow-lg"
          >
            Mark as Done (+20 XP)
          </button>
        )}

        <button 
          onClick={() => toggleChatbot(true)}
          className="w-full bg-white/5 border border-emerald-light/30 text-emerald-light py-3 rounded-xl flex items-center justify-center gap-2 font-medium hover:bg-white/10 transition-colors mt-2 shadow-lg"
        >
          <MessageCircle className="w-5 h-5" />
          Ask AI about this item
        </button>
      </section>

      {/* WHAT IF - Signature Feature */}
      <section className="space-y-4 pt-6">
        <h2 className="text-xl font-serif px-2 flex items-center gap-2 text-white">
          <Zap className="w-5 h-5 text-[#facc15]" />
          What If?
        </h2>
        <div className="space-y-3">
          {scan.whatIfScenarios.map((scenario, index) => (
            <GlassCard key={index} className="overflow-hidden transition-all duration-300">
              <button 
                onClick={() => setActiveWhatIf(activeWhatIf === index ? null : index)}
                className="w-full text-left p-4 flex items-center justify-between"
              >
                <span className="font-medium text-white text-sm md:text-base">{scenario.choice}</span>
                <ChevronDown className={cn("w-5 h-5 text-sand/50 transition-transform", activeWhatIf === index && "rotate-180")} />
              </button>
              
              <AnimatePresence>
                {activeWhatIf === index && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 text-sm text-sand/70 border-t border-white/5 pt-3">
                      {scenario.consequence}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* REUSE IDEAS */}
      {scan.reuseIdeas && scan.reuseIdeas.length > 0 && (
        <section className="space-y-4 pt-6">
          <h2 className="text-xl font-serif px-2 flex items-center gap-2 text-white">
            <Lightbulb className="w-5 h-5 text-emerald-light" />
            Give me reuse ideas
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {scan.reuseIdeas.map((idea, index) => (
              <GlassCard key={index} className="p-5 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-medium text-white">{idea.title}</h3>
                  <span className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-medium uppercase tracking-wider",
                    idea.difficulty.toLowerCase() === 'easy' ? "bg-emerald-light/20 text-emerald-light" : 
                    idea.difficulty.toLowerCase() === 'medium' ? "bg-amber-500/20 text-amber-400" : 
                    "bg-red-500/20 text-red-400"
                  )}>
                    {idea.difficulty}
                  </span>
                </div>
                <p className="text-sm text-sand/70">{idea.description}</p>
                
                {idea.materials && idea.materials.length > 0 && (
                  <div className="pt-2 border-t border-white/5">
                    <p className="text-xs text-sand/50 mb-1">Needs:</p>
                    <p className="text-xs text-sand/80">{idea.materials.join(', ')}</p>
                  </div>
                )}
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* ALTERNATIVES */}
      {scan.alternatives && scan.alternatives.length > 0 && (
        <section className="space-y-4 pt-6">
          <h2 className="text-xl font-serif px-2 text-white">Better Alternatives</h2>
          <div className="grid gap-3">
            {scan.alternatives.map((alt, index) => (
              <GlassCard key={index} className="p-4 flex gap-4 items-start">
                <div className="bg-white/5 p-2 rounded-lg shrink-0">
                  <ActionIcon type={alt.type} className="w-5 h-5 text-sage" />
                </div>
                <div>
                  <h3 className="font-medium text-white text-sm mb-1">{alt.title}</h3>
                  <p className="text-xs text-sand/60">{alt.reason}</p>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
