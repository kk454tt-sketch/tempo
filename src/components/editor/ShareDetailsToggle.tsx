import React from 'react';

interface ShareDetailsToggleProps {
  includeShareText: boolean;
  onToggle: () => void;
  autoShareText: string;
  compact?: boolean;
  variant?: 'switch' | 'checkbox';
}

/**
 * Reusable ON/OFF switch (or compact checkbox) for choosing between sharing only the site link
 * or sharing the link with auto-generated site details from the editor.
 */
export const ShareDetailsToggle: React.FC<ShareDetailsToggleProps> = ({
  includeShareText,
  onToggle,
  autoShareText,
  compact = false,
  variant = 'switch',
}) => {
  if (variant === 'checkbox') {
    return (
      <label className="flex items-start gap-2.5 cursor-pointer select-none group min-w-0">
        <input
          type="checkbox"
          checked={includeShareText}
          onChange={onToggle}
          className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0 accent-indigo-600"
        />
        <div className="min-w-0">
          <p className="text-[13px] lg:text-xs font-semibold text-zinc-900 leading-tight group-hover:text-black">
            Include site details
          </p>
          <p className="text-[11px] text-zinc-500 leading-snug mt-0.5">
            {includeShareText
              ? 'On: auto-generated details + link shared'
              : 'Off: only the link is shared'}
          </p>
        </div>
      </label>
    );
  }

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
