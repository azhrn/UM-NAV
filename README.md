# UM-NAV

A mobile-first pilot for Block B, Floor 1. Open site/index.html in a browser to try it. No installation or build is required. The SVG is a schematic redrawn from the supplied senior’s map. Marker positions identify areas, and doors, distances and routes have not been surveyed.

## Put the files on GitHub

1. Extract this ZIP. Inside you will see site/, README.md and netlify.toml.
2. Visit https://github.com/new and create a repository named faculty-wayfinder. Leave the initialization options empty.
3. On the empty repository page choose “uploading an existing file”. Drag site/ and both root files onto the upload area from your file manager. Commit the changes.
4. At the top of the repository you should see site/, README.md and netlify.toml. Open site/ to check that index.html is directly inside it.

## Publish with Netlify

1. In the Netlify dashboard choose Add new project, then Import an existing project. Choose GitHub and authorize access to this repository.
2. Select faculty-wayfinder and the branch you committed to (normally main). Leave the base directory and build command empty. The included netlify.toml sets the publish directory to site.
3. Deploy and open the assigned Netlify URL on your phone. Search for DK1, select the result, tap Copy link and open the copied URL in another tab. It should open on the same room. Search for MM next and check that all three labs appear.
4. Commit later edits to the connected production branch to redeploy. The map reference was provided by a senior. Confirm the room labels and attribution with them before distributing the link.

## Edit and expand

- site/places.js contains the floor registry and searchable directory. IDs appear in shared links, so keep existing IDs stable. Coordinates are relative to the top-left corner of the SVG viewBox.
- site/maps/block-b-1.svg contains the visible floor geometry and labels. When a room moves or gets renamed, update its directory entry and map label together.
- Add a floor by saving its SVG under site/maps/, adding its id, name, map, width and height to floors, and appending its entries to places, e.g. places.push({id:'a1-example',floor:'a1',code:'EX',name:'Example Room',x:100,y:150}). Replace the example with verified room details. Search covers all registered places and opens the matching floor.
- Two areas on the source both say Lecturer Rooms. The directory distinguishes them by position on the image. Stair labels follow the same convention.
- The zoom controls adjust the floor map. Swipe to pan a zoomed map. Fit floor restores the overview. The app uses no external fonts, scripts or map services.

Official guides: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository and https://docs.netlify.com/start/quickstarts/deploy-from-repository/

## Location QR pilot

The pilot accepts the example checkpoint codes `b1-main` (Main Entrance) and `b1-block-a` (Exit to Block A). To make a sign scannable with a phone’s regular camera, encode the deployed site URL with a checkpoint parameter, for example `https://YOUR-SITE.netlify.app/?checkpoint=b1-main`. Opening that link sets the starting point, then the visitor can select a room. Print the checkpoint code below the QR so visitors can also enter it from **Scan location QR**.

In-app scanning needs camera permission, a secure context such as HTTPS or localhost, and a browser with QR support through `BarcodeDetector`. Visitors can use the printed code or their phone camera when in-app scanning is unavailable. A scan records a fixed checkpoint and scanning again updates it.

Select MM5 and set the starting point to `b1-main` to preview the dotted path. The path is illustrative and needs on-site verification before use as walking directions. Other checkpoint and destination pairs show the map markers where applicable and explain that a route preview is unavailable.

## Six-floor migration validation

The six existing SVG exports are retained: direct vector comparison with the newer
blueprints found the same room geometry after per-floor translation (with additional
title paths and small stroke/export differences in the newer exports). Marker coordinates
remain in the current individual SVG viewBoxes.

The routing MVP supports both main entrances and the 28 priority destinations. Search
and browsing still include the broader directory. The inter-block bridge is connected
only between Block A Floor 1 and Block B Floor 2. Room approaches are manually estimated
corridor-side locations, not surveyed doors. Do not treat the resulting routes as verified
walking instructions until the faculty has walked them. Other room routes are unavailable
rather than drawn automatically through walls.

Run `node tests/navigation.test.cjs` (Node.js required). This checks all six SVG viewBoxes,
room codes and search aliases, 56 entrance-to-destination and 756 room-to-room paths,
graph coordinate bounds, and the bridge floor connection. It does not verify on-site
door positions, corridor access, accessibility, or Netlify preview deployment.
