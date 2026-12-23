# Gassenplan – Versionen

Die aktuelle Version steht in `quelle/gassenplan.html` (`APP_VERSION`) und wird beim Start der App
kurz eingeblendet. Ab 3.00 wie bei Jarvis: jede Änderung zählt um 0,01 weiter (3.01, 3.02 …),
große Umbauten springen auf die nächste ganze Zahl.

Sicherungen: Für jede Version gibt es einen Zweig `backup-<Version>` (z. B. `backup-2.3`) mit genau diesem Stand. Zum Zurücksetzen wird `main` auf diesen Stand gebracht.

## 3.16 · Alpha · 23.12.2026
- Zwei neue Plätze links über Gasse 31: Puffer 1 (direkt über 31) und Puffer 2 (darüber), gleich dick wie die Gassen, gestreift, Schild P1/P2; eintragen, umlagern und suchen wie bei Gassen. Zählung der Gassen unverändert
- Einstellungen zusätzlich im runden Menü (≡); links oben steht der Knopf jetzt vor der Farberklärung, damit er auf kleinen Handys sichtbar bleibt

## 3.15 · Alpha · 14.12.2026
- Suche: Treffer nur noch, wenn Charge oder Modell mit dem Eingetippten beginnt („342“ findet 34226, nicht mehr 33426)

## 3.14 · Alpha · 11.12.2026
- Suche: Hinweis „Sortiert nach Charge: kleinste oben, größte unten“ über den Ergebnissen
- Gasse 19 und 20 enden auf jedem Handy ganz unten auf einer Linie (auch wenn der Plan verkleinert ist)
- Suche: Knopf „Fertig“ bleibt bei langen Trefferlisten unten sichtbar

## 3.13 · Alpha · 11.12.2026
- Weniger Fehltipps: freie Zwischenplätze („+“) ohne vergrößerte Tippfläche, belegte Zwischenplätze nur so breit wie ihr Inhalt, am äußeren Rand
- Angetippte Gasse leuchtet kurz gelb auf

## 3.12 · Alpha · 11.12.2026
- Suche: jede Charge eine eigene Zeile (sortiert, kleinste zuerst), rechts klein die übrigen Chargen derselben Gasse
- Suchfeld: doppeltes × entfernt (nur noch das eigene zum Leeren)

## 3.11 · Alpha · 11.12.2026
- Suchergebnisse nach Charge sortiert, kleinste zuerst (erst nach Jahr, dann nach Nummer); Chargen je Treffer ebenfalls aufsteigend

## 3.10 · Alpha · 11.12.2026
- Charge-Vorschläge beachten den Aufbau: die ersten 3 Ziffern zählen weiter, die letzten 2 sind das laufende Jahr (2026 → …26); nur Chargen des laufenden Jahres zählen
- Nach dem Eintragen per Tastatur erscheinen die Vorschläge sofort wieder (blieben vorher unsichtbar bis zum nächsten Tippen)

## 3.09 · Alpha · 11.12.2026
- Startbild nennt wieder den Entwickler: Kadir Atak

## 3.08 · Alpha · 11.12.2026
- Erster Raum heißt jetzt „Hauptansicht“, Beispieldaten neutral

## 3.07 · Alpha · 10.12.2026
- Vorschläge beim Eintragen: die nächsten drei fortlaufenden Chargen nach der letzten Charge des Modells (noch nicht eingetragene Nummern), fest unter dem Feld, auch ohne Tastatur antippbar
- Das Fenster springt durch die Vorschläge nicht mehr (fester Platz)

## 3.06 · Alpha · 10.12.2026
- Umlagern: Modell samt Chargen per „Verschieben“ in eine andere Gasse (oder mittig) bringen
- „Rückgängig“ nach Löschen, Charge löschen und Verschieben (5 Sekunden)
- Vorschläge beim Tippen der Charge (zuletzt auf diesem Handy eingetragen, gleiche Modelle im Plan)
- Charge mit anderem Format als 5 Ziffern: Rückfrage, „Trotzdem eintragen“ möglich
- Hinweis oben, wenn seit 15 Minuten kein Abgleich geklappt hat
- Freier Zwischenplatz („+“) leichter zu treffen; im Querformat Hinweis „Bitte Handy hochkant halten“
- Stil-Zettel mit festen Werten fürs Aussehen (docs/STIL.md)

## 3.05 · Alpha · 10.12.2026
- Fehler behoben: Schnelles Doppeltippen auf „Entfernen“ oder eine Charge hat sofort gelöscht, ohne dass man „Wirklich entfernen?“ sehen konnte

