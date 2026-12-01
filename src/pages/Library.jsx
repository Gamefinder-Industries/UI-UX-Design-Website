import { useState } from 'react';
import GameCards from '../components/GameCards';
import HomeFilters from '../components/HomeFilters';
import { games, filterGames, ownedIds } from '../games';

export default function Library({ savedGames, onToggle, onOpen }) {
  const [filters, setFilters] = useState({});

  const byId = ids => filterGames(games.filter(game => ids.includes(game.id)), filters, savedGames);
  const ownedGames = byId(ownedIds);
  // The wishlist is whatever the user has hearted, in the order they saved it.
  const wishlistGames = byId(savedGames);

  // Recommend new games in the same genres as the full owned library.
  const ownedGenres = games
    .filter(game => ownedIds.includes(game.id))
    .map(game => game.genre);
  const similarGames = games
    .filter(game => !ownedIds.includes(game.id) && ownedGenres.includes(game.genre))
    .sort((a, b) => b.rating - a.rating);
  const recommendations = filterGames(similarGames, filters, savedGames);

  return (
    <main>
      <HomeFilters filters={filters} onChange={setFilters} />
      <section aria-labelledby="owned-heading">
        <h1 id="owned-heading">Owned Games</h1>
        {ownedGames.length > 0 ? (
          <GameCards games={ownedGames} savedGames={savedGames} onToggle={onToggle} onOpen={onOpen} />
        ) : (
          <p role="status">No owned games match these filters.</p>
        )}
      </section>
      <section aria-labelledby="wishlist-heading">
        <h2 id="wishlist-heading">Wishlist</h2>
        {wishlistGames.length > 0 ? (
          <GameCards games={wishlistGames} savedGames={savedGames} onToggle={onToggle} onOpen={onOpen} />
        ) : (
          <p role="status">Your wishlist is empty. Tap the heart on a game to add it.</p>
        )}
      </section>
      <section aria-labelledby="recommended-heading">
        <h2 id="recommended-heading">Recommended for You</h2>
        <p>Discover games similar to the ones you own.</p>
        {recommendations.length > 0 ? (
          <GameCards games={recommendations} savedGames={savedGames} onToggle={onToggle} onOpen={onOpen} />
        ) : (
          <p role="status">No recommendations match these filters.</p>
        )}
      </section>
    </main>
  );
}
