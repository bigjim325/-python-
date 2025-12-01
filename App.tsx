import React, { useState, useEffect, useRef } from 'react';
import { Popup } from './components/Popup';
import { Heart } from './components/Heart';
import { POPUP_MESSAGES, TIMING } from './constants';
import { PopupData } from './types';

enum Stage {
  Start,
  Flooding,
  Clearing,
  Heart,
  Final,
}

const App: React.FC = () => {
  const [stage, setStage] = useState<Stage>(Stage.Start);
  const [popups, setPopups] = useState<PopupData[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Customization State
  const [recipientName, setRecipientName] = useState<string>("");
  const [showShareModal, setShowShareModal] = useState(false);
  const [customNameInput, setCustomNameInput] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  const [copyError, setCopyError] = useState(false);
  
  // Ref for counters to avoid dependency loops in intervals
  const popupCountRef = useRef(0);

  // Initialize from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    if (to) {
      setRecipientName(to);
    }
  }, []);

  // Helper to generate random position
  const getRandomPos = () => {
    // Keep within 10-80% to avoid edge clipping
    return {
      x: Math.random() * 70 + 5,
      y: Math.random() * 70 + 10,
    };
  };

  // Helper to get random message
  const getRandomMessage = () => POPUP_MESSAGES[Math.floor(Math.random() * POPUP_MESSAGES.length)];
  
  // Helper to get random theme
  const getRandomTheme = () => {
    const themes = ['blue', 'pink', 'purple'] as const;
    return themes[Math.floor(Math.random() * themes.length)];
  };

  const resetApp = () => {
    setPopups([]);
    setStage(Stage.Start);
  };

  // Calculate link dynamically for display
  const getShareLink = () => {
     // In some environments, window.location.origin might be null or 'null'
     const origin = window.location.origin && window.location.origin !== 'null' 
        ? window.location.origin 
        : '';
     const pathname = window.location.pathname || '';
     const baseUrl = origin + pathname;
     
     return customNameInput.trim() 
      ? `${baseUrl}?to=${encodeURIComponent(customNameInput.trim())}` 
      : baseUrl;
  };
  const shareLink = getShareLink();

  const handleCopyLink = async () => {
    setCopyError(false);
    try {
      // Try the modern API first
      await navigator.clipboard.writeText(shareLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      // Fallback 1: Select text and try execCommand
      const input = document.getElementById('share-link-input') as HTMLInputElement;
      if (input) {
        input.select();
        input.setSelectionRange(0, 99999); // For mobile devices
        try {
           const successful = document.execCommand('copy');
           if (successful) {
             setCopySuccess(true);
             setTimeout(() => setCopySuccess(false), 2000);
           } else {
             throw new Error('execCommand failed');
           }
        } catch (e) {
           console.error("Copy failed", e);
           // Fallback 2: Just show error animation/state so user knows to manual copy
           setCopyError(true);
           setTimeout(() => setCopyError(false), 1000);
        }
      }
    }
  };

  useEffect(() => {
    let popupInterval: any;
    let sequenceTimer: any;

    if (stage === Stage.Flooding) {
      // Add popups rapidly
      popupInterval = setInterval(() => {
        const { x, y } = getRandomPos();
        const newPopup: PopupData = {
          id: Date.now() + Math.random(),
          x,
          y,
          text: getRandomMessage(),
          theme: getRandomTheme(),
        };

        setPopups(prev => {
          // Limit max popups to prevent browser crash/lag, especially on mobile
          const maxPopups = window.innerWidth < 768 ? 30 : 60;
          const updated = [...prev, newPopup];
          if (updated.length > maxPopups) updated.shift();
          return updated;
        });

        popupCountRef.current++;
      }, 150); // New popup every 150ms

      // Schedule transition to Clearing
      sequenceTimer = setTimeout(() => {
        setStage(Stage.Clearing);
      }, TIMING.FLOOD_DURATION);
    } 
    else if (stage === Stage.Clearing) {
      // Clear popups after a short delay
      setTimeout(() => {
        // Just wait for the CSS transition (handled in render by isFading)
        // Then move to Heart stage
         setTimeout(() => {
            setPopups([]); // Remove from DOM
            setStage(Stage.Heart);
         }, TIMING.FADE_DURATION);
      }, TIMING.CLEAR_DELAY);
    }
    else if (stage === Stage.Heart) {
      // Show heart for a while then final message
      sequenceTimer = setTimeout(() => {
        setStage(Stage.Final);
      }, TIMING.HEART_DURATION);
    }

    return () => {
      if (popupInterval) clearInterval(popupInterval);
      if (sequenceTimer) clearTimeout(sequenceTimer);
    };
  }, [stage]);

  return (
    <div 
      className="relative w-screen h-screen bg-black overflow-hidden" 
      ref={containerRef}
    >
      {/* Start Screen */}
      {stage === Stage.Start && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-50">
           <button
             onClick={() => setStage(Stage.Flooding)}
             className="group relative px-8 py-4 bg-white/10 backdrop-blur-sm border border-pink-500/30 rounded-2xl overflow-hidden transition-all duration-300 hover:bg-white/20 hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(236,72,153,0.3)]"
           >
             <div className="absolute inset-0 bg-gradient-to-r from-pink-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
             <div className="flex items-center space-x-3 relative z-10">
               <span className="text-2xl animate-bounce">💌</span>
               <span className="text-xl font-medium text-pink-100 group-hover:text-white transition-colors">
                 {recipientName ? `给 ${recipientName} 的一封信` : "给你的一封信"}
               </span>
             </div>
           </button>

           {/* Create Link Button (Bottom Right) */}
           <button 
             onClick={() => setShowShareModal(true)}
             className="absolute bottom-6 right-6 text-white/40 hover:text-white/80 text-xs flex items-center space-x-1 transition-colors z-50"
           >
             <span>🔗 生成专属链接</span>
           </button>
        </div>
      )}

      {/* Share/Create Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl w-full max-w-sm overflow-hidden shadow-2xl animate-pop-in">
             <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-4 flex justify-between items-center">
               <h3 className="text-white font-bold">制作专属表白</h3>
               <button onClick={() => setShowShareModal(false)} className="text-white/80 hover:text-white">✕</button>
             </div>
             <div className="p-6 space-y-4">
               <div>
                 <label className="block text-gray-700 text-sm font-bold mb-2">对方的名字 (可选)</label>
                 <input 
                   type="text" 
                   value={customNameInput}
                   onChange={(e) => setCustomNameInput(e.target.value)}
                   placeholder="例如：小可爱、老婆、亲爱的"
                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                 />
               </div>
               
               {/* Link Display and Copy */}
               <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">专属链接</label>
                  <input 
                    id="share-link-input"
                    type="text" 
                    readOnly
                    value={shareLink}
                    onClick={(e) => e.currentTarget.select()}
                    className="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-xs text-gray-500 font-mono focus:outline-none mb-3 cursor-text"
                  />
                  <button 
                    onClick={handleCopyLink}
                    className={`w-full py-3 rounded-lg font-bold text-white transition-all transform active:scale-95 ${
                      copySuccess ? 'bg-green-500' : 
                      copyError ? 'bg-red-500 animate-shake' : 
                      'bg-pink-500 hover:bg-pink-600'
                    }`}
                  >
                    {copySuccess ? '已复制！发送给TA吧' : copyError ? '复制失败，请手动长按链接复制' : '复制链接'}
                  </button>
               </div>

               <p className="text-xs text-gray-400 text-center">
                 如果不方便复制，可以直接长按上方的链接框全选复制
               </p>
             </div>
          </div>
        </div>
      )}

      {/* Popups Layer */}
      {stage !== Stage.Heart && stage !== Stage.Final && stage !== Stage.Start && (
        <div className="absolute inset-0 pointer-events-none">
          {popups.map(p => (
            <Popup 
              key={p.id} 
              data={p} 
              isFading={stage === Stage.Clearing} 
            />
          ))}
        </div>
      )}

      {/* Heart Layer */}
      {stage === Stage.Heart && (
        <div className="absolute inset-0 animate-fade-in opacity-0" style={{ animationName: 'fadeIn', animationDuration: '1s', animationFillMode: 'forwards' }}>
          <Heart />
        </div>
      )}

      {/* Final Dialog Layer */}
      {stage === Stage.Final && (
        <div className="absolute inset-0 flex items-center justify-center z-50 animate-bounce-in">
           <div className="bg-white rounded-lg shadow-2xl overflow-hidden w-80 transform transition-all animate-pop-in">
              <div className="h-10 bg-gradient-to-r from-pink-500 to-red-500 flex items-center justify-between px-3">
                 <span className="text-white font-bold">New Message</span>
                 <button 
                   onClick={resetApp}
                   className="text-white opacity-70 hover:opacity-100"
                 >✕</button>
              </div>
              <div className="p-8 flex flex-col items-center">
                 <div className="text-4xl mb-4">💌</div>
                 <h2 className="text-2xl font-bold text-gray-800 mb-2">我想你了</h2>
                 <p className="text-gray-500 text-sm mb-6 text-center">
                    {recipientName ? `Dear ${recipientName}, ` : ""}I miss you so much.
                 </p>
                 <div className="flex flex-col space-y-3 w-full">
                    <button 
                      onClick={resetApp}
                      className="w-full px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-full transition-colors shadow-lg"
                    >
                      我也是 (Me too)
                    </button>
                    {/* Also allow creating a link from the end screen */}
                    <button 
                      onClick={() => setShowShareModal(true)}
                      className="text-xs text-gray-400 hover:text-pink-500 underline text-center"
                    >
                      我也要制作发给别人
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Optional: Simple CSS animations for entrances */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes popIn {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-pop-in {
          animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }
      `}</style>
    </div>
  );
};

export default App;