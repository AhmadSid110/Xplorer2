import React, { useState, useEffect } from 'react';
import { useFileSystem } from './hooks/useFileSystem';
import { ExplorerPane } from './components/ExplorerPane';
import { PermissionScreen } from './components/PermissionScreen';
import { CleanerModal } from './components/CleanerModal';
import { Moon, Sun, Layout, Search, Settings, FilePlus, Archive, Trash2, Menu } from 'lucide-react';
import { findNodeByPath } from './services/mockFileSystem';
import { FileNode } from './types';

const App: React.FC = () => {
  const { root, createFolder, deleteItems, renameItem, compressItems, extractZip, scanJunk, removeJunkFiles } = useFileSystem();
  
  // App State
  const [hasPermission, setHasPermission] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isDualPane, setIsDualPane] = useState(true);
  const [activePane, setActivePane] = useState<'left' | 'right'>('left');
  
  // Navigation State
  const [leftPath, setLeftPath] = useState(['storage', 'emulated', '0']);
  const [rightPath, setRightPath] = useState(['storage', 'emulated', '0', 'DCIM']);
  
  // Selection & Modals
  const [leftSelection, setLeftSelection] = useState<string[]>([]);
  const [rightSelection, setRightSelection] = useState<string[]>([]);
  const [showCleaner, setShowCleaner] = useState(false);
  const [junkFiles, setJunkFiles] = useState<FileNode[]>([]);
  
  // Theme Toggle Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const activePath = activePane === 'left' ? leftPath : rightPath;
  const activeSelection = activePane === 'left' ? leftSelection : rightSelection;

  const handleContextAction = (action: string, fileId: string) => {
      // In a real app, logic would map fileId to node to get name.
      // We will perform a lookup from current path children.
      const currentNode = findNodeByPath(root, activePath);
      const targetNode = currentNode?.children?.find(c => c.id === fileId);
      
      if (!targetNode) return;

      switch(action) {
          case 'delete':
              if (confirm(`Are you sure you want to delete ${targetNode.name}?`)) {
                  deleteItems(activePath, [targetNode.name]);
              }
              break;
          case 'rename':
              const newName = prompt("Enter new name:", targetNode.name);
              if (newName && newName !== targetNode.name) {
                  renameItem(activePath, targetNode.name, newName);
              }
              break;
          case 'compress':
              compressItems(activePath, [targetNode.name]);
              break;
          case 'extract':
              extractZip(activePath, targetNode.name);
              break;
          case 'open':
              alert(`Opening ${targetNode.name}`);
              break;
      }
  };

  const openCleaner = () => {
      const junk = scanJunk(root);
      setJunkFiles(junk);
      setShowCleaner(true);
  };

  if (!hasPermission) {
    return <PermissionScreen onGrant={() => setHasPermission(true)} />;
  }

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden">
      
      {/* App Bar */}
      <header className="h-16 bg-surface dark:bg-surface-dark border-b border-gray-200 dark:border-gray-800 flex items-center px-4 justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
             <span className="font-bold text-lg">Dx</span>
          </div>
          <div>
              <h1 className="font-bold text-lg leading-tight">DroidExplorer</h1>
              <p className="text-xs text-gray-500">Non-Root Manager</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
            <button onClick={openCleaner} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300 transition-colors tooltip" title="Storage Cleaner">
                <Trash2 size={20} />
            </button>
            <button onClick={() => setIsDualPane(!isDualPane)} className="hidden md:block p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300 transition-colors">
                <Layout size={20} className={isDualPane ? 'text-primary' : ''} />
            </button>
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300 transition-colors">
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Left Pane */}
        <div className={`flex-1 min-w-0 transition-all duration-300 ${isDualPane ? 'w-1/2' : 'w-full'} ${(!isDualPane && activePane === 'right') ? 'hidden' : 'block'}`}>
            <ExplorerPane 
                root={root} 
                currentPath={leftPath} 
                isActive={activePane === 'left'}
                onActivate={() => setActivePane('left')}
                onNavigate={setLeftPath}
                onSelectionChange={setLeftSelection}
                onContextAction={handleContextAction}
            />
        </div>

        {/* Divider / Pane Separator (Visual only) */}
        {isDualPane && (
            <div className="w-[1px] bg-gray-200 dark:bg-gray-800 z-10"></div>
        )}

        {/* Right Pane */}
        <div className={`flex-1 min-w-0 transition-all duration-300 ${isDualPane ? 'w-1/2' : 'w-full'} ${(!isDualPane && activePane === 'left') ? 'hidden' : 'block'}`}>
             <ExplorerPane 
                root={root} 
                currentPath={rightPath} 
                isActive={activePane === 'right'}
                onActivate={() => setActivePane('right')}
                onNavigate={setRightPath}
                onSelectionChange={setRightSelection}
                onContextAction={handleContextAction}
            />
        </div>

        {/* Floating Action Button for Create Actions */}
        <div className="absolute bottom-6 right-6 flex flex-col gap-3">
             <button 
                onClick={() => {
                   const name = prompt("Enter folder name:");
                   if(name) createFolder(activePath, name);
                }}
                className="w-14 h-14 bg-primary text-white rounded-2xl shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
            >
                 <FilePlus />
             </button>
        </div>
      </main>

      {/* Bottom Bar for Mobile Navigation (Visible only on small screens if not dual pane) */}
      {!isDualPane && (
          <div className="md:hidden h-14 bg-white dark:bg-surface-dark border-t border-gray-200 dark:border-gray-800 flex items-center justify-around">
               <button 
                onClick={() => setActivePane('left')}
                className={`p-2 rounded-lg flex flex-col items-center ${activePane === 'left' ? 'text-primary' : 'text-gray-400'}`}
               >
                   <span className="text-xs font-bold">Pane 1</span>
               </button>
               <button 
                onClick={() => setActivePane('right')}
                className={`p-2 rounded-lg flex flex-col items-center ${activePane === 'right' ? 'text-primary' : 'text-gray-400'}`}
               >
                   <span className="text-xs font-bold">Pane 2</span>
               </button>
          </div>
      )}

      {/* Modals */}
      {showCleaner && (
          <CleanerModal 
            junkFiles={junkFiles} 
            onClose={() => setShowCleaner(false)} 
            onClean={removeJunkFiles}
          />
      )}
    </div>
  );
};

export default App;