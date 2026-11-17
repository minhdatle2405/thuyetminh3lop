import React from 'react';

export default function ControlPanel({ settings, onChangeSetting, t }) {
  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <h3 style={{ margin: '0 0 16px 0', color: '#1e293b', fontSize: '18px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
        {t.configTitle}
      </h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', color: '#475569', fontSize: '14px' }}>
            {t.targetLangLabel}
          </label>
          <select 
            value={settings.targetLanguage} 
            onChange={(e) => onChangeSetting('targetLanguage', e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
          >
            <option value="vi">{t.langVi} (vi)</option>
            <option value="en">{t.langEn} (en)</option>
            <option value="ja">{t.langJa} (ja)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', color: '#475569', fontSize: '14px' }}>
            {t.voiceLabel}
          </label>
          <select 
            value={settings.voice} 
            onChange={(e) => onChangeSetting('voice', e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
          >
            <option value="Nam">{t.maleVoice}</option>
            <option value="Marin">{t.femaleVoice}</option>
          </select>
        </div>
      </div>
    </div>
  );
}
