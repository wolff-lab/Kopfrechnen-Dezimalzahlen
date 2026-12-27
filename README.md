# Nexus Mission

[Expedition starten](https://wolff-lab.github.io/Kopfrechnen-Dezimalzahlen/) · [Früherer Prototyp](prototype.html)

Erkunde mit NOVA einen fremden Planeten. Entschlüssele die Forschungsstation, sichere den Kristall, überquere die Schlucht und erkunde die schwebenden Inseln. Überliste den Wächter und setze den Reaktorturm wieder in Gang. Mit drei Modulen kannst du die Samenbank im NEXUS-Kern retten.

## Spielen

- Mit WASD oder den Pfeiltasten laufen, mit gedrückter Maustaste die Kamera drehen. E für Aktionen, Leertaste zum Springen und Umschalt zum Rennen.
- Auf dem Touchscreen mit dem Joystick laufen, über die Landschaft wischen und die Aktion antippen.
- Auf dem Startbildschirm zeigt die drehbare Vorschau jede Änderung der Figur. Beim Fortsetzen werden Aussehen und Rufname übernommen, der Fortschritt bleibt bestehen.
- Felsen, Stämme, Kristalle, Poller, Maschinen und Wände sind feste Hindernisse. Auch beim Sprinten und Springen musst du um sie herum. Nach dem Öffnen kannst du durch die Tür der Forschungsstation und durch den Höhleneingang gehen. Karte und Wegweiser berücksichtigen die Hindernisse.
- Am Einsatzort das gold leuchtende Symbol in der Ausrüstungsleiste antippen oder mit E die Auswahl öffnen. An der Höhle zuerst den Schild aktivieren, dann das Schwert einsetzen.
- NOVA anklicken oder N drücken. Mit H, M, der Minikarte oder dem Hilfeknopf öffnest du die Übersicht. Der goldene Pfeil berücksichtigt Gebäude und zeigt dir auch den Weg zur richtigen Flugplattform.
- Drei richtige Antworten öffnen die Kapsel. An den Replikatoren bekommst du nur den Schlüssel und den Schutzschild. Für jedes Item brauchst du drei richtige Lösungen.
- Gehe nach dem Öffnen der Forschungsstation zum Energieschwert vor dem Pult. Hinter dem Gitter der Kristallhöhle wartet das Jetpack. Goldene Ringe markieren die Funde.
- Auf der höchsten Insel findest du den NOVA-Scanner. Wenn du ihn später aktivieren möchtest, bringt NOVA ihn zum Inselhafen.
- Mit dem Scanner im Gepäck kannst du die Patrouille mit Scanner oder Schwert überwinden. Löse dann das Lichtschloss des Roboterwächters, um die Energiezelle freizugeben. Ein Tastendruck schaltet ein Feld und seine waagerechten und senkrechten Nachbarn um. Alle neun müssen leuchten. NOVA bietet Tipps an. Dein Fortschritt bleibt beim Verlassen gespeichert.
- Die vier Grundrechenarten wechseln in gemischten Vierergruppen. Pro Rechenart steigt das Niveau nach vier schnellen oder sechs fehlerfreien Lösungen in Folge. Wiederholte Schwierigkeiten senken das Niveau. Du hast unbegrenzt Zeit. Nach einem Fehler gibt es eine Hilfe und einen zweiten Versuch. Richtige Lösungen bleiben erhalten.
- Nach jeder Station feiert NOVA deinen Erfolg mit einem persönlichen Lob, einer Animation und einem kurzen Erfolgston. Bei aktiviertem Ton und verfügbarer Sprachausgabe liest NOVA das Lob vor.
- Beim Fluchtflug mit A/D, Links/Rechts oder den Bildschirmtasten die Spur wechseln. Der Countdown startet erst beim Abheben. Im schnellen Flug (13 Sekunden) den Turbo rechtzeitig per Leertaste oder Knopfdruck zünden. Er hält drei Sekunden und ist einmal pro Flug verfügbar. Mit mehr Zeit (18 Sekunden) ist das Ziel auch ohne Turbo erreichbar.
- Beim ersten Start ist der Schild voll. Für jeden weiteren Flug nach einem Sieg oder einem Fehlversuch drei Aufgaben richtig lösen. Wer mit Schild fliegen will, löst danach drei weitere Aufgaben. Eine Ladung gilt für einen Flug und fängt zwei Treffer ab. Ohne Ladung beendet der erste Treffer den Flug.
- Optional führt die Karte zum Geheimversteck. Der NOVA-Scanner und der Zeichencode öffnen dort die Kiste mit dem goldenen Stern. Er verstärkt den geladenen Schild auf drei Treffer. Auch nach dem Sieg kannst du den Stern holen. Den Abflugfilm kannst du jederzeit über die Auswertung erneut ansehen.
- Nach dem Abflug erscheint die Auswertung mit „Ende der Hauptmission“. Das Geheimversteck ist freiwillig.

## Technik

Statisches HTML, CSS und JavaScript mit Three.js (MIT, siehe [Lizenz](vendor/THREE-LICENSE.txt)). Die Landschaft wird lokal aus einem gemeinsamen Geländeplan erzeugt. Er steuert auch die Kollisionen und die Routen auf beiden Seiten der Schlucht. Bei fehlendem WebGL 2 gibt es einen vereinfachten Canvas-Modus. NOVAs Sprachausgabe hängt von den installierten Stimmen und den Browsereinstellungen ab. Der Ton lässt sich im Spiel umschalten.

Rufname, Figur und Fortschritt werden im lokalen Browserspeicher unter nexus-expedition-1 abgelegt, getrennt vom Prototyp. Auf gemeinsam genutzten Geräten einen Fantasienamen wählen und pro Person eine neue Expedition starten. Beim Neustart wird nach Bestätigung der letzte Spielstand ersetzt.

Zum lokalen Start im Projektordner `python3 -m http.server 8000` ausführen und localhost auf Port 8000 öffnen. Mit `node checks.mjs` (Node 22.12 oder neuer) lassen sich Aufgabengenerator, Anpassung, Wegführung und Flugregeln prüfen.
