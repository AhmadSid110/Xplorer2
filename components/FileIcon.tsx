import React from 'react';
import { Folder, File, FileText, FileImage, FileMusic, FileVideo, Archive, FileCode, FileQuestion } from 'lucide-react';
import { FileType } from '../types';

interface Props {
  type: FileType;
  name: string;
  className?: string;
}

export const FileIcon: React.FC<Props> = ({ type, name, className = "" }) => {
  if (type === FileType.FOLDER) {
    return <Folder className={`text-yellow-500 fill-yellow-500/20 ${className}`} />;
  }

  const ext = name.split('.').pop()?.toLowerCase();

  switch (ext) {
    case 'jpg':
    case 'png':
    case 'jpeg':
    case 'gif':
      return <FileImage className={`text-purple-500 ${className}`} />;
    case 'mp3':
    case 'wav':
    case 'flac':
      return <FileMusic className={`text-pink-500 ${className}`} />;
    case 'mp4':
    case 'mkv':
    case 'mov':
      return <FileVideo className={`text-red-500 ${className}`} />;
    case 'pdf':
      return <FileText className={`text-red-600 ${className}`} />;
    case 'zip':
    case 'rar':
    case '7z':
    case 'tar':
      return <Archive className={`text-orange-500 ${className}`} />;
    case 'txt':
    case 'log':
    case 'md':
      return <FileText className={`text-gray-500 ${className}`} />;
    case 'xml':
    case 'json':
    case 'js':
    case 'ts':
      return <FileCode className={`text-blue-500 ${className}`} />;
    case 'apk':
       return <div className={`flex items-center justify-center font-bold text-[10px] w-6 h-6 bg-green-500 rounded text-white ${className}`}>APK</div>;
    default:
      return <FileQuestion className={`text-gray-400 ${className}`} />;
  }
};