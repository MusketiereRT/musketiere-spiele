# Gemeinsame Bausteine aller Musketiere Missionen

Damit das ganze Spiel einheitlich aussieht und klingt, kommen diese Bausteine in jede Mission (die Missionen sind einzelne HTML-Dateien, die Bausteine werden hineinkopiert):

| Datei | Inhalt | Vorbild |
|---|---|---|
| `look_renderer.js` | Farbführung: ACES, Belichtung 1,25, keine sRGB-Ausgabe, Vignette | Nepal, Donbas |
| `look_noise.js` | feines Flächenrauschen auf allen Materialien | Donbas |
| `skykit.js` | Himmelskuppel mit Verlauf, Sonnenschein und Wolken, folgt `scene.background` | Subotica, TECC |
| `cockpit_kit.js` | `makeCockpit()`: Fahrt aus dem Cockpit (Fahrer oder Beifahrer), Lenkrad, Hände, Tacho, Regen/Schnee/Staub auf der Scheibe, Wischer, Dach-Regen und Wischer-Geräusch | Mission 0 |
| `ambience_kit.js` | `makeAmbience()`: Umgebungsgeräusche Wind, Wasser, Vögel, Grillen, Krähen, Möwen, Feuer, Stadt; Tag/Nacht nach Himmelsfarbe | Mission 0 |
| `sound_ambience.js`, `cockpit.js` | Originale aus Mission 0 (zum Nachlesen) | Mission 0 |

Stand der Missionen (Dezember 2026): Farbführung in allen Missionen gleich. Cockpit-Fahrt in Afrin (Lkw als Beifahrer, Pick-up), Hatay, Kherson, Nepal, Donbas, Subotica und Mission 0 (Taste „Ansicht“ oder V). Umgebungsgeräusche in allen Missionen. TECC hat keine eigene Fahrt, Izmir hat eigene Stadtgeräusche.
