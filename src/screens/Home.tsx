import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Scan, ArrowRight, Leaf, Recycle, Star } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { useAppStore } from '../store/useAppStore';

export function Home() {
  const navigate = useNavigate();
  const { stats, scans } = useAppStore();

  const recentScans = scans.slice(0, 3);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-12"
    >
      {/* Hero Section */}
      <section className="text-center space-y-6 py-8">
        <div className="inline-flex items-center justify-center p-3 bg-emerald-light/10 rounded-full mb-2">
          <Leaf className="w-8 h-8 text-emerald-light" />
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-white">
          See it.<br />
          <span className="text-sage">Understand it.</span><br />
          <span className="text-emerald-light">Act better.</span>
        </h1>
        <p className="text-sand/70 max-w-sm mx-auto text-lg">
          Turn everyday objects into better environmental decisions.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button 
            onClick={() => navigate('/scan')}
            className="w-full sm:w-auto primary-button px-8 py-4 rounded-full text-lg flex items-center justify-center gap-2"
          >
            <Scan className="w-5 h-5" />
            Scan an Item
          </button>
        </div>
      </section>

      {/* Today's Impact */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-xl font-serif">Today's Eco Impact</h2>
          <button onClick={() => navigate('/impact')} className="text-sm text-emerald-light flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          <GlassCard className="p-4 flex flex-col items-center justify-center text-center">
            <Scan className="w-5 h-5 text-sage mb-2" />
            <span className="text-2xl font-semibold text-white">{stats.itemsScanned}</span>
            <span className="text-[10px] md:text-xs text-sand/60 uppercase tracking-wider mt-1">Scanned</span>
          </GlassCard>
          <GlassCard className="p-4 flex flex-col items-center justify-center text-center">
            <Recycle className="w-5 h-5 text-emerald-light mb-2" />
            <span className="text-2xl font-semibold text-white">{stats.betterActions}</span>
            <span className="text-[10px] md:text-xs text-sand/60 uppercase tracking-wider mt-1">Actions</span>
          </GlassCard>
          <GlassCard className="p-4 flex flex-col items-center justify-center text-center variant-accent">
            <Star className="w-5 h-5 text-[#facc15] mb-2" />
            <span className="text-2xl font-semibold text-white">{stats.xp}</span>
            <span className="text-[10px] md:text-xs text-sand/60 uppercase tracking-wider mt-1">Eco XP</span>
          </GlassCard>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="space-y-4">
        <h2 className="text-xl font-serif px-2">Today's Challenge</h2>
        <GlassCard variant="accent" className="p-5 flex items-start gap-4">
          <div className="bg-emerald-light/20 p-3 rounded-full shrink-0">
            <Leaf className="w-6 h-6 text-emerald-light" />
          </div>
          <div>
            <h3 className="text-white font-medium mb-1">Find a reusable alternative</h3>
            <p className="text-sm text-sand/80 mb-3">Scan 1 item you can reuse instead of throwing away.</p>
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 bg-black/20 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-light w-1/3 rounded-full" />
              </div>
              <span className="text-xs font-medium text-emerald-light">1 / 3</span>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Recent Scans */}
      {recentScans.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-serif px-2">Recent Scans</h2>
          <div className="grid gap-3">
            {recentScans.map(scan => (
              <GlassCard 
                key={scan.id} 
                className="p-3 flex items-center gap-4 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => navigate(`/result/${scan.id}`)}
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-forest shrink-0">
                  <img src={scan.imageUrl} alt={scan.object} className="w-full h-full object-cover opacity-80" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-medium truncate">{scan.object}</h4>
                  <p className="text-sm text-sand/60 truncate">{scan.material}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs text-emerald-light bg-emerald-light/10 px-2 py-1 rounded-full">
                    {scan.bestAction.type}
                  </span>
                  <ArrowRight className="w-4 h-4 text-sand/40" />
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
