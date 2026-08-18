import React from 'react';
import { cn } from '../lib/utils';

interface GlassCardProps extends React.ComponentProps<"div"> {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'dark';
}

export function GlassCard({ children, className, variant = 'default', ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "backdrop-blur-xl border rounded-[24px] overflow-hidden",
        variant === 'default' && "bg-white/[0.03] border-white/[0.08] shadow-lg",
        variant === 'accent' && "bg-emerald-primary/40 border-emerald-light/20 shadow-xl",
        variant === 'dark' && "bg-black/20 border-white/5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
