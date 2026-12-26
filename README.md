# Wetter-Karte für Home Assistant

5-Tage-Vorhersage mit Min-/Max-Temperatur und Regenmenge, eigenen Sensoren und Regensensor.

![Vorschau der Wetter-Karte](vorschau.png)

Stil `sky`, das Bild über die ganze Karte:

![Vorschau im Stil sky](vorschau-sky.png)

## Installation

### Mit HACS

1. In Home Assistant **HACS** öffnen, oben rechts **⋮ → Benutzerdefinierte Repositories**.
2. `https://github.com/Lars-IdeenWelt/ha-wetter-karte` eintragen, Typ **Dashboard**, dann **Hinzufügen**.
3. **Wetter-Karte** in HACS suchen und herunterladen.
4. Browser neu laden, im Dashboard **Karte hinzufügen → Wetter-Karte** und die Sensoren auswählen.

HACS trägt die Ressource normalerweise selbst ein. Wer Dashboards per YAML verwaltet, ergänzt `/hacsfiles/ha-wetter-karte/wetter-karte.js` als Modul.

### Von Hand

1. `wetter-karte.js` nach `config/www/` kopieren (Ordner `www` bei Bedarf anlegen und Home Assistant danach einmal neu starten).
2. **Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen**
   URL `/local/wetter-karte.js`, Typ **JavaScript-Modul**. (Kein Menüpunkt „Ressourcen“? Im Benutzerprofil den erweiterten Modus einschalten.)
3. Browser neu laden und die Karte hinzufügen.

Nach einem Update von Hand die Zahl am Ende der Ressourcen-URL erhöhen, z. B. `/local/wetter-karte.js?v=2`, sonst zeigt der Browser die alte Version.

## Optionen

Alles ist im visuellen Editor einstellbar. Nur `entity` ist Pflicht.

```yaml
type: custom:wetter-karte
entity: weather.forecast_home              # liefert die 5-Tage-Vorhersage
name: Zuhause
display: all                               # all, collapsible, current oder forecast
style: standard                            # standard oder sky (Bild über die ganze Karte)
hide: [pressure, rain_probability]         # Werte ausblenden, siehe unten
forecast_height: 300                       # Höhe der Vorhersage in px (130 bis 500)
current_height: 220                        # Höhe des oberen Bereichs in px (130 bis 400)
temperature_sensor: sensor.aussentemperatur
rain_sensor: binary_sensor.regensensor
rain_threshold: 0                          # nur bei Sensoren mit Messwert
rain_amount_sensor: sensor.regen_heute
feels_like_sensor: sensor.gefuehlte_temperatur
humidity_sensor: sensor.luftfeuchte_aussen
wind_sensor: sensor.windgeschwindigkeit
brightness_sensor: sensor.helligkeit_aussen
brightness_max: 100000                     # Wert deines Sensors bei voller Sonne
pressure_sensor: sensor.luftdruck
```

Ohne eigenen Sensor (oder wenn er ausfällt) kommt der Wert von der Wetter-Entität.

## Regensensor

| Sensor | Verhalten |
| --- | --- |
| `binary_sensor` (an/aus) | „Es regnet seit 14:20“ oder „Trocken“ |
| Regenrate, z. B. mm/h | Regen, sobald der Wert über `rain_threshold` liegt, mit Messwert |
| Menge in mm | Wird als „Regen“ gezeigt. Eine Menge sagt nicht, ob es *gerade* regnet. |

Der Regensensor hat Vorrang vor dem Wetterdienst: Meldet er Regen, zeigt die Karte Regen, auch wenn der Dienst „bewölkt“ sagt, und umgekehrt. Ausnahme: Schnee, siehe unten.

## Helligkeit und Wind im Bild

**Helligkeit** (lx, W/m² oder %)
- Der Himmel wird dunkler, je weniger Licht der Sensor misst. Der Sensor bestimmt auch, ob Tag oder Nacht gezeigt wird.
- Aus Messwert und Sonnenstand (`sun.sun`) leitet die Karte sonnig, teils bewölkt oder bewölkt ab. Bei Regen, Schnee, Nebel und Gewitter sowie bei tief stehender Sonne (unter 8°) bleibt die Wetterlage unverändert.
- Zeigt die Karte bei Sonne „Bewölkt“, hängt der Sensor vermutlich schattig: `brightness_max` auf den höchsten Wert senken, den er an einem klaren Sommertag erreicht.

