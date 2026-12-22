import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchKancilSpeech } from '../utils/authApi';

export function useKancilSpeech(onError?: (message: string) => void) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingId(null);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const speak = useCallback(
    async (id: string, text: string) => {
      if (playingId === id) {
        stop();
        return;
      }

      stop();
      setLoadingId(id);
      try {
        const res = await fetchKancilSpeech(text);
        const audio = new Audio(`data:${res.mimeType};base64,${res.audioBase64}`);
        audioRef.current = audio;

        audio.onended = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
          }
          setPlayingId((curr) => (curr === id ? null : curr));
        };

        audio.onerror = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
          }
          setPlayingId((curr) => (curr === id ? null : curr));
          onError?.('Audio playback failed on this browser.');
        };

        setPlayingId(id);
        await audio.play();
      } catch (err) {
        setPlayingId(null);
        onError?.(
          err instanceof Error
            ? err.message
            : 'Unable to play Kancil’s voice right now.'
        );
      } finally {
        setLoadingId((curr) => (curr === id ? null : curr));
      }
    },
    [onError, playingId, stop]
  );

  return {
    loadingId,
    playingId,
    speak,
    stop,
  };
}
