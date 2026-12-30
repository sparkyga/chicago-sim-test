# Chicago walk sim

A walkable, stylized 3D Chicago that runs in your browser on your own machine.
It covers Western Avenue to Lake Michigan and Irving Park Road to Oak Street,
including Oak Street Beach.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer. (Version 20 works from 20.19 on, version 21 does not.)
Nothing is installed outside this folder.

```bash
npm install
```

```bash
npm start
```

Your browser opens at http://localhost:5173. If that port is taken, set the environment variable `PORT` to another number. The map data is already in `public/data`.
Use a current Chrome, Edge, Firefox or Safari.

## Play it on a phone

The phone has to be on the same Wi-Fi as the computer.

```bash
npm run phone
```

This builds the sim, serves it on your home network and prints a QR code. Scan it with the
phone's camera. It stops when you press Ctrl+C. Nothing is put on the internet.

- If the computer asks whether Node may use the network, allow it for private networks.
- iPhones need iOS 16.4 or newer.
- "Add to Home Screen" in the phone's browser menu gives it an icon and more room. On an iPhone do
  that first and play from the icon: Safari can clear the progress of a page after a week without a
  visit, and the icon starts with its own.
- Progress belongs to the address in the browser. If the computer gets a new address in your network,
  the phone starts from nothing. A code from "Move to another device" in Settings brings it back.
- The phone keeps its own progress. Settings, "Move to another device" turns progress into a
  code you can send yourself.

## Put it on a website

```bash
npm run build
```

This makes the folder `dist`, about 160 MB of plain files. A visitor loads about 16 MB to start and the
rest while walking. Any web host can serve it from the top of a domain or subdomain, not from a
subfolder. There is no server part.
On Cloudflare Pages, connect the repository and set the build command to `npm run build` and the output
directory to `dist`.

