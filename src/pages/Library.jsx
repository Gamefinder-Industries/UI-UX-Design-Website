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

  // Wishlist genres help pick what to play from games we already own.
  const favoriteGenres = games
    .filter(game => savedGames.includes(game.id))
    .map(game => game.genre);
  const recommendations = [...ownedGames]
    .sort((a, b) => {
      const preference = Number(favoriteGenres.includes(b.genre)) - Number(favoriteGenres.includes(a.genre));
      return preference || b.rating - a.rating;
    })
    .slice(0, 3);

  return (
    <main>
      <HomeFilters filters={filters} onChange={setFilters} />
      <section aria-labelledby="recommended-heading">
        <h1 id="recommended-heading">Recommended from Your Library</h1>
        <p>{favoriteGenres.length > 0
          ? 'Picks from your owned games, based on your wishlisted genres and ratings.'
          : 'Highly rated picks from games you already own.'}</p>
        {recommendations.length > 0 ? (
          <GameCards games={recommendations} savedGames={savedGames} onToggle={onToggle} onOpen={onOpen} />
        ) : (
          <p role="status">No recommendations match these filters.</p>
        )}
      </section>
      <section aria-labelledby="owned-heading">
        <h2 id="owned-heading">Owned Games</h2>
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
    </main>
  );
}
