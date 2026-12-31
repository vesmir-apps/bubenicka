# Cómo está hecha Bubeníčka

HTML, CSS y JavaScript sin librerías ni instalación. Se abre con doble clic en `index.html` o desde su dirección de internet.

## Cómo se conectan las partes

```
music/  ──►  pieces.js  ──►  timeline.js  ──►  audio-engine.js   (lo que suena)
(texto)      (una pieza)     (qué y cuándo)
                  └────────►  score-view.js                      (lo que se ve)
```

El sonido y el dibujo salen del mismo texto, por eso siempre coinciden. `player.js` junta los dos.

## Mapa de archivos (`js/`)

| Carpeta o archivo | Qué hace |
|---|---|
| `texts/sk.js`, `texts/es.js` | Todos los textos de las pantallas |
| `core/store.js`, `core/saved-data-rules.js` | Guardar el avance; qué datos se aceptan |
| `core/owner.js` | El nombre de la dueña: «Lucy» |
| `core/language.js` | Elegir el texto según idioma y mano |
| `core/offline.js` | Uso sin internet, versión nueva, instalar en el teléfono |
| `core/notice.js`, `core/keep-awake.js` | Avisos cortos; que la pantalla no se apague |
| `music/grid.js` | **Cómo se escribe la batería** (explicado arriba del archivo) |
| `music/exercises-basics.js`, `music/exercises-technique.js`, `music/exercises-songs.js` | Los 47 ejercicios, en 8 etapas. El orden de las etapas está al final de `music/pieces.js` |
| `music/songs.js`, `music/melody.js` | Las 5 canciones; cómo se escriben melodía y acordes |
| `music/rhythm.js` | Qué figuras lleva cada compás |
| `practice/timeline.js` | Orden de la práctica: ejemplo, cuenta, turno, descanso |
| `practice/progress.js` | Tempo siguiente, qué está aprendido, reglas de los stickers |
| `practice/session-planner.js` | Qué toca hoy en 5, 10 o 20 minutos |
| `sound/audio-engine.js`, `sound/band-instruments.js` | Reproducir a tiempo; instrumentos de la banda |
| `sound/drum-recordings.js` | Las grabaciones de batería, como texto |
| `draw/` | Batería, stickers, íconos y partituras (puntos o notas) |
| `screens/` | Un archivo por pantalla; `player.js` es la de práctica |

## Dónde se cambia cada cosa

- **Un texto:** `texts/`. Las claves tienen que ser las mismas en los dos idiomas.
- **Un ejercicio o una canción:** `music/`. El `id` no se cambia nunca: el avance guardado depende de él.
- **Colores:** arriba de todo en `css/base.css`.
- **Tempos, tiempos de la sesión, reglas de stickers:** al principio de cada archivo de `practice/`.
- **La clave `bubenicka-v1`** de `core/store.js` no se cambia nunca: se perdería todo lo guardado.

## Después de cambiar algo

1. `python3 tools/make-offline-list.py` — obligatorio: así los teléfonos se enteran de que hay una versión nueva.
2. `node --test tests/*.test.js` — cálculos, música y textos. No necesita instalar nada.
3. `python3 tests/browser/test_app.py` — usa la app en Chrome (necesita el paquete `playwright`).
   Con `--session` agrega una sesión completa de unos 5 minutos en tiempo real.

Quien ya tiene la app ve «Hay una versión nueva» la próxima vez que la abre con internet.
