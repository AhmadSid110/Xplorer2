import React, { useState, useRef, useEffect } from 'react';
import { FileNode, FileType } from '../types';
import { findNodeByPath, formatSize } from '../services/mockFileSystem';
import { FileIcon } from './FileIcon';
import { ChevronRight, ArrowUp, FolderOpen, MoreVertical } from 'lucide-react';

interface Props {
  root: FileNode;
  currentPath: string[];
  isActive: boolean;
  onNavigate: (path: string[]) => void;
  onActivate: () => void;
  onSelectionChange: (selectedIds: string[]) => void;
  onContextAction: (action: string, targetId: string) => void;
}

export const ExplorerPane: React.FC<Props> = ({ 
  root, 
  currentPath, 
  isActive, 
  onNavigate, 
  onActivate,
  onSelectionChange,
  onContextAction
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, fileId: string } | null>(null);
  
  const currentNode = findNodeByPath(root, currentPath);
  const files = currentNode?.children || [];
  
  // Sort: Folders first, then files
  const sortedFiles = [...files].sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name);
    return a.type === FileType.FOLDER ? -1 : 1;
  });

  const handleItemClick = (file: FileNode) => {
    onActivate();
    if (file.type === FileType.FOLDER) {
      onNavigate([...currentPath, file.name]);
    } else {
      // Simulate opening file
      alert(`Opening ${file.name}...`);
    }
  };

  const handleUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    onActivate();
    if (currentPath.length > 3) { // >3 because ['storage', 'emulated', '0'] is root
      onNavigate(currentPath.slice(0, -1));
    }
  };

  const toggleSelect = (id: string, multi: boolean) => {
    const newSet = new Set(multi ? selectedIds : []);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
    onSelectionChange(Array.from(newSet));
  };

  const handleContextMenu = (e: React.MouseEvent, fileId: string) => {
    e.preventDefault();
    onActivate();
    setContextMenu({ x: e.clientX, y: e.clientY, fileId });
    if (!selectedIds.has(fileId)) {
      setSelectedIds(new Set([fileId]));
      onSelectionChange([fileId]);
    }
  };

  useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  return (
    <div 
      className={`flex flex-col h-full bg-white dark:bg-surface-dark transition-colors duration-200 border-r border-gray-200 dark:border-gray-800 relative ${isActive ? 'ring-2 ring-primary/20 ring-inset' : ''}`}
      onClick={onActivate}
    >
      {/* Breadcrumb / Path Bar */}
      <div className="flex items-center p-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
        <button 
          onClick={handleUp}
          disabled={currentPath.length <= 3}
          className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowUp size={18} />
        </button>
        <div className="ml-3 flex-1 overflow-x-auto whitespace-nowrap scrollbar-hide text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
            <span className="text-gray-400 px-1">/</span>
            {currentPath.slice(2).map((part, i) => (
                <React.Fragment key={i}>
                    <span 
                      className="hover:text-primary cursor-pointer"
                      onClick={(e) => {
                          e.stopPropagation();
                          // navigate to this part
                          onNavigate(currentPath.slice(0, 3 + i + 1));
                      }}
                    >
                        {part}
                    </span>
                    {i < currentPath.slice(2).length - 1 && <ChevronRight size={14} className="text-gray-400 mx-1" />}
                </React.Fragment>
            ))}
        </div>
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {sortedFiles.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <FolderOpen size={48} className="mb-2 opacity-50" />
                <span className="text-sm">Empty Folder</span>
            </div>
        ) : (
            sortedFiles.map(file => {
                const isSelected = selectedIds.has(file.id);
                return (
                    <div
                        key={file.id}
                        onClick={(e) => {
                            if (e.ctrlKey || e.metaKey) {
                                toggleSelect(file.id, true);
                            } else {
                                handleItemClick(file);
                            }
                        }}
                        onContextMenu={(e) => handleContextMenu(e, file.id)}
                        className={`
                            group flex items-center p-2 rounded-xl cursor-pointer transition-all duration-150
                            ${isSelected ? 'bg-primary/10 dark:bg-primary/20' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}
                        `}
                    >
                        <div className="w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:scale-110 transition-transform">
                            <FileIcon type={file.type} name={file.name} className="w-6 h-6" />
                        </div>
                        <div className="ml-3 flex-1 min-w-0">
                            <p className={`text-sm font-medium truncate ${isSelected ? 'text-primary' : 'text-gray-900 dark:text-gray-100'}`}>
                                {file.name}
                            </p>
                            <div className="flex items-center text-xs text-gray-500 gap-2">
                                <span>{formatSize(file.size)}</span>
                                {file.type === FileType.FILE && (
                                    <>
                                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                        <span>{new Date(file.updatedAt).toLocaleDateString()}</span>
                                    </>
                                )}
                            </div>
                        </div>
                        <button 
                            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleContextMenu(e, file.id);
                            }}
                        >
                            <MoreVertical size={16} />
                        </button>
                    </div>
                );
            })
        )}
      </div>

      {/* Context Menu Portal */}
      {contextMenu && (
        <div 
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed z-50 bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 rounded-lg py-1 min-w-[160px] animate-in fade-in zoom-in-95 duration-100"
        >
          {['Open', 'Rename', 'Copy', 'Move', 'Compress', 'Delete'].map(action => (
            <button
              key={action}
              onClick={() => onContextAction(action.toLowerCase(), contextMenu.fileId)}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {action}
            </button>
          ))}
           {/* Dynamic Unzip if applicable */}
           {sortedFiles.find(f => f.id === contextMenu.fileId)?.extension === 'zip' && (
               <button
                onClick={() => onContextAction('extract', contextMenu.fileId)}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                Extract Here
                </button>
           )}
        </div>
      )}
    </div>
  );
};