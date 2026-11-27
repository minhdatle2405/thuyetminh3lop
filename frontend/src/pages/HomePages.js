import React, { useState, useEffect, useRef } from 'react';
import * as narrationApi from '../services/api';
import { playAISpeech, stopCurrentAI, setAIVolume } from '../services/aiSpeaker';
import ControlPanel from '../components/ControlPanel';
import AudioPlayer from '../components/AudioPlayer';
import Subtitles from '../components/Subtitles';
import { translations } from '../translations';

function extractYoutubeVideoId(url) {
  if (!url) return null;
  const trimmed = String(url).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const regExp = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = trimmed.match(regExp);
  return match ? match[1] : null;
}

export default function HomePages() {
  const [uiLang, setUiLang] = useState('vi');
  const t = translations[uiLang] || translations.vi;

  const [isRunning, setIsRunning] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: 'info' });
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/watch?v=C2Uconj2F1g');
  const [currentVideoId, setCurrentVideoId] = useState('C2Uconj2F1g');
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);

  // Danh sách phân đoạn phụ đề đã dịch
  const [segments, setSegments] = useState([]);
  const [currentSegment, setCurrentSegment] = useState(null);
  const [pastSegments, setPastSegments] = useState([]);

  // Cấu hình âm lượng & thuyết minh
  const [settings, setSettings] = useState({
    targetLanguage: 'vi',
    voice: 'Marin', // Mặc định Giọng nữ
    showSubtitles: true,
    originalVolume: 40,
    narrationVolume: 90,
  });

  const timerRef = useRef(null);
  const currentTimeRef = useRef(0);
  const lastSpokenIdRef = useRef(null);
  const lastPastCountRef = useRef(-1);
  const segmentsRef = useRef([]);
  const currentSegmentRef = useRef(null);
  const isRunningRef = useRef(false);
  const isVideoPlayingRef = useRef(false);
  const settingsRef = useRef(settings);
  const playerRef = useRef(null);
  const isPlayerReadyRef = useRef(false);
  const playerErrorRef = useRef(false);
  const pendingVideoRef = useRef({ videoId: null, autoPlay: false });
  const initialVideoIdRef = useRef(currentVideoId);
  const loadedVideoIdRef = useRef(null);
  const onPlayerStateChangeRef = useRef(null);

  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

  useEffect(() => {
    currentSegmentRef.current = currentSegment;
  }, [currentSegment]);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => {
    isVideoPlayingRef.current = isVideoPlaying;
  }, [isVideoPlaying]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Điều khiển âm lượng video gốc trực tiếp qua YouTube Iframe API Player
  useEffect(() => {
    if (playerRef.current && isPlayerReadyRef.current && typeof playerRef.current.setVolume === 'function') {
      try {
        const vol = Number(settings.originalVolume);
        playerRef.current.setVolume(vol);
        if (vol === 0) {
          playerRef.current.mute();
        } else if (typeof playerRef.current.isMuted === 'function' && playerRef.current.isMuted()) {
          playerRef.current.unMute();
        }
      } catch (err) {
        console.warn('Lỗi điều chỉnh âm lượng YouTube:', err);
      }
    }
  }, [settings.originalVolume]);

  // Nạp hoặc chuyển video vào player mà không destroy iframe
  const loadVideoIntoPlayer = (videoId, autoPlay = false) => {
    if (!videoId) return;
    playerErrorRef.current = false;

    if (playerRef.current && isPlayerReadyRef.current) {
      try {
        if (autoPlay && typeof playerRef.current.loadVideoById === 'function') {
          playerRef.current.loadVideoById(videoId);
        } else if (typeof playerRef.current.cueVideoById === 'function') {
          playerRef.current.cueVideoById(videoId);
        }
        pendingVideoRef.current = { videoId: null, autoPlay: false };
        return;
      } catch (err) {
        console.warn('Lỗi nạp video vào YouTube Player:', err);
      }
    }

    pendingVideoRef.current = { videoId, autoPlay };
  };

  // Khởi tạo YouTube Iframe API một lần duy nhất khi mount
  useEffect(() => {
    let isMounted = true;
    let pollTimer = null;

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      if (firstScriptTag && firstScriptTag.parentNode) {
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      } else {
        document.head.appendChild(tag);
      }
    }

    const initPlayer = () => {
      if (!isMounted || playerRef.current) return;
      if (!window.YT || !window.YT.Player) return;
      const container = document.getElementById('youtube-player-iframe');
      if (!container) return;

      isPlayerReadyRef.current = false;
      playerErrorRef.current = false;

      playerRef.current = new window.YT.Player('youtube-player-iframe', {
        videoId: pendingVideoRef.current.videoId || initialVideoIdRef.current,
        playerVars: {
          enablejsapi: 1,
          origin: window.location.origin,
          rel: 0,
        },
        events: {
          onReady: (e) => {
            if (!isMounted) return;
            isPlayerReadyRef.current = true;
            if (e.target && typeof e.target.setVolume === 'function') {
              const vol = Number(settingsRef.current.originalVolume);
              e.target.setVolume(vol);
              if (vol === 0) e.target.mute();
            }

            const pending = pendingVideoRef.current;
            if (pending.videoId) {
              if (pending.autoPlay && typeof e.target.loadVideoById === 'function') {
                e.target.loadVideoById(pending.videoId);
              } else if (typeof e.target.cueVideoById === 'function') {
                e.target.cueVideoById(pending.videoId);
              }
              pendingVideoRef.current = { videoId: null, autoPlay: false };
            } else if (pending.autoPlay && typeof e.target.playVideo === 'function') {
              e.target.playVideo();
              pendingVideoRef.current = { videoId: null, autoPlay: false };
            }
          },
          onStateChange: (event) => {
            if (onPlayerStateChangeRef.current) {
              onPlayerStateChangeRef.current(event);
            }
          },
          onError: (event) => {
            console.warn('YouTube Player Error:', event.data);
            playerErrorRef.current = true;
            if (event.data === 101 || event.data === 150) {
              setStatusMsg({
                text: '⚠️ Video YouTube này chặn phát nhúng trên website ngoài. Hệ thống sẽ chạy phụ đề & thuyết minh theo bộ đếm thời gian dự phòng.',
                type: 'info',
              });
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        initPlayer();
      };
      // Dự phòng nếu script YouTube đã load xong ngay trước khi gán callback
      pollTimer = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(pollTimer);
          initPlayer();
        }
      }, 200);
    }

    return () => {
      isMounted = false;
      if (pollTimer) clearInterval(pollTimer);
      if (timerRef.current) clearInterval(timerRef.current);
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch (e) {}
      }
      playerRef.current = null;
      isPlayerReadyRef.current = false;
    };
  }, []);

  // Bắt sự kiện khi người dùng Play/Pause trực tiếp trên video YouTube
  const onPlayerStateChange = (event) => {
    if (event.data === 1) { // PLAYING
      console.log('Video đang PHÁT');
      playerErrorRef.current = false;
      setIsVideoPlaying(true);
      isVideoPlayingRef.current = true;
      startSyncWithPlayer();
    } else if (event.data === 2 || event.data === 0) { // PAUSED / ENDED
      console.log('Video TẠM DỪNG / KẾT THÚC');
      setIsVideoPlaying(false);
      isVideoPlayingRef.current = false;
      pauseSyncLoop();
    }
  };
  onPlayerStateChangeRef.current = onPlayerStateChange;

  // Nạp video YouTube & Dịch phụ đề
  const handleLoadAndTranslate = async () => {
    if (!videoUrl.trim()) return;

    try {
      setIsLoadingVideo(true);
      stopCurrentAI();
      setStatusMsg({ text: t.loadingYoutube, type: 'info' });

      const res = await narrationApi.loadAndTranslateYoutube({
        videoUrl: videoUrl.trim(),
        targetLanguage: settings.targetLanguage,
        voice: settings.voice,
      });

      if (res.data?.data) {
        const data = res.data.data;
        const nextSegments = data.segments || [];
        loadedVideoIdRef.current = data.videoId;
        segmentsRef.current = nextSegments;
        lastSpokenIdRef.current = null;
        lastPastCountRef.current = 0;
        currentTimeRef.current = 0;

        setCurrentVideoId(data.videoId);
        setSegments(nextSegments);
        setCurrentSegment(null);
        setPastSegments([]);
        setStatusMsg({
          text: `✅ ${res.data.message} (${nextSegments.length} phân đoạn đã được nạp sẵn sàng).`,
          type: 'success'
        });

        loadVideoIntoPlayer(data.videoId, isRunningRef.current);
      }
    } catch (err) {
      console.error(err);
      setStatusMsg({
        text: `❌ ${err.response?.data?.message || err.message}`,
        type: 'error'
      });
    } finally {
      setIsLoadingVideo(false);
    }
  };

  // PHÁT GIỌNG ĐỌC AI CHO CÂU PHỤ ĐỀ (Tách biệt rõ rệt Giọng Nữ và Giọng Nam)
  const triggerAISpeech = (active, overrideVoice) => {
    const textToSpeak = active.translatedText || active.originalText;
    if (!textToSpeak) return;

    const currentVoice = overrideVoice || settingsRef.current.voice;
    const currentLang = settingsRef.current.targetLanguage;
    const rawVol = settingsRef.current.narrationVolume;
    const currentVol = (typeof rawVol === 'number' ? rawVol : 90) / 100;

    playAISpeech(textToSpeak, {
      lang: currentLang,
      voice: currentVoice,
      volume: currentVol,
    });
  };

  // Vòng lặp đồng bộ phụ đề và AI đọc theo thời gian thực của Video YouTube
  const startSyncWithPlayer = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      let currTime = currentTimeRef.current;
      const player = playerRef.current;

      if (player && isPlayerReadyRef.current && !playerErrorRef.current && typeof player.getCurrentTime === 'function') {
        const state = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
        const ytTime = Number(player.getCurrentTime()) || 0;
        currTime = ytTime;
        currentTimeRef.current = ytTime;
        if (state === 1 && !isVideoPlayingRef.current) {
          isVideoPlayingRef.current = true;
          setIsVideoPlaying(true);
        }
      } else if (isRunningRef.current && (playerErrorRef.current || !isPlayerReadyRef.current)) {
        currentTimeRef.current += 0.2;
        currTime = currentTimeRef.current;
      }

      const currentList = segmentsRef.current;
      if (!currentList || currentList.length === 0) return;

      // Tìm phân đoạn khớp thời gian hiện tại (ưu tiên câu mới nhất nếu có chồng lấn)
      let active = null;
      for (let i = currentList.length - 1; i >= 0; i--) {
        const seg = currentList[i];
        if (currTime >= seg.start && currTime <= seg.end) {
          active = seg;
          break;
        }
      }

      if (active) {
        if (
          !currentSegmentRef.current ||
          currentSegmentRef.current.id !== active.id ||
          currentSegmentRef.current.translatedText !== active.translatedText
        ) {
          currentSegmentRef.current = active;
          setCurrentSegment(active);
        }

        // KHI BẮT GẶP PHÂN ĐOẠN MỚI: AI TỰ ĐỘNG ĐỌC
        if (lastSpokenIdRef.current !== active.id) {
          lastSpokenIdRef.current = active.id;

          if (isRunningRef.current) {
            triggerAISpeech(active);
          }
        }
      } else if (currTime < currentList[0].start && currentSegmentRef.current) {
        currentSegmentRef.current = null;
        lastSpokenIdRef.current = null;
        setCurrentSegment(null);
      }

      // Cập nhật danh sách các phụ đề đã chạy qua (hoặc đang chạy)
      const passed = currentList.filter((seg) => currTime >= seg.start);
      if (passed.length !== lastPastCountRef.current) {
        lastPastCountRef.current = passed.length;
        setPastSegments(passed);
      }
    }, 200);
  };

  const pauseSyncLoop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    stopCurrentAI();
  };

  // Bắt đầu / Dừng chế độ thuyết minh
  const handleToggleRunning = async () => {
    try {
      if (!isRunning) {
        const requestedVideoId = extractYoutubeVideoId(videoUrl);
        const needsReload =
          !segmentsRef.current ||
          segmentsRef.current.length === 0 ||
          (requestedVideoId && requestedVideoId !== loadedVideoIdRef.current);

        let targetVideoId = loadedVideoIdRef.current || currentVideoId;

        if (needsReload) {
          setIsLoadingVideo(true);
          const res = await narrationApi.loadAndTranslateYoutube({
            videoUrl: videoUrl.trim(),
            targetLanguage: settings.targetLanguage,
            voice: settings.voice,
          });
          const data = res.data?.data;
          const segs = data?.segments || [];
          targetVideoId = data?.videoId || requestedVideoId || targetVideoId;

          loadedVideoIdRef.current = targetVideoId;
          segmentsRef.current = segs;
          lastSpokenIdRef.current = null;
          lastPastCountRef.current = 0;
          currentTimeRef.current = 0;

          setSegments(segs);
          setCurrentSegment(null);
          setPastSegments([]);
          if (targetVideoId) {
            setCurrentVideoId(targetVideoId);
          }
          setIsLoadingVideo(false);
        }

        await narrationApi.startNarration(settings);
        isRunningRef.current = true;
        setIsRunning(true);
        setStatusMsg({ text: '🎙️ ' + t.startSuccess, type: 'success' });

        if (needsReload) {
          loadVideoIntoPlayer(targetVideoId, true);
        } else if (playerRef.current && isPlayerReadyRef.current && typeof playerRef.current.playVideo === 'function') {
          playerRef.current.playVideo();
        } else {
          pendingVideoRef.current = { videoId: targetVideoId, autoPlay: true };
        }

        startSyncWithPlayer();

        if (currentSegmentRef.current) {
          triggerAISpeech(currentSegmentRef.current);
        }
      } else {
        await narrationApi.stopNarration();
        isRunningRef.current = false;
        setIsRunning(false);
        setStatusMsg({ text: t.stopSuccess, type: 'info' });
        pauseSyncLoop();
        if (playerRef.current && isPlayerReadyRef.current && typeof playerRef.current.pauseVideo === 'function') {
          playerRef.current.pauseVideo();
        }
      }
    } catch (err) {
      setIsLoadingVideo(false);
      setStatusMsg({ text: err.response?.data?.message || t.requestError, type: 'error' });
    }
  };

  // KHI THAY ĐỔI CẤU HÌNH (NGÔN NGỮ ĐÍCH HOẶC GIỌNG ĐỌC AI NAM/NỮ)
  const handleChangeSetting = async (field, value) => {
    const updatedSettings = { ...settings, [field]: value };
    setSettings(updatedSettings);
    settingsRef.current = updatedSettings;

    // 1. KHI ĐỔI GIỌNG ĐỌC AI (GIỌNG NỮ <-> GIỌNG NAM)
    if (field === 'voice') {
      console.log(`[Voice Changed]: Chuyển sang giọng: ${value}`);
      const activeSeg = currentSegmentRef.current || segmentsRef.current[0];
      if (activeSeg) {
        // Phát ngay lập tức câu phụ đề hiện tại bằng chất giọng mới
        triggerAISpeech(activeSeg, value);
      }
    }

    // 2. KHI ĐỔI NGÔN NGỮ ĐÍCH
    if (field === 'targetLanguage') {
      const newLang = value;

      const activeSeg = currentSegmentRef.current || segmentsRef.current[0];
      if (activeSeg) {
        const textToTranslate = activeSeg.originalText || activeSeg.text;
        narrationApi.quickTranslate({
          text: textToTranslate,
          targetLang: newLang,
          voice: updatedSettings.voice,
        }).then((res) => {
          if (res.data?.data) {
            const { translatedText, audioUrl } = res.data.data;
            const updatedActive = { ...activeSeg, translatedText, audioUrl };
            currentSegmentRef.current = updatedActive;
            setCurrentSegment(updatedActive);

            if (isRunningRef.current && isVideoPlayingRef.current) {
              triggerAISpeech(updatedActive);
            }
          }
        }).catch((err) => console.error('Lỗi dịch realtime:', err));
      }

      if (segmentsRef.current && segmentsRef.current.length > 0) {
        narrationApi.retranslateAllSegments({
          segments: segmentsRef.current,
          targetLang: newLang,
          voice: updatedSettings.voice,
        }).then((res) => {
          if (res.data?.data) {
            const translatedList = res.data.data;
            segmentsRef.current = translatedList;
            setSegments(translatedList);

            if (currentSegmentRef.current) {
              const matchedActive = translatedList.find((m) => m.id === currentSegmentRef.current.id);
              if (matchedActive) {
                currentSegmentRef.current = matchedActive;
                setCurrentSegment(matchedActive);
              }
            }

            setPastSegments((prev) => {
              return prev.map((p) => {
                const matched = translatedList.find((m) => m.id === p.id);
                return matched ? { ...p, translatedText: matched.translatedText, audioUrl: matched.audioUrl } : p;
              });
            });
          }
        }).catch((err) => console.error('Lỗi dịch danh sách:', err));
      }
    }

    // 3. KHI ĐIỀU CHỈNH ÂM LƯỢNG THUYẾT MINH
    if (field === 'narrationVolume') {
      const volNum = Number(value);
      setAIVolume(volNum / 100);
    }

    if (isRunning) {
      try {
        if (field === 'targetLanguage') await narrationApi.updateLanguage(value);
        if (field === 'voice') await narrationApi.updateVoice(value);
        if (field === 'originalVolume') await narrationApi.updateOriginalVolume(value);
        if (field === 'narrationVolume') await narrationApi.updateNarrationVolume(value);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleSubtitles = async (checked) => {
    setSettings((prev) => ({ ...prev, showSubtitles: checked }));
    if (isRunning) {
      try {
        await narrationApi.updateSubtitles(checked);
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto', padding: '24px 16px 40px 16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Nút đổi ngôn ngữ giao diện */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#64748b' }}>🌐 Language:</span>
        <button
          onClick={() => setUiLang('vi')}
          style={{
            padding: '6px 14px',
            borderRadius: '6px',
            border: uiLang === 'vi' ? '2px solid #2563eb' : '1px solid #cbd5e1',
            backgroundColor: uiLang === 'vi' ? '#eff6ff' : '#ffffff',
            color: uiLang === 'vi' ? '#1d4ed8' : '#475569',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: '13px'
          }}
        >
          🇻🇳 Tiếng Việt
        </button>
        <button
          onClick={() => setUiLang('en')}
          style={{
            padding: '6px 14px',
            borderRadius: '6px',
            border: uiLang === 'en' ? '2px solid #2563eb' : '1px solid #cbd5e1',
            backgroundColor: uiLang === 'en' ? '#eff6ff' : '#ffffff',
            color: uiLang === 'en' ? '#1d4ed8' : '#475569',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: '13px'
          }}
        >
          🇬🇧 English
        </button>
      </div>

      {/* Tiêu đề */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h1 style={{ color: '#0f172a', margin: '0 0 8px 0', fontSize: '26px', fontWeight: '800' }}>
          {t.appTitle}
        </h1>
      </div>

      {/* 1. KHỐI VIDEO YOUTUBE & Ô PHỤ ĐỀ REAL-TIME */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '20px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
        <h3 style={{ margin: '0 0 12px 0', color: '#1e293b', fontSize: '18px' }}>
          {t.videoSourceTitle}
        </h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
          <input 
            type="text" 
            placeholder={t.videoPlaceholder} 
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isLoadingVideo) {
                handleLoadAndTranslate();
              }
            }}
            style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
          />
          <button 
            onClick={handleLoadAndTranslate}
            disabled={isLoadingVideo}
            style={{ 
              padding: '10px 18px', 
              backgroundColor: isLoadingVideo ? '#94a3b8' : '#3b82f6', 
              color: '#fff', 
              border: 'none', 
              borderRadius: '6px', 
              fontWeight: 'bold', 
              cursor: isLoadingVideo ? 'not-allowed' : 'pointer' 
            }}
          >
            {isLoadingVideo ? '⏳ Đang dịch...' : t.loadVideoBtn}
          </button>
        </div>

        {/* Khung video YouTube */}
        <div style={{ position: 'relative', paddingBottom: '52%', height: 0, overflow: 'hidden', borderRadius: '10px', backgroundColor: '#000' }}>
          <div id="youtube-player-iframe" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
        </div>

        {/* Ô PHỤ ĐỀ THỜI GIAN THỰC NẰM NGAY DƯỚI VIDEO */}
        {settings.showSubtitles && (
          <div style={{
            marginTop: '16px',
            backgroundColor: '#0f172a',
            color: '#38bdf8',
            padding: '16px 20px',
            borderRadius: '10px',
            textAlign: 'center',
            border: '2px solid #0284c7',
            boxShadow: '0 4px 12px rgba(2,132,199,0.15)',
            minHeight: '75px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              🎬 {t.realtimeSubTitle}
            </div>
            {currentSegment ? (
              <div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', marginBottom: '2px' }}>
                  "{currentSegment.translatedText}"
                </div>
                <div style={{ fontSize: '13px', color: '#94a3b8', fontStyle: 'italic' }}>
                  ({currentSegment.originalText})
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '14px', color: '#64748b', fontStyle: 'italic' }}>
                {isVideoPlaying
                  ? (uiLang === 'en' ? '⏳ Playing video — waiting for the next subtitle segment...' : '⏳ Video đang phát — đang chờ đến câu phụ đề...')
                  : isRunning
                    ? (uiLang === 'en' ? '⏳ Narration active — press Play on the video if it has not started yet.' : '⏳ Đã bật thuyết minh — nếu video chưa tự chạy hãy bấm Play trên màn hình video.')
                    : (uiLang === 'en' ? '[ ... Click "START" to play video and synchronized subtitles ... ]' : '[ ... Bấm "Bắt đầu thuyết minh" để AI đọc phụ đề đồng bộ theo video ... ]')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Thông báo trạng thái */}
      {statusMsg.text && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontWeight: '500',
          backgroundColor: statusMsg.type === 'success' ? '#dcfce7' : statusMsg.type === 'error' ? '#fee2e2' : '#e0f2fe',
          color: statusMsg.type === 'success' ? '#15803d' : statusMsg.type === 'error' ? '#b91c1c' : '#0369a1'
        }}>
          {statusMsg.text}
        </div>
      )}

      {/* 2. CẤU HÌNH NGÔN NGỮ ĐÍCH & GIỌNG ĐỌC AI (NAM / NỮ) */}
      <ControlPanel settings={settings} onChangeSetting={handleChangeSetting} t={t} />
      
      {/* 3. NÚT BẮT ĐẦU THUYẾT MINH & THANH TRƯỢT ÂM LƯỢNG */}
      <AudioPlayer 
        isRunning={isRunning} 
        settings={settings} 
        onToggleRunning={handleToggleRunning} 
        onChangeSetting={handleChangeSetting} 
        t={t}
      />

      {/* 4. BẢNG DANH SÁCH CÁC PHỤ ĐỀ ĐÃ QUA */}
      <Subtitles 
        showSubtitles={settings.showSubtitles} 
        onToggleSubtitles={handleToggleSubtitles} 
        pastSegments={pastSegments}
        currentLanguage={settings.targetLanguage}
        currentVoice={settings.voice}
        narrationVolume={settings.narrationVolume}
        t={t}
      />
    </div>
  );
}
