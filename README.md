# Oathbreakers

A 2.5D fighting game with a dark fantasy look. Four fighters (Kaelor, Vornak, Vaelen and Astrid), two arenas, three CPU difficulty levels, a two-player duel and a training mode.

## Play

- **PC:** download the project (Code → Download ZIP), extract it and double-click `jugar.html`. Nothing to install, no internet needed.
- **Android 8 or newer:** install `Oathbreakers.apk` from the Releases page. It has on-screen controls.

## Controls

| | Move | Light punch | Heavy punch | Light kick | Heavy kick | Throw |
|---|---|---|---|---|---|---|
| Xbox controller | Stick or D-pad | X | Y | A | B | LB |
| Keyboard, player 1 | W A S D | F | G | V | B | H |
| Keyboard, player 2 | Arrow keys | K | L | , | . | O |
| Touch | Stick | X | Y | A | B | Throw |

Hold back to block, and tap forward or back twice to dash. Each fighter's special moves are listed in the game under **Moves and Controls**.

## Build the Android app

With Python and Android Studio installed on Windows:

```
python herramientas/android.py
```

The scripts that convert models and animations need the original files (`referencias/`), which are not included here.

## Credits

Music, sound and animation credits are in [CREDITS.txt](CREDITS.txt). Keep that file if you share the game.
