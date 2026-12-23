import React from 'react';
import type { PublicUser } from '../lib/types';

interface AvatarProps {
  user?: Partial<PublicUser> | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_MAP = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-2xl',
};

export const Avatar: React.FC<AvatarProps> = ({ user, size = 'md' }) => {
  const initials = user?.initials || (user?.name ? user.name.slice(0, 2).toUpperCase() : 'UB');
  const bg = user?.avatarColor || '#4F46E5';

  return (
    <div
      className={`${SIZE_MAP[size]} rounded-full flex items-center justify-center font-display font-bold text-white shrink-0 ring-2 ring-white shadow-sm`}
      style={{ backgroundColor: bg }}
      title={user?.name}
    >
      {initials}
    </div>
  );
};
