import React from 'react';
import { RiAlertLine, RiSettingsLine, RiArrowRightLine, RiFileCopyLine } from 'react-icons/ri';
import { toast } from 'react-toastify';

const FirebaseSetupWarning = () => {
  const envTemplate = `# Firebase Config
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Seeder Admin Config
VITE_ADMIN_EMAIL=admin@assignhub.com
VITE_ADMIN_PASSWORD=Admin@123456`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(envTemplate);
    toast.success('Environment template copied to clipboard!');
  };

  return (
    <div className="auth-page" style={{ padding: '2rem' }}>
      <div className="auth-card" style={{ maxWidth: '640px', width: '100%', border: '1px solid rgba(139, 92, 246, 0.2)', boxShadow: '0 20px 40px rgba(139, 92, 246, 0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(139, 92, 246, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
            fontSize: '2rem',
          }}>
            <RiSettingsLine className="spin-slow" />
          </div>
        </div>

        <h1 className="auth-card__title" style={{ color: 'var(--text-primary)', fontSize: '1.75rem', fontWeight: 800 }}>
          Firebase Configuration Required
        </h1>
        <p className="auth-card__sub" style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          AssignHub requires a live Firebase connection. Follow the steps below to configure your backend environment.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>1</span>
            <div>
              <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Create Firebase Project</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Go to the <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline' }}>Firebase Console</a>, add a new project, and enable <strong>Authentication (Email/Password)</strong>, <strong>Firestore</strong>, and <strong>Storage</strong>.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>2</span>
            <div>
              <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Register a Web App</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Register a Web App under project settings and retrieve your configuration credentials.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>3</span>
            <div>
              <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Create a .env File</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Create a file named <code>.env</code> in the root of your project directory and add your credentials.
              </span>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', background: '#faf9ff', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: 'var(--radius-md)', padding: '1rem', marginBottom: '1.5rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Example .env Template</span>
            <button type="button" onClick={copyToClipboard} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--text-secondary)', padding: '0.2rem 0.5rem', border: '1px solid rgba(124, 58, 237, 0.2)', borderRadius: '4px', background: '#fff' }}>
              <RiFileCopyLine /> Copy
            </button>
          </div>
          <pre style={{ margin: 0, fontSize: '0.75rem', overflowX: 'auto', fontFamily: 'monospace', color: 'var(--text-primary)', lineHeight: 1.4 }}>
            {envTemplate}
          </pre>
        </div>

        <div style={{
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '0.75rem 1rem',
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'flex-start',
          textAlign: 'left',
          fontSize: '0.8rem',
          color: 'var(--warning)',
          marginBottom: '1.5rem',
          fontWeight: 500,
        }}>
          <RiAlertLine size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
          <span>After creating the <code>.env</code> file, you MUST restart your Vite development server for the variables to load.</span>
        </div>
      </div>
    </div>
  );
};

export default FirebaseSetupWarning;
