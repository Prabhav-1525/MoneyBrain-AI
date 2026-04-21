// ============================================================
// pages/auth/callback.jsx  –  OAuth return handler
// ============================================================
import { useEffect, useState } from 'react';
import { useRouter }           from 'next/router';
import Head                    from 'next/head';
import { authService }         from '../../services/authService';

export default function OAuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    async function processCallback() {
      try {
        // Supabase puts the tokens in the URL hash fragment:
        // #access_token=...&token_type=bearer&expires_in=...
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        const accessToken = params.get('access_token');

        if (!accessToken) {
          // Check for error in query params
          const queryError = new URLSearchParams(window.location.search).get('error_description');
          throw new Error(queryError || 'No access token received from Google. Please try again.');
        }

        await authService.handleOAuthCallback(accessToken);
        router.replace('/dashboard');
      } catch (err) {
        console.error('OAuth callback error:', err);
        setError(err.message || 'Authentication failed. Please try again.');
      }
    }

    processCallback();
  }, [router]);

  const S = {
    root: {
      minHeight: '100vh',
      background: '#060e1d',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'DM Sans','Segoe UI',sans-serif",
      padding: 20,
    },
    card: {
      width: '100%',
      maxWidth: 400,
      background: '#0d1b2e',
      borderRadius: 16,
      padding: 40,
      border: '1px solid #1e2d45',
      textAlign: 'center',
    },
    spinner: {
      width: 48,
      height: 48,
      border: '4px solid #1e2d45',
      borderTop: '4px solid #00d4b4',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      margin: '0 auto 20px',
    },
  };

  return (
    <>
      <Head><title>Signing in… – MoneyBrain AI</title></Head>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={S.root}>
        <div style={S.card}>
          {error ? (
            <>
              <div style={{ fontSize: 40, marginBottom: 16 }}>⚠️</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#ef4444', marginBottom: 12 }}>
                Authentication Failed
              </div>
              <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 24, lineHeight: 1.5 }}>
                {error}
              </div>
              <a
                href="/login"
                style={{
                  display: 'inline-block',
                  padding: '10px 24px',
                  background: 'linear-gradient(135deg,#00d4b4,#0891b2)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                ← Back to Login
              </a>
            </>
          ) : (
            <>
              <div style={S.spinner} />
              <div style={{ fontSize: 18, fontWeight: 700, color: '#e2e8f0', marginBottom: 8 }}>
                Signing you in...
              </div>
              <div style={{ fontSize: 13, color: '#4a6080' }}>
                Verifying your Google account
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
