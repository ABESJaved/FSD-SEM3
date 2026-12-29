import { useState } from 'react';
import { resolveAssetUrl } from '../../api/client';

/**
 * Displays team logo image or a crisp generated shield monogram crest.
 */
export function TeamLogo({ team, size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);

  const dims = {
    xs: 'h-6 w-6 text-[9px]',
    sm: 'h-8 w-8 text-[10px]',
    md: 'h-10 w-10 text-xs',
    lg: 'h-14 w-14 text-sm',
    xl: 'h-20 w-20 text-lg',
  }[size] || 'h-10 w-10 text-xs';

  const logoUrl = resolveAssetUrl(team?.logo);
  const color = team?.primaryColor || '#16A34A';
  const short =
    team?.shortName ||
    (team?.name || 'FC')
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={team?.name || 'Team logo'}
        onError={() => setImgError(true)}
        className={`${dims} shrink-0 rounded-xl border border-white/10 bg-[#0d151c] object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims} relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl font-extrabold tracking-tight text-white shadow-inner ${className}`}
      style={{
        background: `linear-gradient(135deg, ${color} 0%, #0e161d 140%)`,
        border: `1px solid ${color}80`,
      }}
      title={team?.name || 'Team'}
    >
      <span className="drop-shadow-sm">{short.slice(0, 3)}</span>
    </div>
  );
}
