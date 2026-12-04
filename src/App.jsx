import { useState } from 'react';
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
  const [user, setUser] = useState('Mario');
  const savedGames = savedByUser[user ?? '__guest'] ?? [];
  const [accounts, setAccounts] = useState([{ username: 'Mario', password: 'mario' }]);
  const [groupMembers, setGroupMembers] = useState(['Brian Jones']);
  const [groupGames, setGroupGames] = useState([]);

  const Page = pages[page];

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
          onSignUp={(username, email, password) => {
            const name = username.trim();
            if (accounts.some(a => a.username === name)) return 'That username is already taken.';
            setAccounts(current => [...current, { username: name, email: email.trim(), password }]);
            setUser(name);
            return null;
          }}
          onLogIn={(username, password) => {
            const match = accounts.find(a => a.username === username.trim() && a.password === password);
            if (!match) return 'Wrong username or password.';
            setUser(match.username);
            return null;
          }}
          onSignOut={() => setUser(null)}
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
