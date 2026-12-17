import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import type { Artisan, Village } from '@apex/shared';
import { getVillageNarrationUrl } from '@/services/apiClient';

export type AudioGuideStatus = 'idle' | 'loading' | 'speaking' | 'paused';

export function useVillageAudioGuide(
  village: Village | undefined,
  _artisans: Artisan[] = []
) {
  const [status, setStatus] = useState<AudioGuideStatus>('idle');
  const [autoPlay, setAutoPlay] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const webAudioRef = useRef<HTMLAudioElement | null>(null);
  const nativePlayerRef = useRef<AudioPlayer | null>(null);
  const autoPlayedIdRef = useRef<string | null>(null);

  const narrationUrl = useMemo(
    () => (village?.slug ? getVillageNarrationUrl(village.slug) : ''),
    [village?.slug]
  );

  const cleanupPlayers = useCallback(() => {
    if (webAudioRef.current) {
      try {
        webAudioRef.current.pause();
        webAudioRef.current.currentTime = 0;
        webAudioRef.current.src = '';
      } catch {
        // Ignore web audio cleanup errors
      }
      webAudioRef.current = null;
    }
    if (nativePlayerRef.current) {
      try {
        nativePlayerRef.current.pause();
        void nativePlayerRef.current.seekTo(0);
        nativePlayerRef.current.remove();
      } catch {
        // Ignore native player cleanup errors
      }
      nativePlayerRef.current = null;
    }
  }, []);

  const stop = useCallback(async () => {
    cleanupPlayers();
    setStatus('idle');
    setErrorMessage(null);
  }, [cleanupPlayers]);

  const play = useCallback(async () => {
    if (!narrationUrl) return;
    setErrorMessage(null);

    if (Platform.OS === 'web') {
      cleanupPlayers();
      setStatus('loading');
      try {
        const audio = new Audio(narrationUrl);
        webAudioRef.current = audio;

        audio.addEventListener('playing', () => setStatus('speaking'));
        audio.addEventListener('waiting', () => setStatus('loading'));
        audio.addEventListener('pause', () => {
          if (!audio.ended && webAudioRef.current === audio) {
            setStatus('paused');
          }
        });
        audio.addEventListener('ended', () => {
          if (webAudioRef.current === audio) {
            audio.currentTime = 0;
            setStatus('idle');
          }
        });
        audio.addEventListener('error', () => {
          if (webAudioRef.current === audio) {
            setErrorMessage('Không thể tải âm thanh thuyết minh từ Backend.');
            setStatus('idle');
          }
        });

        await audio.play();
      } catch (err) {
        const detail = err instanceof Error ? err.message : '';
        setErrorMessage(
          detail
            ? `Không thể phát âm thanh (${detail}). Hãy đảm bảo Apex-Backend (cổng 4000) đã khởi động lại.`
            : 'Trình duyệt chặn phát âm thanh hoặc Backend chưa sẵn sàng.'
        );
        setStatus('idle');
      }
      return;
    }

    // Native (iOS / Android) qua expo-audio
    cleanupPlayers();
    setStatus('loading');
    try {
      const player = createAudioPlayer(narrationUrl);
      nativePlayerRef.current = player;

      player.addListener('playbackStatusUpdate', (st) => {
        if (nativePlayerRef.current !== player) return;
        if (st.didJustFinish) {
          void player.seekTo(0);
          setStatus('idle');
        } else if (st.playing) {
          setStatus('speaking');
        } else if (st.isBuffering) {
          setStatus('loading');
        }
      });

      player.play();
      setStatus('speaking');
    } catch {
      setErrorMessage('Không thể phát âm thanh thuyết minh.');
      setStatus('idle');
    }
  }, [narrationUrl, cleanupPlayers]);

  const pause = useCallback(async () => {
    if (Platform.OS === 'web' && webAudioRef.current) {
      webAudioRef.current.pause();
      setStatus('paused');
      return;
    }
    if (nativePlayerRef.current) {
      nativePlayerRef.current.pause();
      setStatus('paused');
    }
  }, []);

  const resume = useCallback(async () => {
    if (Platform.OS === 'web' && webAudioRef.current) {
      try {
        await webAudioRef.current.play();
        setStatus('speaking');
      } catch {
        await play();
      }
      return;
    }
    if (nativePlayerRef.current) {
      nativePlayerRef.current.play();
      setStatus('speaking');
      return;
    }
    await play();
  }, [play]);

  const togglePlayPause = useCallback(async () => {
    if (status === 'idle') {
      await play();
    } else if (status === 'speaking') {
      await pause();
    } else if (status === 'paused') {
      await resume();
    }
  }, [status, play, pause, resume]);

  useEffect(() => {
    if (!autoPlay || !village?.id || !narrationUrl) return;
    if (autoPlayedIdRef.current === village.id) return;
    autoPlayedIdRef.current = village.id;
    void play();
  }, [autoPlay, village?.id, narrationUrl, play]);

  // Dừng hẳn âm thanh khi chuyển làng nghề hoặc unmount
  useEffect(() => {
    return () => {
      cleanupPlayers();
      setStatus('idle');
    };
  }, [village?.id, cleanupPlayers]);

  // Dừng hẳn âm thanh khi rời khỏi màn hình
  useFocusEffect(
    useCallback(() => {
      return () => {
        cleanupPlayers();
        setStatus('idle');
      };
    }, [cleanupPlayers])
  );

  return {
    status,
    errorMessage,
    narrationUrl,
    autoPlay,
    setAutoPlay,
    play,
    pause,
    resume,
    stop,
    togglePlayPause,
  };
}
