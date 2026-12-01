import { useState, useEffect, useRef, useCallback, RefObject } from 'react';

interface UseAutoPlayMusicOptions {
  audioRef: RefObject<HTMLAudioElement | null>;
  musicUrl: string;
  enabled?: boolean;
  volume?: number;
  iframeRef?: RefObject<HTMLIFrameElement | null>;
}

/**
 * Automatically plays background music when a site opens (if enabled),
 * falls back to first-interaction unlock when browser autoplay policies block
 * unmuted playback, and respects manual mute/pause via the toggle button.
 */
export function useAutoPlayMusic({
  audioRef,
  musicUrl,
  enabled = true,
  volume = 0.7,
  iframeRef,
}: UseAutoPlayMusicOptions) {
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const userManuallyPausedRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !musicUrl || !enabled) {
      if (audio) {
        audio.pause();
      }
      setIsPlayingMusic(false);
      return;
    }

    audio.volume = Math.max(0, Math.min(1, volume));
    let cancelled = false;
    let cleanupInteraction: (() => void) | null = null;

    const attachInteractionUnlock = () => {
      if (cleanupInteraction || userManuallyPausedRef.current || cancelled) return;

      const events = ['pointerdown', 'touchstart', 'keydown', 'scroll'] as const;
      const onInteract = () => {
        if (cancelled || userManuallyPausedRef.current) {
          detach();
          return;
        }
        const currentAudio = audioRef.current;
        if (!currentAudio) return;
        currentAudio
          .play()
          .then(() => {
            if (!cancelled) setIsPlayingMusic(true);
            detach();
          })
          .catch(() => {
            // Keep listeners if gesture still wasn't sufficient (e.g. scroll)
          });
      };

      const targets: EventTarget[] = [window];
      const iframeWin = iframeRef?.current?.contentWindow;
      const iframeDoc = iframeRef?.current?.contentDocument;
      if (iframeWin) targets.push(iframeWin);
      if (iframeDoc) targets.push(iframeDoc);

      const detach = () => {
        targets.forEach((target) => {
          events.forEach((evt) => target.removeEventListener(evt, onInteract, true));
        });
        cleanupInteraction = null;
      };

      targets.forEach((target) => {
        events.forEach((evt) => target.addEventListener(evt, onInteract, { capture: true, passive: true }));
      });

      cleanupInteraction = detach;
    };

    const tryAutoPlay = () => {
      if (cancelled || userManuallyPausedRef.current) return;
      const currentAudio = audioRef.current;
      if (!currentAudio) return;
      currentAudio
        .play()
        .then(() => {
          if (!cancelled) setIsPlayingMusic(true);
        })
        .catch(() => {
          attachInteractionUnlock();
        });
    };

    tryAutoPlay();

    const iframeEl = iframeRef?.current;
    const handleIframeLoad = () => {
      if (!userManuallyPausedRef.current && audioRef.current?.paused) {
        if (cleanupInteraction) {
          cleanupInteraction();
        }
        tryAutoPlay();
      }
    };
    if (iframeEl) {
      iframeEl.addEventListener('load', handleIframeLoad);
    }

    return () => {
      cancelled = true;
      if (cleanupInteraction) cleanupInteraction();
      if (iframeEl) iframeEl.removeEventListener('load', handleIframeLoad);
    };
  }, [audioRef, musicUrl, enabled, volume, iframeRef]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !musicUrl) return;

    if (isPlayingMusic || !audio.paused) {
      userManuallyPausedRef.current = true;
      audio.pause();
      setIsPlayingMusic(false);
    } else {
      userManuallyPausedRef.current = false;
      audio
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch((err) => console.debug('Audio play note:', err));
    }
  }, [audioRef, musicUrl, isPlayingMusic]);

  return { isPlayingMusic, setIsPlayingMusic, toggleMusic };
}
