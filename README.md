# NEXUS – Mission Unbekannt

[Expedition starten](https://wolff-lab.github.io/Kopfrechnen-Dezimalzahlen/) · [Früherer Prototyp](prototype.html)

Erkunde mit NOVA einen fremden Planeten. Entschlüssele die Forschungsstation, sichere den Kristall, überquere die Schlucht und erkunde die schwebenden Inseln. Überliste den Wächter und setze den Reaktorturm wieder in Gang. Mit drei Modulen kannst du die Samenbank im NEXUS-Kern retten.

## Spielen

- Mit WASD oder den Pfeiltasten laufen, mit gedrückter Maustaste die Kamera drehen. E für Aktionen, Leertaste zum Springen und Umschalt zum Rennen.
- Auf dem Touchscreen mit dem Joystick laufen, über die Landschaft wischen und die Aktion antippen.
- Auf dem Startbildschirm zeigt die drehbare Vorschau jede Änderung der Figur. Beim Fortsetzen werden Aussehen und Rufname übernommen, der Fortschritt bleibt bestehen.
- Am Einsatzort das gold leuchtende Symbol in der Ausrüstungsleiste antippen oder mit E die Auswahl öffnen. An der Höhle zuerst den Schild aktivieren, dann das Schwert einsetzen.
- NOVA anklicken oder N drücken. Mit H, M, der Minikarte oder dem Hilfeknopf öffnest du die Übersicht. Der goldene Pfeil berücksichtigt Gebäude und zeigt dir auch den Weg zur richtigen Flugplattform.
- Drei richtige Antworten öffnen die Kapsel. Weitere drei pro Gegenstand schalten die sechs Ausrüstungsstücke in frei wählbarer Reihenfolge frei. Beide Replikatoren bieten alle Gegenstände an.
- Die vier Grundrechenarten wechseln in gemischten Vierergruppen. Pro Rechenart steigt das Niveau nach vier schnellen oder sechs fehlerfreien Lösungen in Folge. Wiederholte Schwierigkeiten senken das Niveau. Du hast unbegrenzt Zeit. Nach einem Fehler gibt es eine Hilfe und einen zweiten Versuch. Richtige Lösungen bleiben erhalten.
- In der Flucht mit A/D, Links/Rechts oder den Bildschirmtasten die Spur wechseln. Der Schild fängt zwei Treffer ab. Optional führt die Karte zum Geheimversteck. Der NOVA-Scanner und der Zeichencode öffnen dort die Kiste mit dem goldenen Stern. Er verstärkt den Schild auf drei Treffer. Auch nach dem Sieg kannst du den Stern holen und die Flucht erneut spielen. Du kannst direkt mit mehr Zeit starten oder die Flucht erneut versuchen.
- Nach dem Abflug erscheint die Auswertung mit „Ende der Hauptmission“. Das Geheimversteck ist freiwillig.

## Technik

Statisches HTML, CSS und JavaScript mit Three.js (MIT, siehe [Lizenz](vendor/THREE-LICENSE.txt)). Bei fehlendem WebGL 2 gibt es einen vereinfachten Canvas-Modus. NOVAs Sprachausgabe hängt von den installierten Stimmen und den Browsereinstellungen ab. Der Ton lässt sich im Spiel umschalten.

Rufname, Figur und Fortschritt werden im lokalen Browserspeicher unter nexus-expedition-1 abgelegt, getrennt vom Prototyp. Auf gemeinsam genutzten Geräten einen Fantasienamen wählen und pro Person eine neue Expedition starten. Beim Neustart wird nach Bestätigung der letzte Spielstand ersetzt.

Zum lokalen Start im Projektordner `python3 -m http.server 8000` ausführen und localhost auf Port 8000 öffnen. Mit `node checks.mjs` (Node 22.12 oder neuer) lassen sich Aufgabengenerator, Anpassung und die Wegführung prüfen.
