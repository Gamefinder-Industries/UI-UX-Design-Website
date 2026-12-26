# GameFinder

Gamefinder is a game recommendation website that helps players find games based on their mood, interests, and budget. Users can browse games they already own, discover free games, view current sales, and find games that their friends also own. Users are allowed to link a Steam account so they can get personalized recommendations based on their library. They can also add friends to find a game for a group of friends they would want to play.

## How to run it

You need Node.js 24 LTS and a MongoDB Atlas database. In Atlas, create a Free cluster,
a database user with read/write access to the `gamefinder` database, and an IP access
entry for the computer running the API. Copy the Node.js driver connection string.

Copy `.env.example` to `.env` in the project root. Set `MONGODB_URI` to your connection
string, replacing the username and password with URL-encoded credentials. Generate
`SESSION_SECRET` using the command in `.env.example`. Keep `.env` private.

Run the following commands in the project root:

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5174. This starts both Vite and the API on port 3001. In PowerShell,
use `npm.cmd` if `npm.ps1` is blocked. Press Ctrl+C to stop both processes.

Accounts and login sessions are stored in MongoDB. Passwords are salted and hashed
on the server. New passwords must contain 12–128 characters. The old temporary Mario
account and browser-memory accounts are not migrated. Create an account to sign in.
Wishlists and group selections currently remain temporary frontend state.

`npm run test:backend` tests authentication against a disposable local MongoDB process.
The first run downloads the official MongoDB binary. It does not use the Atlas database.
`npm run build` checks the frontend build. `npm run dev:web` runs the frontend alone,
but accounts require the API and database. `npm run preview` previews the static build
only and does not start the API.

For public hosting, serve `/api` and the frontend on the same HTTPS origin, configure
`APP_ORIGIN`, set `NODE_ENV=production`, and terminate HTTPS at the Node server or
configure a trusted reverse proxy. The development API listens on loopback only.

## Team contribution statement

**Eli Schiffler:** I built the Home page with game filters, scrolling game rows, and reusable game cards and detail popups. I also added the game catalog and screenshots, made the GameFinder logo, and set up navigation and placeholder pages for the team to build on.

**Rucha Damle:** Populated "My Components" and "On Sale" to have game cards. Added styling to make website look more like an old-school CRT screen. Added placeholder signed in user. Implemented state to the wishlist so users can save games to their wishlist locally. Added various styling QoL changes to game card and "My Group" page.

**Osbaldo Orozco:** Implemented the "My Group" feature that allows users to choose a game for their group and confirm/cancel the selection. Implemented the display of the selected game card along with a button linked to its Steam page.

**Kaito Rushworth:** Made the REPO and added the first version of the black and green theme. Fixed an issue where the filters overlapped the navigation while scrolling, and adjusted the Cost dropdown so the price field fits inside it. Made the initial My Group layout and made the My Account sign-in screen, including its looping Pong animation. 

**name:** abc
