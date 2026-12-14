import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';

export default function SettingsScreen({ settings, onSave, onBack }) {
  const toggle = (key) => onSave({ ...settings, [key]: !settings[key] });

  return (
    <div className="instructions-screen settings-screen">
      <div className="instructions-content">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back
        </button>

        <h2 className="instr-title">⚙ Settings</h2>

        <section className="instr-section">
          <div className="settings-row">
            <div>
              <div className="settings-label">Sound Effects</div>
              <div className="settings-desc">Hit sounds, coins, explosions</div>
            </div>
            <button
              className={`toggle-btn ${settings.soundEnabled ? 'on' : ''}`}
              onClick={() => toggle('soundEnabled')}
            >
              {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              {settings.soundEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        <section className="instr-section">
          <h3>About</h3>
          <p>
            <strong>Aqua Guardians</strong> — Defend the Heart of the Ocean.<br/>
            A B.Tech college project Tower Defense game built with React, Vite, and HTML5 Canvas.
          </p>
          <p style={{ marginTop: '8px', opacity: 0.6 }}>Version 1.0</p>
        </section>
      </div>
    </div>
  );
}