**Wind** (km/h, m/s, mph, kn, ft/s oder Bft)
- Ab etwa 15 km/h ziehen Windstreifen durchs Bild und das Symbol schwankt, mit mehr Wind schneller. Regen fällt schräger.
- Ab 40 km/h wechselt die Wetterlage auf „Windig“, sofern es trocken ist.
- Ohne eigenen Windsensor gilt der Wert des Wetterdienstes.

## Anzeige

| `display` | Karte zeigt |
| --- | --- |
| `all` | Aktuelles Wetter und Vorhersage (Standard) |
| `collapsible` | Aktuelles Wetter, die Vorhersage klappt per Antippen auf und zu. Beim Laden ist sie zugeklappt. |
| `current` | Nur aktuelles Wetter |
| `forecast` | Nur die 5-Tage-Vorhersage |

## Eigene Anordnung

Im Editor startet **Eigene Anordnung starten** einen Baukasten: Reihenfolge, Breite und Höhe jedes Bausteins sind einstellbar, eigene Sensoren kommen beliebig oft dazu.

- **Verschieben:** Baustein in der Vorschau ziehen, am Handy vorher kurz gedrückt halten. Die blaue Linie zeigt, wo er landet.
- **Größe ändern:** Baustein antippen und am blauen Punkt ziehen.
- **Tastatur:** Pfeiltasten verschieben, Umschalt + Pfeiltasten ändern die Größe, Escape bricht das Ziehen ab.

**Zurücksetzen** stellt die normale Ansicht wieder her.

```yaml
blocks:
  - type: title          # Name und Regen-Hinweis
    w: 6                 # Breite in Spalten, die Karte hat 6
    h: 1                 # Höhe in Zeilen zu je 38 px
  - type: temperature
    w: 4
    h: 3
  - type: icon
    w: 2
    h: 3
  - type: sensor         # eigener Sensor, beliebig oft
    entity: sensor.pool_temperatur
    name: Pool
    icon: mdi:pool
    w: 3
    h: 2
  - type: forecast
    h: 8
```

Weitere Bausteine: `moon`, `feels_like`, `humidity`, `wind`, `brightness`, `pressure`, `rain_amount` und `spacer` (leerer Abstand, beliebig oft).

- Ab Breite 2 und Höhe 3 zeigen eigene Sensoren und Messwerte mit eigenem Sensor den Verlauf der letzten 24 Stunden mit kleinstem und größtem Wert. `graph: false` schaltet ihn ab.
- Bausteine, die in eine Zeile passen, stehen nebeneinander.
- Im Stil `standard` liegt das Wetterbild hinter allem, was vor der Vorhersage steht. Im Stil `sky` liegt es hinter der ganzen Karte.
- Der Mond ist hier ein eigener Baustein. Tagsüber bleibt sein Platz leer.
- `current_height`, `forecast_height` und `hide` (außer `rain_probability`) gelten nur ohne eigene Anordnung. `display: forecast` ignoriert die Bausteine.

## Höhe

`forecast_height` und `current_height` legen die Höhe der beiden Bereiche fest, im Editor per Schieberegler. Bei wenig Platz verdichtet sich die Vorhersage: Unter etwa 270 px entfallen die Regenbalken, unter etwa 200 px auch Datum und Temperaturbalken. Temperaturen und Regenmenge bleiben immer sichtbar.

## Werte ausblenden

Unter `hide` stehen die Werte, die nicht erscheinen sollen: `feels_like`, `humidity`, `wind`, `brightness`, `pressure`, `rain_amount` und `rain_probability` (Vorhersage). Wind und Helligkeit bestimmen auch ausgeblendet das Bild.

## Schnee

Bei Schnee und Schneeregen fallen Flocken, mit mehr Wind schräger und schneller. Meldet der Regensensor Niederschlag bei 0 °C oder weniger, zeigt die Karte Schnee. Meldet der Wetterdienst Schnee und der Regensensor „trocken“, bleibt es bei Schnee, weil viele Regensensoren ihn nicht erkennen.

## Stil und Mond

- `style: standard` zeigt das Wetterbild nur im oberen Bereich, `style: sky` über die ganze Karte. Regen, Wind und Sterne laufen dann auch hinter der Vorhersage.
- Nachts steht der Mond in seiner aktuellen Phase mittig im Hintergrund, bei Wolken und Regen blasser (nicht bei `display: forecast`), auf der Südhalbkugel gespiegelt. Die Phase wird berechnet, ein Sensor ist nicht nötig. Ob der Mond gerade über dem Horizont steht, wird nicht berücksichtigt.

## Lizenz

[MIT](LICENSE)
