import React, { useState } from 'react';
import { playAISpeech, stopCurrentAI } from '../services/aiSpeaker';

export default function Subtitles({ 
  showSubtitles, 
  onToggleSubtitles, 
  pastSegments = [], 
  currentLanguage, 
  currentVoice, 
  narrationVolume = 90,
  t 
}) {
  const [playingIdx, setPlayingIdx] = useState(null);

  const handlePlayAI = async (text, idx) => {
    try {
      setPlayingIdx(idx);
      stopCurrentAI();

      const vol = (typeof narrationVolume === 'number' ? narrationVolume : 90) / 100;
      await playAISpeech(text, {
        lang: currentLanguage || 'vi',
        voice: currentVoice || 'Marin',
        volume: vol,
      });
      setPlayingIdx(null);
    } catch (err) {
      console.error('Lỗi phát lại giọng đọc AI:', err);
      setPlayingIdx(null);
    }
  };

  const handleStopAudio = () => {
    stopCurrentAI();
    setPlayingIdx(null);
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remSecs = Math.floor(secs % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${remSecs < 10 ? '0' : ''}${remSecs}`;
  };

  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      {/* Header bật/tắt */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px', marginBottom: '16px' }}>
        <h3 style={{ margin: 0, color: '#1e293b', fontSize: '18px' }}>{t.subtitlesTitle}</h3>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', color: '#2563eb' }}>
          <input 
            type="checkbox" 
            checked={showSubtitles} 
            onChange={(e) => onToggleSubtitles(e.target.checked)} 
          />
          {t.showSubtitlesToggle}
        </label>
      </div>

      {showSubtitles ? (
        <div>
          {/* CÁC PHỤ ĐỀ ĐÃ CHẠY QUA */}
          <div>
            <h4 style={{ margin: '0 0 12px 0', color: '#334155', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {t.pastSubtitlesTitle} ({pastSegments.length})
            </h4>

            {pastSegments.length > 0 ? (
              <div style={{ maxHeight: '280px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8fafc', zIndex: 1 }}>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '8px 12px' }}>{t.timeCol}</th>
                      <th style={{ padding: '8px 12px' }}>{t.origTextCol}</th>
                      <th style={{ padding: '8px 12px' }}>{t.transTextCol}</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center' }}>{t.actionCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pastSegments.map((row, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fcfcfd' }}>
                        <td style={{ padding: '8px 12px', color: '#64748b', fontWeight: 'bold' }}>
                          {formatTime(row.start)} - {formatTime(row.end)}
                        </td>
                        <td style={{ padding: '8px 12px', color: '#475569' }}>{row.originalText}</td>
                        <td style={{ padding: '8px 12px', color: '#059669', fontWeight: '600' }}>{row.translatedText}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                          {playingIdx === idx ? (
                            <button
                              onClick={handleStopAudio}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: '#ef4444',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                fontSize: '11px'
                              }}
                            >
                              {t.btnStopAI}
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePlayAI(row.translatedText, idx)}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: '#10b981',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                fontSize: '11px'
                              }}
                            >
                              {t.btnPlayAI}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ color: '#94a3b8', textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '6px', fontSize: '13px' }}>
                {t.noPastSubtitles}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ color: '#94a3b8', textAlign: 'center', padding: '20px 0', fontStyle: 'italic' }}>
          {t.subtitlesOffNotice}
        </div>
      )}
    </div>
  );
}
