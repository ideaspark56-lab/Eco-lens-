import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Scan, Recycle, Sprout } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { useAppStore } from '../store/useAppStore';

export function Impact() {
  const { stats } = useAppStore();

  const calculateProgress = () => {
    const levelThresholds = [0, 50, 150, 300, 600, 1000];
    const currentThreshold = levelThresholds[stats.level - 1] || 0;
    const nextThreshold = levelThresholds[stats.level] || 1000;
    
    const progress = Math.max(0, Math.min(100, ((stats.xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100));
    return { progress, nextThreshold };
  };

  const { progress, nextThreshold } = calculateProgress();

  const getLevelName = (level: number) => {
    switch (level) {
      case 1: return "Seedling";
      case 2: return "Eco Starter";
      case 3: return "Green Explorer";
      case 4: return "Eco Explorer";
      case 5: return "Planet Builder";
      default: return "Eco Master";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-12"
    >
      <div className="text-center pt-4">
        <h1 className="text-2xl md:text-3xl font-serif text-white mb-2">
          Your Eco Impact 🌍
        </h1>
        <p className="text-sand/70 text-sm">
          Every small action makes a difference.
        </p>
      </div>

      {/* Level Card */}
      <GlassCard variant="accent" className="p-6 relative overflow-hidden border-emerald-light/20">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-10">
          <Trophy className="w-48 h-48 text-emerald-light" />
        </div>
        
        <div className="relative z-10 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-light text-sm font-medium uppercase tracking-wider mb-1">Current Level</p>
              <h2 className="text-3xl font-serif text-white">Level {stats.level}</h2>
              <p className="text-xl text-sand/90 font-serif">{getLevelName(stats.level)}</p>
            </div>
            <div className="w-16 h-16 rounded-full bg-emerald-light/20 flex items-center justify-center border border-emerald-light/30">
              <Star className="w-8 h-8 text-[#facc15]" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-white font-medium">{stats.xp} XP</span>
              <span className="text-sand/60">{nextThreshold} XP</span>
            </div>
            <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: 0.2 }}
                className="h-full bg-gradient-to-r from-emerald-accent to-emerald-light rounded-full"
              />
            </div>
            <p className="text-xs text-sand/50 text-right">
              {nextThreshold - stats.xp} XP to Level {stats.level + 1}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <GlassCard className="p-5 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3">
            <Scan className="w-5 h-5 text-sage" />
          </div>
          <span className="text-3xl font-serif text-white mb-1">{stats.itemsScanned}</span>
          <span className="text-xs text-sand/60 uppercase tracking-wider">Items Scanned</span>
        </GlassCard>
        
        <GlassCard className="p-5 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-emerald-light/10 flex items-center justify-center mb-3">
            <Recycle className="w-5 h-5 text-emerald-light" />
          </div>
          <span className="text-3xl font-serif text-white mb-1">{stats.betterActions}</span>
          <span className="text-xs text-sand/60 uppercase tracking-wider">Better Actions</span>
        </GlassCard>

        <GlassCard className="p-5 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-emerald-accent/20 flex items-center justify-center mb-3">
            <Sprout className="w-5 h-5 text-emerald-light" />
          </div>
          <span className="text-3xl font-serif text-white mb-1">{stats.itemsReused}</span>
          <span className="text-xs text-sand/60 uppercase tracking-wider">Items Reused</span>
        </GlassCard>

        <GlassCard className="p-5 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-3">
            <Recycle className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-3xl font-serif text-white mb-1">{stats.itemsRecycled}</span>
          <span className="text-xs text-sand/60 uppercase tracking-wider">Items Recycled</span>
        </GlassCard>
      </div>

      {/* Achievements placeholder for hackathon completeness */}
      <section className="space-y-4">
        <h2 className="text-xl font-serif px-2 text-white">Achievements</h2>
        <div className="space-y-3">
          <GlassCard className={stats.itemsScanned > 0 ? "p-4 flex items-center gap-4 border-emerald-light/20 bg-emerald-light/5" : "p-4 flex items-center gap-4 opacity-50 grayscale"}>
            <div className="w-12 h-12 rounded-full bg-emerald-light/20 flex items-center justify-center shrink-0">
              <Scan className="w-6 h-6 text-emerald-light" />
            </div>
            <div>
              <h3 className="font-medium text-white text-sm">First Scan</h3>
              <p className="text-xs text-sand/60">Analyze your first item.</p>
            </div>
          </GlassCard>
          
          <GlassCard className={stats.itemsReused > 0 ? "p-4 flex items-center gap-4 border-emerald-light/20 bg-emerald-light/5" : "p-4 flex items-center gap-4 opacity-50 grayscale"}>
            <div className="w-12 h-12 rounded-full bg-emerald-light/20 flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6 text-emerald-light" />
            </div>
            <div>
              <h3 className="font-medium text-white text-sm">Creative Mind</h3>
              <p className="text-xs text-sand/60">Reuse 1 item successfully.</p>
            </div>
          </GlassCard>
        </div>
      </section>
    </motion.div>
  );
}
