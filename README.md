# Dune Rush v2 • Hani Studios

Standalone GitHub Pages upgrade. Use MUSE.txt with the existing Dune Rush repository. Extract the contents, keeping index.html at the web root. No build or API keys. For desktop checks run `python -m http.server 8000` here and open http://localhost:8000/ . Opening the HTML directly can block sound and mic access.

## Play

- Use landscape. Enter a call sign, choose High or Low and select an arena. Inventory saves the operator, outfit and loadout on this browser. Each 10 solo eliminations or team points earned advances a local level.
- Solo faces five bots. The first side to 15 wins, with a four-minute round timer. The left stick moves and right drag looks around. Hold FIRE, tap AIM, JUMP, LOAD and weapon slots. On desktop click to capture mouse, Esc unlocks, WASD moves, Shift sprints, Space jumps, R reloads, 1–3 switch, right click aims. P pauses solo or leaves online.
- For a private match, pick 1v1 through 6v6 and Host room. Use Copy link with trusted friends. Opening the link fills the ID. Tap Join, then Ready. The host starts when both teams have all players ready. Teams are assigned automatically. The lobby shows up to five models and lists every player. No dummy players in rooms.
- Test mic shows a local level for eight seconds. It stops transmission if already enabled. In a room open Voice and select Push to talk or Always on. Voice goes to the whole room, including opponents. Hold TALK or T in play with push to talk. Tap Mic or press M to adjust. Press V for incoming audio or use Enable audio, Mute all and individual mute buttons. Use headphones. Give browser mic access only on trusted HTTPS pages. Mic starts off. No recording is saved by the game.
- High uses static map shadows. Low reduces resolution and disables the shadow map. Stylized 3D arenas share components, with original layouts and themed geometry. Characters and hands are procedural. Twelve guns share eight shot samples with individual tuning, plus a reload effect.

## Network and test limits

Public PeerJS signaling with WebRTC. Player data routes through the host. Voice uses direct peer calls and can expose network addresses to other participants. Use trusted groups. There is no dedicated game server, guaranteed relay, login, anti-cheat or host migration. If a participant disconnects mid-match the round ends. Network restrictions can prevent connections. Higher player counts increase device and upload requirements.

Local Chromium testing included solo, switching, scripted hits and respawn, local PeerServer 1v1 using simulated microphones, four browser tabs with 2v2 scoring, and a host with eleven lightweight clients for 6v6 admission and start. The latter did not play a full round. Public signaling, mobile Safari, actual speaker quality, full 12-player voice and internet performance require live testing. This package does not publish itself.

Three.js and PeerJS licenses are included.
