# Real-Time Chat App (TypeScript)

Real-time iMessage-inspired chat app built with TypeScript, React, Express, MongoDB, and Socket.IO. Features typed end-to-end messaging and online presence, Clerk auth with webhooks, image & video uploads via ImageKit, custom themes, wallpapers, keystroke sounds, and Docker deployment.

## Features

- **Full-Stack TypeScript**: Strict TypeScript across both the React client and Express/Socket.IO server, including typed Socket.IO events and Express request augmentation.
- **Real-Time Messaging**: Instant one-on-one messaging powered by Socket.IO.
- **Online Presence**: Live online/offline indicators updated via WebSocket connections.
- **Authentication & User Sync**: Powered by Clerk with webhook support (`/api/webhook/clerk`) to sync `user.created`, `user.updated`, and `user.deleted` events into MongoDB.
- **Media Sharing**: Upload and send images and videos (up to 50 MB) stored via ImageKit and handled in memory with Multer.
- **Conversations & Contacts**: Sidebar with recent conversations sorted by latest message, full user directory, and search filtering.
- **Customizable UI**:
  - Light and dark mode toggle.
  - 11 accent theme presets (Default, Sky, Lavender, Mint, Netflix, Uber, Spotify, Coinbase, Airbnb, Discord, Rabbit).
  - 13 chat wallpapers across Desktop and Abstract categories.
  - Toggleable keyboard sound effects persisted in local storage.
- **Production-Ready Container**: Multi-stage `Dockerfile` compiling both TypeScript apps and serving them from a single Node.js container.

## Tech Stack

### Frontend

- **TypeScript**, **React 19** & **Vite**
- **Tailwind CSS v4** & **HeroUI**
- **Zustand** (typed state management with persistence)
- **Socket.IO Client**
- **Clerk React** (authentication UI and session handling)
- **Axios**, **React Router**, **Lucide React**, **React Hot Toast**

### Backend

- **TypeScript**, **Node.js** & **Express 5** (`tsx` in dev, `tsc` for builds)
- **Socket.IO**
- **MongoDB** & **Mongoose**
- **Clerk Express** & `@clerk/backend` (auth middleware and webhook verification)
- **ImageKit** & **Multer** (media uploads)
- **Cron** (production keep-alive ping to `/health` every 14 minutes)

## Project Structure

```text
chat-app/
├── client/                  # React + TypeScript + Vite frontend
│   ├── public/              # Static assets, wallpapers, sounds, screenshot
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/
│       ├── components/      # Auth, chat, and UI components (.tsx)
│       ├── context/         # Theme & wallpaper contexts (.ts/.tsx)
│       ├── data/            # Theme presets & wallpaper definitions (.ts)
│       ├── hooks/           # Sound, scrolling, media query, selection hooks (.ts)
│       ├── lib/             # Axios instance, ImageKit & utility helpers (.ts)
│       ├── pages/           # AuthPage & ChatPage (.tsx)
│       ├── store/           # Zustand stores (useAuthStore.ts, useChatStore.ts)
│       ├── style/           # HeroUI theme preset CSS
│       └── types/           # Shared client TypeScript types (chat.ts)
├── server/                  # Express + Socket.IO + TypeScript backend
│   ├── tsconfig.json
│   └── src/
│       ├── controllers/     # Auth & message controllers (.ts)
│       ├── lib/             # DB, Socket.IO, ImageKit & cron setup (.ts)
│       ├── middleware/      # Clerk auth guard & Multer upload config (.ts)
│       ├── models/          # Mongoose User & Message schemas (.ts)
│       ├── routes/          # /api/auth & /api/messages routes (.ts)
│       ├── seeds/           # Sample user seed script (.ts)
│       ├── types/           # Express Request augmentation (express.d.ts)
│       └── webhooks/        # Clerk webhook handler (.ts)
└── Dockerfile               # Multi-stage monolith production build
```

## API Endpoints

All `/api/auth` and `/api/messages` routes are protected by Clerk authentication.

