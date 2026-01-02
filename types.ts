export enum FileType {
  FOLDER = 'FOLDER',
  FILE = 'FILE',
}

export interface FileNode {
  id: string;
  name: string;
  type: FileType;
  size: number; // in bytes
  updatedAt: number; // timestamp
  children?: FileNode[]; // Only for folders
  extension?: string; // Only for files
}

export interface FileSystemState {
  root: FileNode;
  clipboard: {
    action: 'copy' | 'cut' | null;
    nodes: FileNode[];
  };
}

export interface PaneState {
  path: string[]; // ['storage', 'emulated', '0', 'DCIM']
  history: string[][];
  selectedIds: Set<string>;
}

export type SortField = 'name' | 'size' | 'date';
export type SortOrder = 'asc' | 'desc';