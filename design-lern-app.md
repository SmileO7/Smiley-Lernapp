# Lern-App – Entwurf

Stand: 2026-12-16 · Status: umgesetzt und live unter https://smiley-lernapp.web.app

## Wozu
Eine interaktive Lern-App, in der man **selbst Themen anlegt und mit Inhalten füllt**.
Erstes Thema: **Kurvendiskussion** (Nullstellen, Extrema, Wendepunkte usw.).
Geübt wird aktiv: Fragen beantworten und Rechnungen selbst aufschreiben, danach mit einer Musterlösung vergleichen.

## Ziele
- Eigene Themen erstellen, bearbeiten, löschen – ohne Programmieren.
- Zu jedem Thema Aufgaben anlegen: Frage, Typ (Frage oder Rechnung), Musterlösung.
- Üben-Modus: Aufgabe sehen → Antwort/Rechnung per **Tastatur** tippen → Musterlösung aufdecken → selbst bewerten.
- Formeln sauber darstellen (x², Brüche, Wurzeln).
- Läuft am **Computer und am Handy** im Browser, gleicher Stand auf beiden (Sync).

## Nicht-Ziele (vorerst)
- Keine automatische Prüfung der Rechnung durch die App.
- Keine Handschrift-Eingabe.
- Keine weiteren Nutzer, kein Teilen von Themen.

## Muss vermieden werden
- Eine App, die so fest auf Mathe zugeschnitten ist, dass andere Themen nicht gehen.
- Eigene Inhalte, die verloren gehen, wenn man das Gerät wechselt.

## Ansätze, die wir betrachtet haben
| Ansatz | Vor-/Nachteil | Entscheidung |
|---|---|---|
| A: Einzelne HTML-Seite, Daten im Browser | Schnell, aber kein Sync | verworfen (Sync ist wichtig) |
| B: Richtige App mit Framework | Sauber, wächst gut, mehr Setup | **gewählt** |
| C: Mit Server, Datenbank, Login | Sync auf allen Geräten, mehr Aufwand | **gewählt** |

## Entscheidungen
Von dir: Web-App mit Sync (B+C), Eingabe per Tastatur, Musterlösung zum Vergleichen, erstmal nur du als Nutzer.

Meine Vorschläge (änderbar):
- **React + Vite** für die Oberfläche, mobilfreundlich.
- **Firebase** für Login (Authentication), Datenbank (Firestore, Standort Frankfurt) und Sync (kostenloser Tarif). Ursprünglich war Supabase vorgesehen, geändert auf Wunsch.
- **KaTeX** für die Formeldarstellung.
- **Firebase Hosting**, damit du die App per Link öffnest.
- **Eigene Bewertung nach dem Aufdecken** („Richtig" / „Nochmal"), damit die App deinen Fortschritt speichern kann.
- **Einfacher Login** (E-Mail), damit deine Daten privat bleiben, auch wenn du allein bist.

## Datenmodell (grob)
- Thema: Name, Beschreibung
- Aufgabe: gehört zu einem Thema, Typ (Frage / Rechnung), Aufgabentext, Musterlösung (beide mit Formeln)
- Versuch: welche Aufgabe, wann, „Richtig" oder „Nochmal"

## Reihenfolge, in kleinen Schritten
1. Projekt aufsetzen, leere App läuft lokal.
2. Themen anlegen/ändern/löschen (erstmal lokal).
3. Aufgaben anlegen mit Formel-Anzeige.
4. Üben-Modus mit Aufdecken und Bewerten.
5. Login und Sync mit Firebase (du legst dafür das Projekt in der Firebase-Konsole an). Die Zugriffsregeln stehen in `firestore.rules`: jeder sieht nur seinen eigenen Bereich `users/<ID>`.
6. Veröffentlichen mit `npm run build` und `firebase deploy --only hosting`, am Handy testen.
7. Erstes Thema „Kurvendiskussion" mit Aufgaben füllen.

## Offen für später
Wiederholungs-Rhythmus, automatische Prüfung durch Claude, Export. Schon umgesetzt: Fortschrittsanzeige, Import von Inhalten, Formel-Schnellknöpfe, Dunkelmodus.
