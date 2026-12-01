import React from 'react';

interface ShareDetailsToggleProps {
  includeShareText: boolean;
  onToggle: () => void;
  autoShareText: string;
  compact?: boolean;
}

/**
 * Reusable ON/OFF switch for choosing between sharing only the site link
 * or sharing the link with auto-generated site details from the editor.
 */
export const ShareDetailsToggle: React.FC<ShareDetailsToggleProps> = ({
  includeShareText,
  onToggle,
  autoShareText,
  compact = false,
}) => {
  return (
    <div
      className={`rounded-xl border border-zinc-200 bg-white ${
        compact ? 'px-2.5 py-2 space-y-1.5' : 'px-3 py-2.5 space-y-2'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-zinc-800 leading-tight">
            Share with site details
          </p>
          <p className="text-[10px] text-zinc-500 leading-tight">
            {includeShareText
              ? 'ON · Auto-generated from your edited details'
              : 'OFF · Only site link will be shared'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={includeShareText}
          onClick={onToggle}
          className={`relative inline-flex h-5 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
            includeShareText ? 'bg-emerald-600' : 'bg-zinc-300'
          }`}
          title={
            includeShareText
              ? 'Turn OFF to share link only'
              : 'Turn ON to include auto-generated site details'
          }
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
              includeShareText ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
      {includeShareText && autoShareText && (
        <p className="text-[10px] text-zinc-600 bg-zinc-50 border border-zinc-200/70 rounded px-2 py-1 whitespace-pre-line leading-snug">
          {autoShareText}
        </p>
      )}
    </div>
  );
};
