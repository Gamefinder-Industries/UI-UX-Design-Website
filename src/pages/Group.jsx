import { useRef, useState } from "react";
import { games, gameStoreUrl, ownedIds } from "../games";
import { gameImage, Price } from "../components/GameCards";
import Carousel from "../components/Carousel";

const allFriends = [
  "Brian Jones",
  "Ozzy",
  "Zachary",
  "Joydeep",
  "KeenDawg",
  "Rucha",
  "Robert",
  "Kaito",
  "UltraForge",
  "BOT Connor",
  "Aras",
  "Fabian",
  "Jackie Chan",
  "TimesLegend",
  "John Wick",
  "James Bond",
  "Daniel Craig",
  "Adam Sandler",
  "Gabriel Iglesias",
  "Leon Kennedy",
  "Sanshiro Sugata",
];

// Sample friend libraries keep the ownership indicators consistent during the demo.
const demoLibraries = [
  ["hollow-knight", "hades", "palia", "stardew", "overcooked", "portal-2"],
  ["hollow-knight", "palia", "unpacking", "sky", "terraria"],
  ["hollow-knight", "hades", "unpacking", "plateup", "deep-rock"],
];
const friendLibraries = Object.fromEntries(
  allFriends.map((name, index) => [name, demoLibraries[index % demoLibraries.length]])
);

function GameOwnership({ game, members }) {
  const owners = [];
  if (ownedIds.includes(game.id)) owners.push("You");
  members.forEach(name => {
    if (friendLibraries[name]?.includes(game.id)) owners.push(name);
  });
  const everyoneOwns = owners.length === members.length + 1;

  return (
    <span className="group-ownership">
      {everyoneOwns ? (
        <strong className="group-everyone-owns">✓ Everyone owns this</strong>
      ) : (
        <span
          className="group-partial-ownership"
          title={owners.length > 0 ? `Owned by ${owners.join(", ")}` : "No one in this group owns it"}
          aria-label={`${owners.length} of ${members.length + 1} own this. ${owners.length > 0 ? owners.join(", ") : "No owners in this group"}`}
        >
          {owners.length}/{members.length + 1} own this
        </span>
      )}
    </span>
  );
}

export default function Group({ groupMembers, setGroupMembers, groupGames, setGroupGames }) {
  const dialogRef = useRef(null);
  const [selectedGames, setSelectedGames] = useState([]);

  function addToGroup(name) {
    setGroupMembers((current) =>
      current.includes(name) ? current : [...current, name]
    );
  }

  function removeFromGroup(name) {
    setGroupMembers((current) => current.filter((member) => member !== name));
  }

  // Friends list shows everyone not already in the group.
  const availableFriends = allFriends.filter(
    (name) => !groupMembers.includes(name)
  );

  function openModal() {
    // Edit a copy so Cancel leaves the confirmed games alone.
    setSelectedGames([...groupGames]);
    dialogRef.current.showModal();
  }

  function closeModal() {
    dialogRef.current.close();
  }

  function selectGame(id) {
    setSelectedGames((current) => {
      if (current.includes(id)) {
        return current.filter(gameId => gameId !== id);
      }
      return [...current, id];
    });
  }

  function addGameToGroup() {
    if (selectedGames.length === 0) return;

    setGroupGames(selectedGames);
    closeModal();
  }

  const chosenGames = games.filter((game) => groupGames.includes(game.id));

  return (
    <main className="group-page" aria-label="My Group">
      <section className="group-panel" aria-labelledby="friends-heading">
        <h2 id="friends-heading">Friends (67)</h2>
        {availableFriends.length > 0 ? (
          <ul className="group-friends-list">
            {availableFriends.map((name) => (
              <li key={name}>
                <span className="group-avatar" aria-hidden="true" />
                <span>{name}</span>
                <button
                  type="button"
                  aria-label={`Add ${name} to group`}
                  onClick={() => addToGroup(name)}
                >
                  +
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>Everyone is already in the group.</p>
        )}
      </section>

      <section className="group-panel" aria-labelledby="group-heading">
        <h2 id="group-heading">Group</h2>
        <ul>
          <li>
            <span className="group-avatar" aria-hidden="true" />
            <span>Eli (You)</span>
            <span className="group-leader">Leader</span>
          </li>
          {groupMembers.map((name) => (
            <li key={name}>
              <span className="group-avatar" aria-hidden="true" />
              <span>{name}</span>
              <button
                type="button"
                aria-label={`Remove ${name} from group`}
                onClick={() => removeFromGroup(name)}
              >
                − Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="group-game">
          <div className="group-game-left">
            {chosenGames.length > 0 ? (
              <div className="group-chosen-games" aria-label="Games selected for this group">
                {chosenGames.map(game => (
                  <div className="group-chosen-game" key={game.id}>
                    <button
                      className="group-remove-game"
                      type="button"
                      aria-label={`Remove ${game.name} from group`}
                      onClick={() => setGroupGames(current => current.filter(id => id !== game.id))}
                    >
                      ×
                    </button>
                    <img src={gameImage(game)} alt="" />
                    <div className="group-chosen-game-info">
                      <strong>{game.name}</strong>
                      <Price game={game} />
                      <span>{game.genre}</span>
                      <GameOwnership game={game} members={groupMembers} />
                      <a className="button" href={gameStoreUrl(game)} target="_blank" rel="noreferrer">
                        View on Steam ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No games chosen.</p>
            )}

            <button type="button" onClick={openModal}>
              Choose Games for This Group
            </button>
          </div>

        </div>
      </section>

      <dialog className="group-picker" ref={dialogRef} aria-label="Choose Games for This Group">
        <div className="dialog-header">
          <h2>Choose Games for This Group</h2>
          <button
            type="button"
            className="close"
            aria-label="Close dialog"
            onClick={closeModal}
          >
            ×
          </button>
        </div>

        <h3 className="group-game-options-heading" id="shared-games-heading">
          Games for Your Group
        </h3>
        <div className="group-game-options">
          <Carousel itemCount={games.length} label="Choose games for your group">
          {games.map((game) => (
            <button
              type="button"
              className="group-game-option"
              key={game.id}
              aria-pressed={selectedGames.includes(game.id)}
              onClick={() => selectGame(game.id)}
            >
              <img src={gameImage(game)} alt="" />
              <span className="group-game-option-info">
                <strong>{game.name}</strong>
                <Price game={game} />
                <span className="pill">{game.genre}</span>
                <GameOwnership game={game} members={groupMembers} />
              </span>
            </button>
          ))}
          </Carousel>
        </div>
        <div className="group-game-footer">
          <p>{selectedGames.length} games selected. Confirm to update this group.</p>

          <div className="group-game-actions">
            <button type="button" onClick={closeModal}>
              Cancel
            </button>

            <button
              type="button"
              className="button"
              disabled={selectedGames.length === 0}
              onClick={addGameToGroup}
            >
              Add to Group
            </button>
          </div>
        </div>
      </dialog>
    </main>
  );
}
