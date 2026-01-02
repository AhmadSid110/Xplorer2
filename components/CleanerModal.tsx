import React, { useState, useEffect } from 'react';
import { Trash2, Loader2, X, AlertTriangle } from 'lucide-react';
import { FileNode } from '../types';
import { formatSize } from '../services/mockFileSystem';

interface Props {
  onClose: () => void;
  onClean: () => void;
  junkFiles: FileNode[];
}

export const CleanerModal: React.FC<Props> = ({ onClose, onClean, junkFiles }) => {
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    // Simulate scan delay
    const timer = setTimeout(() => {
      setScanning(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const totalSize = junkFiles.reduce((acc, curr) => acc + curr.size, 0);

  return (
    <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="p-6 bg-primary text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-full">
              <Trash2 size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Storage Cleaner</h2>
              <p className="text-primary-container text-xs opacity-90">Safe cleanup (logs, tmp, cache)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          {scanning ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="animate-spin text-primary" size={48} />
              <p className="text-gray-500">Scanning system for junk files...</p>
            </div>
          ) : (
            <>
              {junkFiles.length === 0 ? (
                <div className="text-center py-12">
                   <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 dark:text-green-400">
                     <CheckMark />
                   </div>
                   <h3 className="text-lg font-bold">System Clean</h3>
                   <p className="text-gray-500 mt-2">No junk files found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-orange-50 dark:bg-orange-900/10 p-4 rounded-xl border border-orange-100 dark:border-orange-900/20">
                    <div className="flex items-center gap-3 text-orange-600 dark:text-orange-400">
                       <AlertTriangle size={20} />
                       <span className="font-medium">Junk Found</span>
                    </div>
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{formatSize(totalSize)}</span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold ml-1">Details</p>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-700">
                      {junkFiles.map((file, idx) => (
                        <div key={idx} className="p-3 flex justify-between items-center text-sm">
                          <span className="truncate text-gray-700 dark:text-gray-300">{file.name}</span>
                          <span className="text-gray-400 text-xs whitespace-nowrap ml-2">{formatSize(file.size)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
          <button 
            disabled={scanning || junkFiles.length === 0}
            onClick={() => {
              onClean();
              onClose();
            }}
            className="w-full py-3 bg-primary hover:bg-primary/90 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-xl font-semibold shadow-md transition-all active:scale-[0.98]"
          >
             {junkFiles.length > 0 ? `Clean ${formatSize(totalSize)}` : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

const CheckMark = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);
