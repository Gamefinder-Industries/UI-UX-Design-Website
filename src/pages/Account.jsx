import { useState } from 'react';

export default function Account({ user, onSignUp, onLogIn, onSignOut }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function reset() {
    setUsername('');
    setEmail('');
    setPassword('');
    setError('');
  }

  function missingFields(fields) {
    const empty = fields.filter(([, value]) => !value.trim()).map(([label]) => label);
    if (empty.length === 0) return null;
    if (empty.length === 1) return `${empty[0]} cannot be empty.`;
    return `${empty.slice(0, -1).join(', ')} and ${empty.at(-1)} cannot be empty.`;
  }

  function handleLogIn() {
    const missing = missingFields([['Username', username], ['Password', password]]);
    if (missing) return setError(missing);
    const err = onLogIn(username, password);
    if (err) setError(err);
    else reset();
  }

  function handleSignUp() {
    const missing = missingFields([['Username', username], ['Email', email], ['Password', password]]);
    if (missing) return setError(missing);
    const err = onSignUp(username, email, password);
    if (err) setError(err);
    else reset();
  }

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
            onClick={() => { setMode('login'); reset(); }}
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
            <input type="text" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} />
          </label>
          <label>
            Email
            <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label>
            Password
            <input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          {error && <p className="account-error">{error}</p>}
          <div className="account-actions">
            <button type="button" className="button" onClick={handleSignUp}>Create account</button>
          </div>
        </section>
      ) : (
        <section className="account-panel" aria-labelledby="account-heading">
          <h1 id="account-heading">Log in</h1>
          <label>
            Username
            <input type="text" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} />
          </label>
          <label>
            Password
            <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          {error && <p className="account-error">{error}</p>}
          <div className="account-actions">
            <button type="button" className="button" onClick={handleLogIn}>Log in</button>
            <button type="button" onClick={() => { setMode('signup'); reset(); }}>Sign up</button>
          </div>
        </section>
      )}
    </main>
  );
}
