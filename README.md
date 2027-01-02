# UM-NAV — Faculty Indoor Navigation

UM-NAV is a mobile-first indoor wayfinding web application for the Faculty of Computer
Science and Information Technology (FSKTM), Universiti Malaya. It helps students and
visitors locate classrooms, laboratories, facilities and other places across Block A
and Block B, instead of relying on unfamiliar room names or asking for directions.

## Project objectives

- Make the faculty's six floor plans easy to explore on a phone.
- Let students search for a room or select it directly on an interactive map.
- Provide a route from the destination block's main entrance by default, with the
  option to choose a different starting point manually.
- Support both English and Bahasa Melayu, including map labels and route instructions.
- Preserve the faculty-approved floor plan geometry, while keeping the interface
  accessible in the original light theme or optional dark theme.

## Features

- Six floor maps: Ground, Floor 1 and Floor 2 for each block.
- Clickable room regions and labels, searchable room names and codes, and floor browsing.
- Automatic or manually selected starting point; no camera or physical checkpoints required.
- Interactive floor-by-floor directions with previous/next controls, connector markers,
  and a route-stage list.
- Room search above the map on mobile, with a collapsible section for the starting point and route details.
- Approximate multi-floor and inter-block routes for 28 priority destinations.
- Ground-floor passage between Blocks A and B when a route starts or ends on the ground floor.
  The upper-floor bridge remains available for routes between upper floors.
- Mouse-wheel, pinch and button zoom; drag to pan the map.
- English/Bahasa Melayu language switch and light/dark mode, with saved preferences.
- Shareable room links, without requiring a student login.

## How navigation works

UM-NAV uses a lightweight graph of corridor waypoints, room approaches, stairs, lifts
the ground-floor passage, and the bridge. Dijkstra's shortest-path algorithm finds a route between connected
locations. Map geometry is separate from the searchable room and route data, so the
application can be maintained without redrawing the approved floor plans.
Routes are displayed as consecutive floor stages, with the current stage highlighted
on the map and instructions for the next stairs, lift, passage or bridge connection.
Exact door placement and the ground crossing exit on Block B should be checked during a walkthrough.

The six original SVGs are preserved in `site/maps/`. Their outlined text was exported
as vector paths; generated `.geometry.svg` files retain the walls and symbols while
`site/map-data.js` supplies translated text, room markers and selectable hit regions
in the same viewBox. Larger areas can be selected directly; labels are used where
an open or ambiguous plan does not define a reliable enclosed room area.

## Technology and repository structure

UM-NAV is a static, client-side web application using HTML, CSS, JavaScript and SVG.
It does not require a backend, account, database or third-party mapping API.
Netlify serves the `site/` directory (configured in `netlify.toml`).

| Path | Purpose |
| --- | --- |
| `site/index.html` | App interface |
| `site/style.css` | Responsive styling and two themes |
| `site/app.js` | Search, interaction, route stages, mobile sheet and zoom |
| `site/places.js` | Floor registry and existing room and entrance IDs |
| `site/map-data.js` | Localized map labels and selectable room areas |
| `site/graph.js` | Route waypoints, connections and priority room approaches |
| `site/i18n.js` / `site/theme.js` | Language and theme preferences |
| `site/maps/` | Original and generated floor geometry |
| `scripts/map-labels.tsv` | Editable bilingual map label inventory |
| `scripts/build-map-data.py` | Regenerates the geometry and interactive map data |
| `tests/` | Automated navigation, theme and interaction regression checks |

For local development, serve `site/` with any static HTTP server.
Run `node tests/navigation.test.cjs`, `node tests/theme.test.cjs` and `node tests/interaction.test.cjs` from the
repository root (no npm dependencies required). Regenerating map data requires
Python with PyMuPDF, numpy, scipy and contourpy; see the generator script.

## Current scope and verification

The initial routing scope follows the project team's priority room list. Other
mapped rooms are selectable and searchable for orientation even if they do not yet
have a routable approach. Routing waypoints and room approaches are estimates from
the available floor plans, and door locations, accessible routes and walking distances
must be confirmed in person before use as definitive walking instructions.
The translated map labels and selectable regions should also be reviewed by the faculty.

The web app is not a real-time positioning system. Students confirm their starting
point themselves; the automatic origin is only an assumption, not a live location.

## Contributors and map credits

Developed collaboratively by the UM-NAV student project team. Original floor plans
are based on the faculty map blueprints and the team's verified six-floor SVG exports.
