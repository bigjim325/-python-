import React from 'react';
import { PopupData } from '../types';

interface PopupProps {
  data: PopupData;
  isFading: boolean;
}

export const Popup: React.FC<PopupProps> = ({ data, isFading }) => {
  const { x, y, text, theme } = data;

  const headerColors = {
    blue: 'bg-gradient-to-r from-blue-600 to-blue-400',
    pink: 'bg-gradient-to-r from-pink-500 to-pink-300',
    purple: 'bg-gradient-to-r from-purple-600 to-purple-400',
  };

  return (
    <div
      className={`fixed flex flex-col w-64 bg-white rounded-lg shadow-2xl border border-gray-300 overflow-hidden transform transition-all duration-1000 ease-in-out select-none pointer-events-none`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        opacity: isFading ? 0 : 1,
        transform: `scale(${isFading ? 0.5 : 1})`,
        zIndex: 100 + data.id, // Ensure newer ones define stacking order, though random is fine too
      }}
    >
      {/* Header */}
      <div className={`h-8 ${headerColors[theme]} flex items-center justify-between px-2`}>
        <span className="text-white text-xs font-bold truncate">温馨提示</span>
        <div className="flex space-x-1">
           <div className="w-3 h-3 bg-red-400 rounded-full opacity-50"></div>
           <div className="w-3 h-3 bg-yellow-400 rounded-full opacity-50"></div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col items-center justify-center space-y-3">
        <div className="flex items-center space-x-3 w-full">
           {/* Simple Icon */}
           <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 font-serif font-bold text-lg">
             i
           </div>
           <p className="text-gray-800 text-sm font-medium leading-tight">
             {text}
           </p>
        </div>
        
        <div className="w-full flex justify-end">
          <button className="px-4 py-1 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded text-xs text-gray-700">
            确定
          </button>
        </div>
      </div>
    </div>
  );
};