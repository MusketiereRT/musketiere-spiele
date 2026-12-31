# Projektnotizen für die Arbeit an den Musketiere Missionen

Diese Datei liest jeder neue Chat zuerst. Sie hält fest, was in früheren Missionen schon gelöst wurde, damit es in neuen Missionen nicht wieder falsch gemacht wird.

## Grundsatz
Eine neue Mission baut auf den bewährten Bausteinen der vorhandenen Missionen auf (zuletzt `subotica.html`). Mission 0 „Wie alles begann“ liegt in `anfang.html` (die alte Testadresse `mission0-test.html` leitet dorthin weiter). Nichts neu erfinden, was es schon gibt. Vor dem Bauen nachsehen, wie es in Subotica, Izmir oder Nepal gelöst ist.

## Einheitlicher Look (Wunsch von Markus, gilt immer)
Das gesamte Spiel hat einen einheitlichen Look. Keine Mission darf herausstechen. Wird in einer Mission etwas an Look, Licht, Geräuschen oder Bedienung verbessert, wird es in alle Missionen übertragen, zu denen es passt, und dort geprüft. Gemeinsame Bausteine liegen in `shared/` und werden von dort in jede Mission übernommen.

## Bewährte Bausteine
- **Comics:** Modul `COMIC` zwischen `/*COMX-BEGIN*/` und `/*COMX-END*/` (Quelle: `comic_core.js`), Daten in `COMX = { dir, st }`. Seiten 1280×896, gerendert mit den Spielfiguren in 1400×980 und dann mit dem Comic-Filter (Tusche-Linien, Rasterpunkte, Tonstufen). Erzähltext als Kästchen (Schreibmaschine), Sprechblasen klein mit Spitze zum Kopf der sprechenden Figur, als abgerundete Blase (`border-radius:2.4em/2em`), damit keine Textzeile an den Rand stößt. Figuren im unteren Bilddrittel, oben Platz für Text. Text darf nie Gesichter verdecken. Kennzeichnung „Szenario · so nicht passiert“ nur bei erfundenen Szenen.
- **Tragen:** Getragenes sitzt zwischen den Händen (`carryGrip`/`gripReg` aus Subotica): Arme vor, leicht nach innen, Gegenstand an der Mitte der Hände. Nie einen Kasten einfach vor den Bauch hängen.
- **Look (wie Nepal und Donbas):** keine sRGB-Ausgabe, ACES mit Belichtung 1,25, leichte Vignette. Flächenrauschen-Shader (`NOISE`/`onBeforeCompile` aus Nepal) auf allen Lambert-Materialien. Schlichte Farben statt körniger Canvas-Texturen. Himmel als Farbverlauf-Kugel mit Sonnenschein und Wolken-Sprites. Gelände mit Eckpunktfarben und `noiseTex`, Wege dunkler eingefärbt. Berge oder Hügel am Horizont, Bäume und Grasbüschel instanziert.
- **Cockpit-Fahrt:** `shared/cockpit_kit.js` (`makeCockpit`), in jeder Mission mit Fahrzeug über „Ansicht“ (V). Kamera-Nahgrenze im Cockpit 0,1. Fahrzeugmodell im Cockpit ausblenden.
- **Geräusche:** `shared/ambience_kit.js` (`makeAmbience`) ergänzt die Töne jeder Mission um Umgebung passend zum Ort.
- **Kopftuch:** rahmt das Gesicht, liegt geschlossen um Hals und Schultern (Baustein in `figure(...scarf)`), nur dunkle Farben. Ausnahme mit Absicht (mit Markus abgestimmt): Kherson trägt das ukrainische Kopftuch, unter dem Kinn geknotet, Zipfel hinten.
- **Filmszenen:** Modul `FILM` (Letterbox, Titel, HUD aus).
- **Team folgt:** Abstand dreht mit der Blickrichtung des Spielers mit, Kollision auch im Stand, um Hindernisse herumgehen statt dagegen zu laufen.
- **Kamera:** nie in Wände, Fahrzeuge oder Regale. Bei engen Stellen über die Figur gehen statt hinein. Steht direkt hinter der Figur eine Wand oder ein Fahrzeug, geht die Kamera mit kurzem Abstand nach oben über die Figur, nicht über das Hindernis (sonst steckt sie im Dach oder Laderaum). In Räumen die Kamera innerhalb der Wände halten.

## Prüfliste vor jeder Übergabe
1. **Flüssig auf dem Handy:** höchstens etwa 700 Draw-Calls in der vollsten Szene, höchstens 4 Punktlichter, statische Geometrie zusammengefasst, Schatten und Regen auf Touch-Geräten sparsamer.
2. **Keine Sackgassen:** Jeder Gegenstand hat ein Ziel und einen Weg zurück (z. B. zurück in den Van). Das Ende einer Phase wird immer erreicht.
3. **Echte Entscheidungen:** Jede Wahl hat mindestens zwei Optionen, die man auch wählen kann.
4. **Nichts geht durch etwas durch:** Figuren, Wagen, Kamera und Türen gegen Wände, Regale, Fahrzeuge prüfen. Türen öffnen so weit, dass niemand hindurchläuft.
5. **Gegenstände richtig herum:** Griffe zum Spieler, Vorderseiten nach vorn. Getragenes immer mit `carryGrip` zwischen den Händen, in jeder Mission. Offene Laderäume innen ausgestattet (helle Wände, Boden, Regale), nie eine schwarze Fläche.
6. **Wege frei:** Keine Büsche, Steine oder Bäume auf Straßen und Wegen.
7. **Comics prüfen:** jede Seite als Bild ansehen. Text verdeckt kein Gesicht, Blasen-Spitzen zeigen auf die richtige Figur, kein Text ragt aus der Blase.
8. **Selbst prüfen, nicht Markus prüfen lassen.** Fehlerarten, die Markus einmal gemeldet hat, in allen Missionen suchen und beheben.
8a. **Unabhängiger Prüfer vor jeder Übergabe (Wunsch von Markus):** Ein eigener Agent, der die Änderungen nicht gebaut hat, spielt die geänderten Szenen auf dem nachgestellten Handy ab, sieht jede Szene als Bildschirmfoto an und meldet Fehler nach dieser Prüfliste. Erst nach seinem Bericht und dem Beheben der Funde an Markus übergeben.
8b. **Komplett durchspielen:** auf einem nachgestellten Handy im Querformat jede Szene mit Bildschirmfoto ansehen, nicht nur prüfen, ob der Code ohne Fehler läuft.
9. **Einheitlich:** Farbführung, Helligkeit, Vignette, Flächenmuster und Himmel wie in allen anderen Missionen. Böden ohne grobe bunte Pixelkörnung: Grundfarbe plus helles Rauschen wie in Nepal. Neue Verbesserungen in die übrigen Missionen übertragen.
10. **Inhalt:** keine Waffen und keine Gewalt, Spenden freiwillig ohne Spielvorteil, echte Namen nur mit Einverständnis, keine Gesichter echter Personen, nur das aktuelle 3MRT-Logo, Mobil-Knopf heißt „Aktion“.