| Method | Endpoint                      | Description                                                 |
| :----- | :---------------------------- | :---------------------------------------------------------- |
| `GET`  | `/health`                     | Health check (`{ ok: true }`)                               |
| `POST` | `/api/webhook/clerk`          | Verified Clerk webhook (raw JSON body)                      |
| `GET`  | `/api/auth/check`             | Returns the authenticated user                              |
| `GET`  | `/api/messages/users`         | List all users except the signed-in user                    |
| `GET`  | `/api/messages/conversations` | List recent chat partners sorted by latest message          |
| `GET`  | `/api/messages/:id`           | Fetch message history with a specific user                  |
| `POST` | `/api/messages/send/:id`      | Send a text message or `media` file (`multipart/form-data`) |

### Socket.IO Events

| Event           | Direction       | Description                                          |
| :-------------- | :-------------- | :--------------------------------------------------- |
| `getOnlineUser` | Server → Client | Broadcasts array of currently online user IDs        |
| `newMessage`    | Server → Client | Delivers a newly saved message to an online receiver |

## Getting Started

### Prerequisites

- Node.js 22+
- MongoDB database
- [Clerk](https://clerk.com/) application (with webhook configured if syncing users automatically)
- [ImageKit](https://imagekit.io/) account (required for image/video uploads)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd chat-app
```

### 2. Configure environment variables

Create `server/.env`:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
NODE_ENV=development

CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SIGNING_SECRET=whsec_...

IMAGEKIT_PRIVATE_KEY=private_...
```

> **Note:** In development, the client connects to `http://localhost:5001` for both REST API calls and Socket.IO, so keep `PORT=5001` locally.

Create `client/.env`:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

### 3. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 4. Seed sample users (optional)

Populate MongoDB with 20 sample contacts for testing conversations:

```bash
cd server
npm run db:seed
```

### 5. Run in development

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 (API + Socket.IO server via tsx watch)
cd server
npm run dev

# Terminal 2 (Vite dev server)
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Clerk Webhook Setup

Point your Clerk webhook endpoint to:

```text
https://<your-domain>/api/webhook/clerk
```

Subscribe to the following events:

- `user.created`
- `user.updated`
- `user.deleted`

Copy the signing secret into `CLERK_WEBHOOK_SIGNING_SECRET`.

## Docker Deployment

The root `Dockerfile` builds the Vite client and compiles the TypeScript server into a single image served on port `3001`.

```bash
docker build \
  --build-arg VITE_CLERK_PUBLISHABLE_KEY=pk_live_... \
  -t chat-app .

docker run -p 3001:3001 \
  -e MONGO_URI=your_mongodb_connection_string \
  -e CLIENT_URL=https://your-domain.com \
  -e CLERK_PUBLISHABLE_KEY=pk_live_... \
  -e CLERK_SECRET_KEY=sk_live_... \
  -e CLERK_WEBHOOK_SIGNING_SECRET=whsec_... \
  -e IMAGEKIT_PRIVATE_KEY=private_... \
  chat-app
```

When `NODE_ENV=production` and `CLIENT_URL` is set, the server automatically starts a cron job that pings `<CLIENT_URL>/health` every 14 minutes.

## Scripts

### Server (`server/`)

- `npm run dev` — Start server in watch mode with `tsx watch src/index.ts`
- `npm run typecheck` — Type-check without emitting (`tsc --noEmit`)
- `npm run build` — Compile TypeScript from `src/` to `dist/`
- `npm start` — Run compiled production server (`node dist/index.js`)
- `npm run db:seed` — Seed sample users into MongoDB (`tsx src/seeds/user.seeds.ts`)

### Client (`client/`)

- `npm run dev` — Start Vite development server
- `npm run typecheck` — Type-check without emitting (`tsc --noEmit`)
- `npm run build` — Type-check and build production bundle to `client/dist/`
- `npm run preview` — Preview production build locally
- `npm run lint` — Run Oxlint