## 3.04 · Alpha · 10.12.2026
- Fehler behoben: Am iPhone lag die Tastatur über dem Eingabefeld (Charge, neues Modell, Schlüssel), man sah nicht, was man tippt. Die Fenster rutschen jetzt über die Tastatur und werden beim Tippen kompakter

## 3.03 · Alpha · 10.12.2026
- Charge löschen geht wieder jederzeit, auch die letzte eines Modells (Sperre aus 3.02 auf Wunsch entfernt). Eintragen weiterhin nur mit Charge

## 3.02 · Alpha · 10.12.2026
- Fehler behoben: Beim Eintragen einer Charge ging das Feld manchmal zu bzw. man musste ein zweites Mal tippen (passierte, wenn ein anderes Handy gleichzeitig etwas eingetragen hatte)
- Ein Modell kann nur noch zusammen mit einer Charge gestellt werden; leer oder nur Leerzeichen gilt nicht („Bitte Charge eintragen“)
- Die letzte Charge eines Modells lässt sich nicht einzeln löschen
- Ältere Einträge ohne Charge bleiben erhalten und sind als „Charge fehlt“ markiert

## 3.01 · Alpha · 27.11.2026
- Plan nutzt die ganze Bildschirmbreite des Handys (vorher breite leere Ränder links und rechts). Muss er verkleinert werden, wird er vorher entsprechend breiter gelegt: weniger Zeilenumbrüche, größere Schrift

## 3.00 · Alpha · 26.10.2026
- Ganzer Plan auf einer Seite ohne Wischen, Gassenbreite wie bisher
- Einträge blau umrandet, Zwischenplätze grau, ruhigeres Aussehen
- Name, Suche und Einstellungen oben links, verschiebbarer Knopf zum Wechseln der Räume (Hauptansicht, Versand Mechanik, Versand Fort-Knox)
- „Was ist neu“ muss gelesen und bestätigt werden; offene Apps laden neue Fassungen selbst

## 2.8 · Alpha · 26.10.2026
- Updates werden zuverlässiger geladen

## 2.7 · Alpha · 15.10.2026
- Datenschutzhinweise gekürzt

## 2.6 · Alpha · 15.10.2026
- Datenschutzhinweise in den Einstellungen
- Protokolleinträge werden nach 90 Tagen gelöscht

## 2.5 · Alpha · 13.10.2026
- Interne Verbesserungen, ohne Hinweisfenster

## 2.4 · Alpha · 13.10.2026
- Interne Verbesserungen für den Verantwortlichen

## 2.3 · Alpha · 13.10.2026
- Neue Auswahl „Belegt“: Gasse oder Zwischenplatz als besetzt markieren, ohne Modell und Charge
- „Belegt“ als Filter-Knopf oben und in der Übersicht
- Fenster „Was ist neu“: erscheint bei jedem Öffnen, bis man es mit X oder „Verstanden“ schließt;
  die Texte stehen in `quelle/gassenplan.html` unter `WHATS_NEW` und werden bei jeder Version angepasst

## 2.2 · Alpha · 12.10.2026
- Startbild nennt den Entwickler: Kadir Atak

## 2.1 · Alpha · 12.10.2026
- Mehr Abstand zwischen Zwischenplätzen und den Einträgen der Gassen daneben
- Versionsanzeige: Startbild beim Öffnen, kleine Angabe unter dem Plan und in den Einstellungen

## 2.0 · Alpha · 12.10.2026
- Neues Erscheinungsbild: Kopfleiste mit Live-Status, Regale als Karten, Übersicht vorne links
- Einstellungen und Hilfe in eigenem Fenster
- Animationen: Einblenden beim Start, neue Einträge, aufleuchtende Gassen bei Änderungen

## 1.x · Aufbau · 12.10.2026 (nachträglich zusammengefasst)
- 1.9 Zwischenplätze blau, Schild abgesetzt von der Gassennummer, flachere Gassen
- 1.8 Modelle und Chargen werden nie abgeschnitten, alle Gassen gleich dick
- 1.7 Einheitliche Schriftgrößen, ruhigere Zwischenplätze
- 1.6 Gassen schmaler, Eingang bei Gasse 19/20
- 1.5 Gemeinsamer Speicher für alle Handys über GitHub
- 1.4 Home-Bildschirm-App unter g8ty6c6mj8-wq.github.io, läuft ohne Internet
- 1.3 Zwischenplätze für Gitterboxen mittig auf zwei Gassen
- 1.2 Chargen direkt im Plan sichtbar
- 1.1 Modelle und Chargen eintragen, Suche
- 1.0 Gassenplan mit 31 Gassen
