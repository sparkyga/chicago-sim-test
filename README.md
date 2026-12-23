# Chicago walk sim

A walkable, stylized 3D Chicago that runs in your browser on your own machine.
It covers Western Avenue to Lake Michigan and Irving Park Road to Oak Street,
including Oak Street Beach.

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer. Nothing is installed outside this folder.

```bash
npm install
```

```bash
npm start
```

Your browser opens at http://localhost:5173. The map data is already in `public/data`.

## Controls

| Key | Action |
| --- | --- |
| W A S D | Walk |
| Mouse | Look. Arrow left and right also turn |
| Shift | Run |
| Space | Jump |
| F3 or ` | Position and chunk readout |
| Esc | Release the mouse |

## Tests

```bash
npm test
```

This checks the map data. The browser tests need Playwright and a running `npm start`:

```bash
npm run test:browser
```

## Rebuild the map data

You only need this to change the data. It needs Python 3.11 or newer, about 10 GB of
free disk, and about 10 minutes. It downloads roughly 3 GB into `data/raw`.

```bash
pipeline/build.sh
```

## What is wrong or approximate

See [LOG.md](LOG.md).

## Data sources

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL 1.0
- Building footprints: City of Chicago Data Portal
- Elevation and LiDAR: U.S. Geological Survey 3D Elevation Program, Cook County 2017
