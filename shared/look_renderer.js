/* Gemeinsamer Baustein: Farbführung für alle Musketiere Missionen.
   - keine sRGB-Ausgabe, keine sRGB-Texturen, Farben direkt als Hex (keine convertSRGBToLinear)
   - ACES-Tonwerte, Belichtung 1,25 (Innenräume mit hellen Wänden dürfen etwas niedriger, z. B. Izmir 1,12; Tageszeit-Wechsel wie in Nepal 1,08 bis 1,25)
   - leichte Vignette über dem Spielbild */
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.25;
(function () { var vg = document.createElement("div"); vg.id = "vign"; vg.setAttribute("aria-hidden", "true"); vg.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(14,18,30,.30) 100%)"; R.domElement.parentNode.insertBefore(vg, R.domElement.nextSibling); })();
