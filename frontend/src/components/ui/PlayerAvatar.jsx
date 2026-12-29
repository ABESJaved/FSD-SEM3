import { useState } from 'react';
import { resolveAssetUrl } from '../../api/client';
import { getInitials } from '../../utils/formatters';

export function PlayerAvatar({ player, size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);

  const dims = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  }[size] || 'h-11 w-11 text-sm';

  const photoUrl = resolveAssetUrl(player?.photo);

  if (photoUrl && !imgError) {
    return (
      <img
        src={photoUrl}
        alt={player?.name || 'Player'}
        onError={() => setImgError(true)}
        className={`${dims} shrink-0 rounded-full border border-[#2b3b4a] bg-[#0e161d] object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims} flex shrink-0 items-center justify-center rounded-full border border-[#2f4252] bg-gradient-to-br from-[#1d2d3b] to-[#111921] font-bold text-emerald-300 ${className}`}
    >
      {getInitials(player?.name)}
    </div>
  );
}
