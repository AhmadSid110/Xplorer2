import { useState, useCallback } from 'react';
import { FileNode, FileType } from '../types';
import { INITIAL_FS_DATA, findNodeByPath } from '../services/mockFileSystem';

export const useFileSystem = () => {
  const [root, setRoot] = useState<FileNode>(INITIAL_FS_DATA);

  // Helper to clone and mutate the tree
  const mutateFS = useCallback((mutationFn: (clonedRoot: FileNode) => void) => {
    setRoot(prev => {
      const clone = JSON.parse(JSON.stringify(prev));
      mutationFn(clone);
      return clone;
    });
  }, []);

  const createFolder = (path: string[], folderName: string) => {
    mutateFS((clonedRoot) => {
      const parent = findNodeByPath(clonedRoot, path);
      if (parent && parent.children) {
        if (!parent.children.find(c => c.name === folderName)) {
            parent.children.push({
                id: `${Date.now()}`,
                name: folderName,
                type: FileType.FOLDER,
                size: 0,
                updatedAt: Date.now(),
                children: []
            });
        }
      }
    });
  };

  const deleteItems = (path: string[], itemNames: string[]) => {
    mutateFS((clonedRoot) => {
      const parent = findNodeByPath(clonedRoot, path);
      if (parent && parent.children) {
        parent.children = parent.children.filter(c => !itemNames.includes(c.name));
      }
    });
  };

  const renameItem = (path: string[], oldName: string, newName: string) => {
     mutateFS((clonedRoot) => {
      const parent = findNodeByPath(clonedRoot, path);
      if (parent && parent.children) {
        const item = parent.children.find(c => c.name === oldName);
        if (item) item.name = newName;
      }
    });
  };

  // Mock Zip functionality
  const compressItems = (path: string[], itemNames: string[]) => {
    mutateFS((clonedRoot) => {
      const parent = findNodeByPath(clonedRoot, path);
      if (parent && parent.children) {
        const timestamp = Date.now();
        const zipName = `archive_${timestamp}.zip`;
        // Calculate rough size
        const items = parent.children.filter(c => itemNames.includes(c.name));
        const totalSize = items.reduce((acc, curr) => acc + curr.size, 0);

        parent.children.push({
            id: `zip_${timestamp}`,
            name: zipName,
            type: FileType.FILE,
            size: Math.floor(totalSize * 0.8), // Compression ratio simulation
            updatedAt: timestamp,
            extension: 'zip'
        });
      }
    });
  };

  // Mock Unzip functionality
  const extractZip = (path: string[], zipName: string) => {
      mutateFS((clonedRoot) => {
        const parent = findNodeByPath(clonedRoot, path);
        if (parent && parent.children) {
            const folderName = zipName.replace('.zip', '');
            parent.children.push({
                id: `extracted_${Date.now()}`,
                name: folderName,
                type: FileType.FOLDER,
                size: 0,
                updatedAt: Date.now(),
                children: [
                    {
                        id: `demo_content_${Date.now()}`,
                        name: 'extracted_content.txt',
                        type: FileType.FILE,
                        size: 1024,
                        updatedAt: Date.now(),
                        extension: 'txt'
                    }
                ]
            });
        }
      });
  };
  
  // Cleaner logic: Returns a count of cleaned items but doesn't commit deletion until 'clean' is called
  const scanJunk = (node: FileNode): FileNode[] => {
      let junk: FileNode[] = [];
      if (node.type === FileType.FILE) {
          if (['.log', '.tmp', '.bak', '.old'].some(ext => node.name.endsWith(ext))) {
              junk.push(node);
          }
      } else if (node.children) {
          for (const child of node.children) {
              junk = [...junk, ...scanJunk(child)];
          }
      }
      return junk;
  };
  
  const removeJunkFiles = () => {
      // A deep recursive filter would be needed, or we implement a simpler "delete by ID map" approach.
      // For simplicity in this demo, we re-traverse and filter.
      const cleanRecursive = (node: FileNode) => {
          if (node.children) {
              node.children = node.children.filter(c => {
                  const isJunk = c.type === FileType.FILE && ['.log', '.tmp', '.bak', '.old'].some(ext => c.name.endsWith(ext));
                  if (!isJunk) {
                      cleanRecursive(c); // Recurse if kept
                  }
                  return !isJunk;
              });
          }
      };

      mutateFS((clonedRoot) => {
          cleanRecursive(clonedRoot);
      });
  };

  return {
    root,
    createFolder,
    deleteItems,
    renameItem,
    compressItems,
    extractZip,
    scanJunk,
    removeJunkFiles
  };
};