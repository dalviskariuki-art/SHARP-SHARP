# SHARP-TRADER live app — code map

Reverse-read from `assets/index-B0LewqUI.js` (Prettier copy: `../src/bundle.pretty.js`,
line numbers below refer to it).

## Stack & backend

- React 18 + `@supabase/supabase-js` 2.117.2 + Blockly (for the Options bot builder).
- Single Supabase project baked into the bundle:
  `https://tspywzqhbrmuwimkvnae.supabase.co` + publishable key (line 23708).
- No other network calls in app code: no `fetch`, no `WebSocket`, no Deriv API,
  no Edge Functions / AI endpoints.

## Auth & device gate (`WC`, line 72438; boot at 76058)

- Email/password sign-up and log-in via `supabase.auth.signUp` / `signInWithPassword`.
  Social buttons (Google/Apple/Facebook) are present in the UI only.
- Device ID: random UUID in `localStorage["deriv_device_id"]`.
- After sign-in, profile is read from `profiles` (`id, email, full_name,
  deriv_clone_decide_id_string`):
  - empty value -> `device_pending` ("Device approval required", shows the device ID)
  - value !== local device ID -> `device_rejected`
  - match -> `authenticated`
- On login, if the profile already holds a *different* approved device ID, the app
  overwrites it with the current device ID (line 72505) — the old device is silently
  replaced, so the approval check does not actually pin one device.

## Account provider (`jo`, line 24136)

- Balances live in Supabase table `dclone_sim_account_balances`
  (`user_id, account_mode, account_type, balance_cents`), accounts
  `optionsUsd, cfdsUsd, walletUsd, walletUsdt, p2pUsd`, modes `real` and `demo`.
- RPCs: `dclone_sim_snapshot` (read), `dclone_sim_apply_batch` (write queued events).
- Realtime: channel `paper-balances:<uuid>` on `postgres_changes` INSERT/UPDATE.
- Optimistic local queue in `localStorage` keys
  `dclone_sim_queue_v1:<userId>:<mode>` and `dclone_sim_client_v1:<userId>`;
  Web Locks `dclone-sim-wallet:<userId>` blocks a second tab; flush loop is 1 s.

## Screens / tabs (boot switch, line 76230+)

Top-level nav: `home`, `cfds`, `crypto`, `options`, `portfolio` (`Vo`, line 26139).

- `home` (`P`, 26400): marketing tiles (CFDs, Crypto transfers, Metals, Options, P2P, ...).
- `cfds` (`as`, 27048): Deriv-style CFD account cards (static UI).
- `crypto` (`ls`, 27409): static market list; coin deposit (`YC`/`XC`) and withdraw
  (`qC`/`ZC`/`QC`/`ew`) screens.
- `portfolio` (`vs`, 28997): wallet overview, sub-tabs Overview/Wallet/Partners/Trading/P2P.
- `options` (`ms`, 27823 -> `HC`, 69156): **Blockly bot builder + simulated trading**.
- Profile sheet (`UC`, 70946): user info, name/email overrides, demo wallet edit
  (writes `b_balances.usdt_balance / btc_balance` directly for the signed-in user).
- Transfer modal (`GC`, 72986), withdraw method picker, etc.

## Simulated trading engine (`HC`, 69156)

- No market data connection at all. Every price is generated locally with `Math.random`:
  - Entry spot: `1578 + Math.random() * 2` (line 69406).
  - Each 1-second tick: `entry + (Math.random() - 0.49) * 0.4` (line 69464).
  - Contract ID: `27017000000 + Math.random() * 999999` (line 69425).
- Trade types: Rise/Fall, Matches/Differs, Even/Odd, Over/Under, etc. (`IC`, 69014).
- Outcome is steered by `winAccuracy` (0-100, default 60):
  `Math.random() < winAccuracy / 100` decides win/lose (lines 69278, 69308, 69465).
  On a win the final tick is nudged to produce the desired digit/direction.
- Balance changes go through the same optimistic queue -> `dclone_sim_apply_batch`.
- Bot "strategy" blocks (`trade_step_type`, `trade_options_block`, `purchase_action_block`,
  `deriv_market_clean`) only feed stake/type/market into this random engine.

## Hidden "admin" sheet (in header `zo`, 24811)

- Opened by **long-pressing the notification bell for 2 s** (`ke` -> `setTimeout(... 2000)`
  -> `ye(true)`, line 24924).
- No server-side role check: any signed-in user can open it.
- Controls:
  - Notification count, profile initials, Full Name Override, Email Override
    (persisted to `localStorage`: `admin_unreadCount`, `admin_customInitials`,
    `admin_overrideName`, `admin_overrideEmail`).
  - **"Market profitability accuracy"** slider 0-100 ("Always lose" .. "Always win");
    subtitle: "Share of digit contracts the simulator steers toward a winning tick."
    This is the `winAccuracy` used by the engine above (setter `h(w.accuracy)`, line 26076).
  - Real/Demo balance editors (USD wallet, Partners USD, USDT Tron, Options, CFDs, P2P,
    Demo Options, Demo CFDs) applied via the balance queue and confirmed through
    `dclone_sim_apply_batch`.
- Fallback identity placeholders: `oswald ngate` / `oscargikandi@gmail.com` (24849, 70964).

## Fake notifications / OTP

- OTP screen (`XC`, 74101): generates a 6-digit code with `Math.random`, saves it in
  `localStorage["deriv_verification_code"]`, inserts it into `g_messages` as a message
  from "Deriv", and compares the user's entry against localStorage only (74128).
- Deposit confirm (`QC`, 75329): inserts a "USDT Deposit Successful" row into
  `b_messages` and adjusts the local simulated `walletUsdt`.

## Tables / RPCs touched

`profiles`, `dclone_sim_account_balances`, `b_balances`, `b_messages`, `g_messages`;
RPC `dclone_sim_snapshot`, `dclone_sim_apply_batch`.
