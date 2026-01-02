import { FileNode, FileType } from '../types';

// Helper to generate random date within last year
const randomDate = () => Date.now() - Math.floor(Math.random() * 31536000000);

const createStats = (size: number) => ({
  size,
  updatedAt: randomDate(),
});

// Initial File System Data
export const INITIAL_FS_DATA: FileNode = {
  id: 'root',
  name: 'root',
  type: FileType.FOLDER,
  size: 0,
  updatedAt: Date.now(),
  children: [
    {
      id: 'storage',
      name: 'storage',
      type: FileType.FOLDER,
      ...createStats(0),
      children: [
        {
          id: 'emulated',
          name: 'emulated',
          type: FileType.FOLDER,
          ...createStats(0),
          children: [
            {
              id: '0',
              name: '0',
              type: FileType.FOLDER,
              ...createStats(0),
              children: [
                {
                  id: 'DCIM',
                  name: 'DCIM',
                  type: FileType.FOLDER,
                  ...createStats(0),
                  children: [
                    { id: 'Camera', name: 'Camera', type: FileType.FOLDER, ...createStats(0), children: [
                      { id: 'IMG_2023.jpg', name: 'IMG_2023.jpg', type: FileType.FILE, ...createStats(2500000), extension: 'jpg' },
                      { id: 'IMG_2024.jpg', name: 'IMG_2024.jpg', type: FileType.FILE, ...createStats(2800000), extension: 'jpg' },
                    ]},
                    { id: 'Screenshots', name: 'Screenshots', type: FileType.FOLDER, ...createStats(0), children: [] },
                  ]
                },
                {
                  id: 'Downloads',
                  name: 'Downloads',
                  type: FileType.FOLDER,
                  ...createStats(0),
                  children: [
                    { id: 'document.pdf', name: 'document.pdf', type: FileType.FILE, ...createStats(102400), extension: 'pdf' },
                    { id: 'installer.apk', name: 'installer.apk', type: FileType.FILE, ...createStats(15000000), extension: 'apk' },
                    { id: 'archive.zip', name: 'archive.zip', type: FileType.FILE, ...createStats(5000000), extension: 'zip' },
                  ]
                },
                {
                  id: 'Android',
                  name: 'Android',
                  type: FileType.FOLDER,
                  ...createStats(0),
                  children: [
                    {
                      id: 'data',
                      name: 'data',
                      type: FileType.FOLDER,
                      ...createStats(0),
                      children: [
                         { id: 'com.whatsapp', name: 'com.whatsapp', type: FileType.FOLDER, ...createStats(0), children: [
                           { id: 'cache', name: 'cache', type: FileType.FOLDER, ...createStats(0), children: [
                             { id: 'temp_log.log', name: 'temp_log.log', type: FileType.FILE, ...createStats(1024), extension: 'log' },
                             { id: 'trash.tmp', name: 'trash.tmp', type: FileType.FILE, ...createStats(2048000), extension: 'tmp' }
                           ]}
                         ]},
                         { id: 'com.spotify', name: 'com.spotify', type: FileType.FOLDER, ...createStats(0), children: [] }
                      ]
                    },
                    { id: 'obb', name: 'obb', type: FileType.FOLDER, ...createStats(0), children: [] }
                  ]
                },
                {
                  id: 'Documents',
                  name: 'Documents',
                  type: FileType.FOLDER,
                  ...createStats(0),
                  children: [
                    { id: 'project_notes.txt', name: 'project_notes.txt', type: FileType.FILE, ...createStats(450), extension: 'txt' }
                  ]
                },
                {
                  id: 'Music',
                  name: 'Music',
                  type: FileType.FOLDER,
                  ...createStats(0),
                  children: [
                    { id: 'song.mp3', name: 'song.mp3', type: FileType.FILE, ...createStats(4500000), extension: 'mp3' }
                  ]
                },
                 {
                  id: 'TempJunk',
                  name: 'TempJunk',
                  type: FileType.FOLDER,
                  ...createStats(0),
                  children: [
                    { id: 'old_backup.bak', name: 'old_backup.bak', type: FileType.FILE, ...createStats(10240000), extension: 'bak' },
                    { id: 'error.log', name: 'error.log', type: FileType.FILE, ...createStats(2048), extension: 'log' }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

// Utilities for File System Traversal

export const findNodeByPath = (root: FileNode, path: string[]): FileNode | null => {
  let current = root;
  for (const segment of path) {
    if (segment === 'root') continue; // Skip root identifier if present in path logic
    if (!current.children) return null;
    const found = current.children.find(c => c.name === segment);
    if (!found) return null;
    current = found;
  }
  return current;
};

export const getFilesRecursive = (node: FileNode): FileNode[] => {
  let results: FileNode[] = [];
  if (node.type === FileType.FILE) {
    results.push(node);
  } else if (node.children) {
    for (const child of node.children) {
      results = [...results, ...getFilesRecursive(child)];
    }
  }
  return results;
}

export const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};