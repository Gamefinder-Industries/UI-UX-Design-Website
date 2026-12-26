import { useEffect, useState } from 'react';
import { api } from './api';
import GameDetails from './components/GameDetails';
import Home from './pages/Home';
import Library from './pages/Library';
import OnSale from './pages/OnSale';
import Group from './pages/Group';
import Account from './pages/Account';

const pages = {
  'My Library': Library,
  'On Sale': OnSale,
  'My Group': Group,
  'My Account': Account,
};

const navItems = ['Home', 'My Library', 'On Sale', 'My Group'];

export default function App() {
  const [page, setPage] = useState('Home');
  const [openGame, setOpenGame] = useState(null);
  const [savedByUser, setSavedByUser] = useState({});
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const savedGames = savedByUser[user ?? '__guest'] ?? [];
  const [groupMembers, setGroupMembers] = useState(['Brian Jones']);
  const [groupGames, setGroupGames] = useState([]);

  const Page = pages[page];

  useEffect(() => {
    let active = true;
    api('/auth/me')
      .then(data => { if (active) setUser(data.user); })
      .catch(error => { if (active) setAuthError(error.message); })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  async function authenticate(path, credentials) {
    try {
      const data = await api(path, credentials);
      setUser(data.user);
      setAuthError('');
      return null;
    } catch (error) {
      return error.message;
    }
  }

  function goToPage(name) {
    if (name === page) return;
    setPage(name);
    window.scrollTo(0, 0);
  }

  function toggleSavedGame(id) {
    const key = user ?? '__guest';
    setSavedByUser(current => {
      const list = current[key] ?? [];
      const next = list.includes(id) ? list.filter(savedId => savedId !== id) : [...list, id];
      return { ...current, [key]: next };
    });
  }

  return (
    <>
      <header className="site-header">
        <span className="brand">
          <img src={`${import.meta.env.BASE_URL}gamefinder.svg`} alt="" width="36" height="36" />
          Gamefinder
        </span>
        <nav aria-label="Main navigation">
          {navItems.map(name => (
            <button
              key={name}
              type="button"
              aria-current={page === name ? 'page' : undefined}
              onClick={() => goToPage(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <button
          className="account-button"
          type="button"
          aria-current={page === 'My Account' ? 'page' : undefined}
          onClick={() => goToPage('My Account')}
        >
          {user ? `Logged in as: ${user}` : 'My Account'}
        </button>
      </header>
      {/* Keep the Home filters when switching pages. */}
      <div hidden={page !== 'Home'}>
        <Home savedGames={savedGames} onToggle={toggleSavedGame} onOpen={setOpenGame} />
      </div>
      {Page && (
        <Page
          savedGames={savedGames}
          onToggle={toggleSavedGame}
          onOpen={setOpenGame}
          user={user}
          authLoading={authLoading}
          authError={authError}
          onSignUp={(username, email, password) => authenticate('/auth/signup', { username, email, password })}
          onLogIn={(username, password) => authenticate('/auth/login', { username, password })}
          onSignOut={() => authenticate('/auth/logout', {})}
          groupMembers={groupMembers}
          setGroupMembers={setGroupMembers}
          groupGames={groupGames}
          setGroupGames={setGroupGames}
        />
      )}
      {openGame && (
        <GameDetails
          key={openGame.id}
          game={openGame}
          saved={savedGames.includes(openGame.id)}
          onToggle={toggleSavedGame}
          onClose={() => setOpenGame(null)}
        />
      )}
    </>
  );
}
