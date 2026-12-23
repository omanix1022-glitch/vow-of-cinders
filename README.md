# Vow of Cinders

A 2.5D fighting game with a dark fantasy look. Four fighters (Kaelor, Vornak, Vaelen and Astrid), four arenas, three CPU difficulty levels, a two-player duel, a training mode, and 32 combo challenges.

## Play

- **Windows 10 or 11:** download `VowOfCinders.exe` from the Releases page and double-click it. Nothing to install. F11 switches between full screen and a window.
- **Android 8 or newer:** install `VowOfCinders.apk` from the Releases page. It has on-screen controls.
- **From the source:** double-click `jugar.html` to play in the browser, no internet needed.

## Controls

| | Move | Light punch | Heavy punch | Light kick | Heavy kick | Throw |
|---|---|---|---|---|---|---|
| Xbox controller | Stick or D-pad | X | Y | A | B | LB |
| Keyboard, player 1 | W A S D | F | G | V | B | H |
| Keyboard, player 2 | Arrow keys | K | L | , | . | O |
| Touch | Stick | X | Y | A | B | Throw |

Hold back to block. Tap forward twice and hold to run, or tap back twice to hop away. Each fighter's special moves are listed in the game under **Moves and Controls**, and their combos under **Combo List**. In **Challenges** you land each combo to unlock the next one.

## Build

With Python on Windows. The Android app also needs Android Studio.

```
python herramientas/windows.py
python herramientas/android.py
```

The scripts that convert models and animations need the original files (`referencias/`), which are not included here.

## Credits

Music, sound and animation credits are in [CREDITS.txt](CREDITS.txt). Keep that file if you share the game.
