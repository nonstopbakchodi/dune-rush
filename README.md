# Dune Rush • Hani Studios
Playable first build. Give Muse the ZIP and ask it to follow MUSE.txt. For manual publishing, extract first and upload the contents to a new repository with index.html at its root. In Settings → Pages, deploy from main and / (root). Use the resulting HTTPS address. The old UNBREAKABLE project is independent.

For local desktop testing run `python -m http.server 8000` in this folder and open http://localhost:8000/ . Opening the HTML as a file can prevent audio loading.

## Play Sunspire
Choose one of nine primary guns and three sidearms. The third slot is a blade. Play solo against five bots or host a private 1v1. First to 15 or four minutes. Reload magazines as needed. Solo tracks knockouts taken separately.

- Phone or tablet in landscape. Left stick moves. Drag the right side to look. Hold FIRE and drag to track. Tap AIM, LOAD, JUMP or weapon slots.
- Computer. Click the scene to capture the mouse, Esc releases it. WASD, Shift, Space, left fire, right aim, R reload, 1/2/3 change weapon. P pauses solo or leaves online. M toggles mic and V toggles incoming voice. Adjust sensitivity and gun volume from solo pause.
- Host shares the six-character room ID privately with a trusted friend. Friend opens the same site, enters the ID and taps Join. Keep both tabs open. Each player can tap Mic off and grant audio permission. Use headphones. Tap Mic ON to stop transmitting. Voice off mutes incoming audio. Exit ends the room.

## Limits and checks
GitHub Pages hosts the frontend. Private matches use PeerJS public signaling and WebRTC, rely on internet access and compatible networks, and may expose network addresses to peers. No accounts, recording, managed relay, dedicated game server, anti-cheat or automatic reconnection. For failed connections try a fresh room. Use trusted friends only. Solo runs without matchmaking.

Local Chromium checks covered touch launch, rendering, all six WAV decodes, switching gun models, scripted scoring, reload, respawn and round end. Local PeerServer and two Chromium tabs with simulated microphones were used for voice testing. Real mobile hardware, public signaling, live deployment, speaker quality and cross-network gameplay remain unverified.

Six original game effects are shared across twelve guns with different playback rates. Bundled Three.js and PeerJS licenses are included.
