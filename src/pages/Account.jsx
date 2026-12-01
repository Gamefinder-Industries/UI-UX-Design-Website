import { useState } from 'react';

export default function Account({ user, onSignIn, onSignOut }) {
  const [mode, setMode] = useState('login');

  return (
    <main className="account-page">
      <div className="account-pong" aria-hidden="true">
        <div className="pong-court">
          <span className="pong-paddle pong-paddle-left" />
          <span className="pong-paddle pong-paddle-right" />
          <span className="pong-ball" />
        </div>
      </div>
      {user ? (
        <section className="account-panel" aria-labelledby="account-heading">
          <h1 id="account-heading">My Account</h1>
          <p className="account-signed-in">
            Logged in as <strong>{user}</strong>
          </p>
          <div className="account-actions">
            <button type="button" onClick={() => { setMode('login'); onSignOut(); }}>Log out</button>
          </div>
        </section>
      ) : mode === 'signup' ? (
        <section className="account-panel" aria-labelledby="account-heading">
          <button
            type="button"
            className="account-back"
            aria-label="Back to log in"
            onClick={() => setMode('login')}
          >
            Back
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <h1 id="account-heading">Sign up</h1>
          <label>
            Username
            <input type="text" autoComplete="username" />
          </label>
          <label>
            Email
            <input type="email" autoComplete="email" />
          </label>
          <label>
            Password
            <input type="password" autoComplete="new-password" />
          </label>
          <div className="account-actions">
            <button type="button" className="button" onClick={() => onSignIn('Mario')}>Create account</button>
          </div>
        </section>
      ) : (
        <section className="account-panel" aria-labelledby="account-heading">
          <h1 id="account-heading">Log in</h1>
          <label>
            Username
            <input type="text" autoComplete="username" />
          </label>
          <label>
            Password
            <input type="password" autoComplete="current-password" />
          </label>
          <div className="account-actions">
            <button type="button" className="button" onClick={() => onSignIn('Mario')}>Log in</button>
            <button type="button" onClick={() => setMode('signup')}>Sign up</button>
          </div>
        </section>
      )}
    </main>
  );
}
