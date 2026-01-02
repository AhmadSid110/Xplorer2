import React from 'react';
import { FolderLock, CheckCircle } from 'lucide-react';

interface Props {
  onGrant: () => void;
}

export const PermissionScreen: React.FC<Props> = ({ onGrant }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface dark:bg-surface-dark p-6">
      <div className="max-w-md w-full flex flex-col items-center text-center space-y-6">
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
          <FolderLock size={48} />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Storage Access</h1>
        
        <p className="text-gray-600 dark:text-gray-400">
          DroidExplorer needs permission to manage all files on this device to function correctly. This simulates the 
          <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded text-sm mx-1">MANAGE_EXTERNAL_STORAGE</code> 
          permission on Android.
        </p>

        <div className="bg-surface-variant dark:bg-surface-variant-dark p-4 rounded-xl w-full text-left flex items-start space-x-3">
          <CheckCircle className="text-primary mt-1 shrink-0" size={20} />
          <div>
            <h3 className="font-semibold text-sm">Full Storage Access</h3>
            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">Allows browsing, modification, and deletion of files in internal storage and SD cards.</p>
          </div>
        </div>

        <button 
          onClick={onGrant}
          className="w-full py-3.5 bg-primary hover:bg-primary/90 text-white rounded-full font-medium transition-all transform active:scale-95 shadow-lg"
        >
          Allow Access
        </button>
        
        <p className="text-xs text-gray-500 mt-4">
          This is a web simulation. No actual files on your computer are accessed.
        </p>
      </div>
    </div>
  );
};