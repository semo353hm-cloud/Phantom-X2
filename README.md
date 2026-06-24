# Phantom X Game

Browser multiplayer racing with stealth, voice chat, and cinematic replays.

## Features
- **Phantom X Car**: Cloak ability [F], purple trail
- **HD Graphics**: WebGL2 renderer + Canvas fallback
- **Voice Chat**: RNNoise noise suppression, PTT [V], 5 radio channels [1-5]
- **Radio FX**: Squad/Command/Global/Whisper/Emergency with unique EQ + static
- **Host Broadcast**: Command channel becomes host-only automatically
- **TTS Mode**: Text-to-speech for incoming voice with rate/pitch/volume
- **Replay System**: 60fps recording, spectator cam, timeline scrubber
- **Bookmarks**: Press [B] to mark moments, jump via timeline triangles
- **Camera Paths**: Record [C] and playback [P] smooth cam movements
- **A/B Loop**: Set loop points [A]/[B], clear [L]
- **MP4 Export**: Export replays with bookmarks as chapters
- **Share Links**: Upload to Firebase, 30-day links `game.com/watch?id=xyz`
- **Subtitles**: 12 languages, auto-translate, custom TTF/OTF fonts
- **Subtitle FX**: Fade/Slide/Typewriter/Pop/Bounce animations + 5 easings
- **Player Colors**: Auto color by speaker: Phantom=purple, Team=green, Enemy=red, Host=gold
- **Matchmaking**: Phantom X only queue with live player count
- **Cloud Sync**: Sounds, fonts, settings via Firebase

## Quick Start
1. Clone repo
2. Add your Firebase config in `main.js` lines 12-18
3. Enable Anonymous Auth + Firestore + Storage in Firebase Console
4. Deploy to GitHub Pages or any static host

## Controls
`WASD` Drive | `F` Cloak | `V` Push-to-talk | `1-5` Radio Channels | `B` Bookmark | `C` Record Cam | `P` Play Cam | `Space` Pause Replay | `N` Damage Numbers

Built with vanilla JS + Firebase. No build step needed.