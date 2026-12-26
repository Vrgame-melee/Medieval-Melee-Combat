DUNGEON 50 – STAGE 1 (WebXR starter)

This is a browser recreation of the Unity Stage 1 scripts supplied by the user.

FILES
- index.html: page and HUD
- src/main.js: Three.js scene, room, player, raider, sword, health, desktop controls and WebXR controller support

HOW TO OPEN IN VS CODE
1. Extract Dungeon50-WebXR.zip to a folder on your computer.
2. In VS Code choose File > Open Folder and select the extracted Dungeon50-WebXR folder.
3. Install the free VS Code extension named "Live Server" (publisher: Ritwick Dey), if you do not already have a local web server.
4. Right-click index.html and choose "Open with Live Server".
5. The desktop preview should open in your browser. Use WASD to move, mouse to look, click the game to capture the mouse, and E to pick up/drop the sword when nearby.

QUEST 2
WebXR immersive VR needs a secure HTTPS website and a compatible browser. A local VS Code preview is for checking the desktop version first; it is not yet a public HTTPS site. Once the desktop version is checked, we can publish it using a free HTTPS host and open that address in the Quest Browser. No Developer Mode or USB cable is needed to visit a hosted website.

GAMEPLAY BASELINES CARRIED OVER
- Room: 12m x 12m; walls 4.5m high
- Player health: 100
- Raider health: 100
- Raider speed: 1.15m/s
- Raider attack range: 1.4m
- Raider damage: 5 every 1.6 seconds
- Sword base damage: 20
- Minimum swing speed for damage: 1.1m/s
- Impact multiplier: clamp(speed / 3, 0.5, 2)

NOTE
This is an initial playable translation, not a finished or fully tested Quest build. We will test it in the desktop browser first, then check controller grip mapping and collisions on Quest 2 and adjust anything that needs it.
