# Pictionary Demo (Expo + Supabase)

Family-friendly Pictionary demo using Expo Router, Zustand, React Query, Supabase Realtime, Sonner Native (toasts), and Phosphor Icons. UI is in English; soft pastel theme.

## Setup

1. Install dependencies

   npm install

2. Set Supabase env (Expo 53+ supports `EXPO_PUBLIC_*`):

   - Quick copy `.env.example` to `.env`:

     [ -f .env ] || cp .env.example .env

   - Then fill `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

3. Supabase schema: run `supabase/setup.sql` in the SQL editor. (Not needed, already provided in the Supabase project)

4. Run the app

   npm run start
   - iOS simulator/device: `npm run ios`
   - Android emulator/device: `npm run android`

## Realtime

- Rooms list persists in Postgres (`rooms`).
- Drawing strokes and guesses use Supabase Realtime channels (broadcast) on `room:<room_id>`; no DB writes for strokes/guesses.
- Clear Canvas: host triggers a `clear` broadcast that resets everyone’s canvas.

## Room cleanup (optional)

- Presence table: `room_members` tracks a lightweight heartbeat per client.
- SQL function `public.cleanup_empty_rooms(max_inactive_minutes)` removes rooms with no members after the threshold.
- You can schedule it every 5 minutes via `pg_cron` (see commented line in `supabase/setup.sql`).

## Notes

- Canvas uses `react-native-svg` for Expo Go compatibility.
- No Auth by design; users set a nickname.
