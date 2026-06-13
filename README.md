# 🦴 BARF Rechner

Eine einfache Web-App zur Berechnung der täglichen BARF-Ration (Biologisch
Artgerechtes Rohes Futter) für Hunde.

## Funktionen

- **Tagesration berechnen** anhand von Gewicht, Lebensphase, Aktivität und Ziel
  (Halten / Zunehmen / Abnehmen)
- **Zusammensetzung** der Ration nach gängigem 80/20-Modell
  (80 % tierische, 20 % pflanzliche Anteile) mit Mengen in Gramm
- **Hundeprofile speichern** im Browser (localStorage) – mehrere Hunde möglich
- Läuft komplett ohne Server oder Installation

## Nutzung

Öffne einfach die Datei `index.html` im Browser. Kein Build, keine
Abhängigkeiten.

Alternativ über einen lokalen Server:

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

## Berechnungsgrundlage

Die Tagesration wird als Prozentsatz des Körpergewichts geschätzt:

| Lebensphase            | Grundwert |
| ---------------------- | --------- |
| Welpe (2–4 Monate)     | 7,5 %     |
| Welpe (4–6 Monate)     | 5,5 %     |
| Junghund (6–12 Monate) | 3,5 %     |
| Erwachsen              | 2,5 %     |
| Senior                 | 2,0 %     |

Dieser Wert wird mit Faktoren für Aktivität (0,85 / 1,0 / 1,2) und Ziel
(0,85 / 1,0 / 1,15) angepasst.

### Zusammensetzung (Anteil an der Gesamtration)

| Komponente                | Anteil |
| ------------------------- | ------ |
| Muskelfleisch             | 40 %   |
| Pansen / Blättermagen     | 16 %   |
| Fleischige Knochen (RFK)  | 12 %   |
| Leber                     | 4 %    |
| Andere Innereien          | 8 %    |
| Gemüse                    | 15 %   |
| Obst                      | 5 %    |

## ⚠️ Hinweis

Die App liefert **Richtwerte**. Bei Welpen, Krankheit, Trächtigkeit oder
Unsicherheit bitte Rücksprache mit Tierarzt oder Ernährungsberater halten.