- Everyone who has the address can play. Each browser keeps its own progress.
- The weather service is free for non-commercial use only. See [open-meteo.com/en/terms](https://open-meteo.com/en/terms).
- Keep the credit to OpenStreetMap on the map page. Its license asks for it.

## Controls

| Key | Action |
| --- | --- |
| W A S D | Walk, ride, steer |
| Mouse | Look |
| Shift | Run, or go faster |
| Space | Jump, brake, or climb |
| E | Use what is in front of you, get on or off |
| 1, 2, 3 | Bike, jetpack, boat |
| G | All vehicles |
| M | Map: search, teleport, routes, your own pins |
| J | Journal: quests, places, records |
| L | Change your look |
| T | Gestures: hold it and push the mouse, or tap it |
| V | First or third person |
| N | Daylight on or off |
| O | Settings |
| H, F | Horn, light |
| X | Auto-walk |
| Z | Zoom in |
| R | Get unstuck |
| K, P | Photo mode, hide the interface |
| C | Come down when flying |
| Esc | Menu with all controls |

A controller works too, also in the menus. The Controls page lists its buttons.
On a phone, the left thumb walks, the right side looks around, and buttons appear for whatever you
can do at the moment.

## Finding your way

- **Addresses:** Chicago numbers its streets from State and Madison, 800 to a mile. The numbers under the
  street sign, such as 2436 N, 912 W, say where you are on that grid, on the lake too.
- **The map** (M) understands places, corners such as "Clark and Belmont," addresses, and pairs of numbers.
  Set a waypoint and a route follows streets and paths, or the water if you are in a boat. Save pins with
  names and colors of your own; the ribbon beside the search lists them, with the last places you
  went to and the next train nearby. The ruler measures, the layers choose what both maps show.
- **Links:** "Copy this spot" makes a link that starts there. Any address works by hand, too: put
  `#2436N-912W` behind the address of the page.
- **Photo mode** (K) stops the world. Move the camera around, choose hour and weather for the picture,
  then press K again.
- **On screen**, in the settings, has five ready-made sets from everything to nothing, a switch for every
  part, the size, and how solid the boxes are.

## New in version 2

- **People** have bodies with joints and walk from recorded movement. Animals have joints too.
- **The city:** houses dressed one by one, trees by kind, yards, streets at their real width, landmarks after photos,
  bridges and underpasses you can use. Past the edge of the map it goes on to the horizon.
- **Light and weather:** clouds that drift with the real wind, a lake that changes with season and sky, wet streets, lamps, snow on the move.
- **More to play:** races on the water and in the air, more courts and fields, pickleball, beach volleyball, softball, fielding.
- **More to find:** about forty new quests and secrets. The journal lists those that are not secret.
- **Finding your way:** coordinates like the street signs, addresses, routes, pins, links to a spot, photo mode.
- **On screen:** choose what is shown, how large and how solid.
- **Music:** 35 songs with a journal of their own, and settings for how often they play.
- **Nobody gets stuck:** ladders, docks and climbing along the river and the harbors.

## Buildings after photographs

About 22,000 buildings follow photographs, landmark reports or public records. About 9,400 of them follow a street picture, a good part of the others records alone: how many storeys, which brick, which windows, how the roof ends. Several hundred schools, churches, park buildings, towers and corner houses also have their own entrances, towers and signs, and the parks their playgrounds, fields and fences. The rest of the city follows rules. [LOG.md](LOG.md) says for every part of the city what is guessed.

## What there is to do

You start at North Avenue Beach with a bike, a jetpack and a motorboat. New places, quests and small
games give XP. XP unlocks more vehicles and some clothes. The journal (J) keeps track of all of it.

- **Go inside:** Wrigley Field, the Music Box Theatre, Lincoln Park Zoo, the Conservatory, the Elks
  National Memorial, the North Avenue beach house, The Wieners Circle, and some doors that are on no list.
- **Ride the L:** the Red, Brown and Blue Lines, with trains on a timetable.
- **Quests:** about fifty, from a home run at Wrigley Field to a shift behind a hot dog counter. A quest
  that is a secret shows up as ??? until you have found it.
- **Races:** on the water and in the air, each with medals, your record and your own ghost beside you.
- **Ball games:** batting, softball and fielding, basketball with crates and Goat, tennis, pickleball,
  beach volleyball, bags. Each court and field has its own times, opponents and records.
- **Mini golf** with nine holes, and a driving range.
- **Skipping stones and fishing:** stand at the edge of any water, or in a boat. What bites depends
  on the water, the hour, the weather and the season. In winter there are holes in the ice of Diversey
  Harbor, and boards along the water invite you to a four-minute derby.
- **People:** the ones with a speech mark over their heads have something to say.
- **Animals:** the journal says where to look for those that live in the city, not counting the zoo.
- **Benches:** sit down. At some of them it is worth staying.
- **The North Side Echo:** a newspaper in coin boxes. It prints what you did, and now and then what you have not found.
- **Music:** 35 songs that come now and then, by place, hour and weather, and leave the city alone in between.
  The journal keeps the ones you have heard and says where the others wait. Settings has the rest: how loud, how often, or never.
- **Three empty slots** beside the XP bar want keys. That is all this file will tell you.

The time and the weather are Chicago's own. N switches to daylight, Settings has the rest: hour, weather and
season, how much of the interface is on the screen, coordinates, controls and picture quality.

Progress from version 1 is kept. Old records count.

## Tests

```bash
npm test
```

This checks the map data, then plays the game without drawing it: every teleport, every vehicle,
falls onto roofs, everyone you can talk to. It takes about half an hour on four cores; `node tests/sim/run.mjs races` runs one suite alone. The browser tests need a test
browser once, about 150 MB, which also stays inside this folder:

```bash
npm run test:browser:install
```

```bash
npm run test:browser
```

## Rebuild the map data

You only need this to change the data. It needs Python 3.11 to 3.14, about 18 GB of
free disk, and about 30 minutes. It downloads roughly 5 GB into `data/raw`. On Windows, run it inside WSL.
Ubuntu may need `sudo apt install python3-venv` first.

```bash
pipeline/build.sh
```

## Add to it

[docs/building.md](docs/building.md) explains how places, people, quests and games are made, and how to
film the trailer again. [music/README.md](music/README.md) explains how the soundtrack is written: scores in Python,
played by instruments made of numbers.

## What is wrong or approximate

See [LOG.md](LOG.md).

## Privacy

Progress and settings stay in your browser. While it runs, the sim asks four public services
for Chicago's weather, air quality, waves and Cubs scores. It sends them only the city's
coordinates.

## Data sources

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL 1.0
- Building footprints, neighborhoods, building permits and business licenses: City of Chicago Data Portal
- Wood or brick of homes: Cook County Assessor, Cook County Open Data
- Elevation and LiDAR: U.S. Geological Survey 3D Elevation Program, Cook County 2017; heights of houses up to 2022:
  Cook County survey of 2022
- Street photos looked at while drawing: Mapillary and KartaView contributors, CC BY-SA 4.0; none is part of the game.
- Outlines of new houses, playgrounds and lots: looked up in the aerial photos of Cook County, 2017 to 2025. No photo is part of the game
- Weather, air quality and waves: [Open-Meteo.com](https://open-meteo.com), CC BY 4.0, with the
  National Weather Service as a fallback
- Scores: MLB Stats API
- Instruments of the soundtrack: built after measurements of the Musical Instrument Samples of the University of Iowa
  Electronic Music Studios. No recording is part of the game
- Movement of people: Motion capture data from mocap.cs.cmu.edu, created with funding from NSF EIA-0196217.
