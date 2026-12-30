# Gemeinsame Bausteine aller Musketiere Missionen

Damit das ganze Spiel einheitlich aussieht und klingt, kommen diese Bausteine in jede Mission (die Missionen sind einzelne HTML-Dateien, die Bausteine werden hineinkopiert):

| Datei | Inhalt | Vorbild |
|---|---|---|
| `look_renderer.js` | Farbführung: ACES, Belichtung 1,25, keine sRGB-Ausgabe, Vignette | Nepal, Donbas |
| `look_noise.js` | feines Flächenrauschen auf allen Materialien | Donbas |
| `skykit.js` | Himmelskuppel mit Verlauf, Sonnenschein und Wolken, folgt `scene.background` | Subotica, TECC |
| `sound_ambience.js` | Geräuschkulisse: Regen, Dach, Wischer, Wellen, Feuer, Halle, Flugzeug, Möwen | Mission 0 |
| `cockpit.js` | Fahrt aus dem Cockpit: Lenkrad, Hände, Tacho, Regen auf der Scheibe, Wischer | Mission 0 |

Stand der Missionen (Dezember 2026): Farbführung in allen Missionen gleich.
