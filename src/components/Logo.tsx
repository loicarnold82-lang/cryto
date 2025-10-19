import React from 'react';

export default function AnimatedLogo() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="relative">
        {/* Rotating outer ring */}
        <div className="absolute inset-0 flex items-center justify-center animate-spin" style={{ animationDuration: '3s' }}>
          <div className="w-48 h-48 rounded-full border-4 border-transparent border-t-emerald-400 border-r-blue-500"></div>
        </div>
        
        {/* Counter-rotating inner ring */}
        <div className="absolute inset-0 flex items-center justify-center animate-spin" style={{ animationDuration: '2s', animationDirection: 'reverse' }}>
          <div className="w-40 h-40 rounded-full border-4 border-transparent border-b-emerald-300 border-l-blue-400 opacity-60"></div>
        </div>
        
        {/* Logo container */}
        <div className="relative z-10 bg-slate-800 rounded-2xl p-8 shadow-2xl border border-slate-700">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Base line */}
            <rect x="20" y="95" width="80" height="8" rx="4" fill="#10b981" className="opacity-90"/>
            
            {/* First bar - animated */}
            <rect x="25" y="60" width="18" height="35" rx="4" fill="#10b981" className="animate-pulse" style={{ animationDuration: '2s' }}>
              <animate attributeName="height" values="35;45;35" dur="2s" repeatCount="indefinite"/>
              <animate attributeName="y" values="60;50;60" dur="2s" repeatCount="indefinite"/>
            </rect>
            
            {/* Second bar - animated */}
            <rect x="48" y="40" width="18" height="55" rx="4" fill="#22c55e" className="animate-pulse" style={{ animationDuration: '2s', animationDelay: '0.3s' }}>
              <animate attributeName="height" values="55;65;55" dur="2s" repeatCount="indefinite" begin="0.3s"/>
              <animate attributeName="y" values="40;30;40" dur="2s" repeatCount="indefinite" begin="0.3s"/>
            </rect>
            
            {/* Third bar - animated */}
            <rect x="71" y="20" width="18" height="75" rx="4" fill="#3b82f6" className="animate-pulse" style={{ animationDuration: '2s', animationDelay: '0.6s' }}>
              <animate attributeName="height" values="75;85;75" dur="2s" repeatCount="indefinite" begin="0.6s"/>
              <animate attributeName="y" values="20;10;20" dur="2s" repeatCount="indefinite" begin="0.6s"/>
            </rect>
          </svg>
          
          {/* Glow effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-2xl blur-xl -z-10 animate-pulse"></div>
        </div>
        
        {/* Orbiting dots */}
        <div className="absolute inset-0 flex items-center justify-center animate-spin" style={{ animationDuration: '4s' }}>
          <div className="w-56 h-56 relative">
            <div className="absolute top-0 left-1/2 w-3 h-3 bg-emerald-400 rounded-full -translate-x-1/2 shadow-lg shadow-emerald-400/50"></div>
          </div>
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center animate-spin" style={{ animationDuration: '5s', animationDirection: 'reverse' }}>
          <div className="w-56 h-56 relative">
            <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-blue-400 rounded-full -translate-x-1/2 shadow-lg shadow-blue-400/50"></div>
          </div>
        </div>
      </div>
    </div>
  );
}