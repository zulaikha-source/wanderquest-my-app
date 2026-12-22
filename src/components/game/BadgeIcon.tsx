import React from 'react';
import { Award, Compass, Eye, Flame, Sparkles, Stamp, Trophy } from 'lucide-react';

export function getBadgeIconNode(iconKey: string, className = 'w-6 h-6'): React.ReactNode {
  switch (iconKey) {
    case 'compass':
      return <Compass className={`${className} text-[#0f7c8c]`} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={`${className} text-[#e2552d]`} aria-hidden="true" />;
    case 'flame':
      return <Flame className={`${className} text-[#e2552d]`} aria-hidden="true" />;
    case 'award':
      return <Award className={`${className} text-[#e8a317]`} aria-hidden="true" />;
    case 'stamp':
      return <Stamp className={`${className} text-[#2f8f4e]`} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={`${className} text-[#e8a317]`} aria-hidden="true" />;
    case 'eye':
      return <Eye className={`${className} text-[#0f7c8c]`} aria-hidden="true" />;
    default:
      return <Award className={`${className} text-[#0f7c8c]`} aria-hidden="true" />;
  }
}

export function getBadgeAccentColor(iconKey: string): string {
  switch (iconKey) {
    case 'compass':
      return '#8fd3f4';
    case 'sparkles':
      return '#fbd288';
    case 'flame':
      return '#f6b199';
    case 'award':
      return '#f7d16f';
    case 'stamp':
      return '#98dfb0';
    case 'trophy':
      return '#e8a317';
    case 'eye':
      return '#8fd3f4';
    default:
      return '#e8a317';
  }
}
