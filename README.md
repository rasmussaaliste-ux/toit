# T0iT

Mobiilisõbralik prototüüp söögikohtade pakkumiste võrdlemiseks. Hinnad, kalorid ja söögikohtade andmed on näitlikud.

Käivita hoidla kaustas kohalik veebiserver.

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Ava samas arvutis brauseris `http://localhost:3000`. Paigaldamist vajavaid sõltuvusi pole.

## Telefonis avamine

Ava rakendus telefonis HTTPS-aadressilt, näiteks pilvekeskkonna pordi 3000 HTTP-eelvaate kaudu. Androidis vali Chrome’i menüüst **Installi rakendus** või **Lisa avakuvale**. iPhone’is vali Safaris **Jaga → Lisa avakuvale**. Pärast esimest edukat laadimist saab näidispakkumisi sirvida ka internetiühenduseta.

## Tartu kaardi andmed

Kaart kasutab 2022. aasta seisuga OpenStreetMapi jalakäiguteede andmeid. Projekti lisatud andmestik on Tartu linnapiirkonnaga piiratud, ümardatud ja korduvate joonte võrra vähendatud. Andmed on saadaval ODbL litsentsi alusel. [OpenStreetMapi litsents](https://www.openstreetmap.org/copyright) · [Lähteandmestik](https://github.com/bryanvallejo16/shortest-walking-path-tartu/tree/61d9c6b1bf619cd040ab002f2c72d15ea0867327) · [Kohalik andmestik](tartu-walk-network.js)

Kaardimärgid on ligikaudsed. Söögikohtade praeguseid lahtiolekuaegu kaart ei kontrolli. Kaarditeek Leaflet 1.9.4 on kaasas BSD-2-Clause litsentsi alusel. [Leafleti litsents](vendor/leaflet/LICENSE)
