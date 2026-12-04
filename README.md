# FPV Hjelpemidler

Norske kalkulatorer og verktøy for FPV-droner – med forklaring på hva hvert verktøy gjør og hvorfor du vil bruke det.
Alt kjører lokalt i nettleseren. Inspirert av verktøyene på [vtx.in.ua](https://vtx.in.ua/igen).

## Kalkulatorer
| Side | Hva den gjør |
|---|---|
| `kanalfordeling.html` | Finner video-kanaler med størst mulig avstand for 2–8 piloter, med sjekk av intermodulasjon |
| `harmoniske.html` | Viser hvilke video-kanaler som treffes av harmoniske fra kontroll-linken (868/915 MHz, 2,4 GHz …) |
| `antennekanaler.html` | Finner kanaler som passer innenfor frekvensområdet til en antenne |
| `dipol.html` | Lengde på dipol-antenne ↔ frekvens |
| `fresnel.html` | Fresnel-sone og jordkrumning |
| `rekkevidde.html` | Link-budsjett og anslått rekkevidde |

## Verktøy
| Side | Hva den gjør |
|---|---|
| `elrs.html` | Leser UID, Wi-Fi, versjon, target og layout fra ExpressLRS-firmware – fra fil eller direkte fra mottaker (Web Serial + esptool-js) |
| `bf-target.html` | Finner riktig Betaflight-target ved å sammenligne pinne-oppsett med Betaflights config-database |
| `bf-konverter.html` | Oversetter diff fra Betaflight 4.5 til 2025.12 (D-ledd, motor_idle m.m.) |
| `bf-rydd.html` | Fjerner valgte grupper av linjer fra en diff/dump |
| `bf-cli.html` | Betaflight CLI i nettleseren (Web Serial) |
| `osd-font.html` | MAX7456-fonteditor (.mcm) og oppstartslogo fra bilde |
| `vtx-tabell.html` | Lager `vtxtable`-kommandoer |
| `stl-step.html` | Konverterer STL til STEP-solid |

## Kilder og lisenser
- Target-databasen (`assets/bf-targets.json`) er generert fra [betaflight/config](https://github.com/betaflight/config).
- OSD-fontene i `assets/fonts/` er fra [betaflight-configurator](https://github.com/betaflight/betaflight-configurator) (GPL-3.0).
- ELRS-firmwareformatet følger `UnifiedConfiguration.py` i [ExpressLRS](https://github.com/ExpressLRS/ExpressLRS).
- Lesing fra ESP-brikker bruker [esptool-js](https://github.com/espressif/esptool-js), 3D-visning bruker [three.js](https://threejs.org) (lastes fra CDN).

Utregningene er teoretiske anslag. Følg gjeldende regler for frekvensbruk og sendereffekt.
