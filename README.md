<h1 align="center">Veyra Aviation</h1>

<p align="center">Open the window shade, look inside the A1 jet and follow five routes across a rotating globe.</p>

<p align="center"><a href="https://djordje3002.github.io/VeyraAviation/"><strong>Start the flight ↗</strong></a> &nbsp; · &nbsp; JavaScript · SVG · Canvas 2D</p>

[![Sunset over the clouds, the view through the Veyra window](horizon.webp)](https://djordje3002.github.io/VeyraAviation/)

[Aircraft](https://djordje3002.github.io/VeyraAviation/#aircraft) · [Cabin plan](https://djordje3002.github.io/VeyraAviation/#cabin) · [Routes](https://djordje3002.github.io/VeyraAviation/#world)

## From a window seat to a world map

Watch the roof of the aircraft as it settles into the overhead view. A moving mask aligns the fuselage with an SVG cabin plan. The route selector then switches to a Canvas globe, where the arrows on the boarding card bring each city pair into view.

## Take the tour

1. **Open the shade.** Watch the sunset come into view. Scroll slowly to move past the window frame. The sky drifts independently of the cabin.
2. **Meet the A1.** A black and gold business jet passes overhead and settles into a top view. Scroll back to reverse the movement.
3. **Look inside.** Keep scrolling or choose **View cabin plan**. A moving mask replaces the fuselage with a diagram of the cockpit, galley and three four-seat groups.
4. **Choose a route.** Drag the globe horizontally to rotate it. Use the arrows on the boarding card to cycle through five journeys and centre the next pair of cities.
5. **Plan a flight.** Edit the cities, departure date, guest count and preferences. Download a plain-text flight brief for your device.

The aircraft and itineraries are design concepts. The planner has no booking backend, sends no data and accepts no payments. The globe uses illustrative coastlines and city positions, so it should never be used for navigation.

## Exterior and cabin study

| A1 exterior | Twelve guest seats |
| :---: | :---: |
| <img src="a1.webp" width="360" alt="Top view of the black jet with gold trim"> | <img src="cabin.svg" width="320" alt="A1 floor plan showing three groups of four seats"> |

## Controls and accessibility

| Control | Behaviour |
| --- | --- |
| Wheel, trackpad, touch, Page Up or Page Down | Move through the sequence using the native scrollbar |
| The experience, Our aircraft, Your world | Jump to a chapter without scrolling through every scene |
| View cabin plan / View exterior | Switch between the two aircraft views |
| Previous / next route | Focus a new route and update the planner |
| Sound | Toggle filtered cabin ambience, initially off |
| Tab, Enter, Escape | Navigate controls, activate a button or dismiss the planner |

The phone layout moves the aircraft details below the jet and puts navigation inside a menu. When reduced motion is enabled, continuous camera movement is replaced by still chapter views. Ambient sound uses locally generated filtered noise and starts only after a click.

## Run locally

Clone the repository and open **index.html** in a recent browser. All runtime assets are included. No dependencies, API keys, build step or external font requests are needed.

```sh
git clone https://github.com/Djordje3002/VeyraAviation.git
cd VeyraAviation
python3 -m http.server 8000
```

Visit [localhost on port 8000](http://localhost:8000/). A local server is optional and makes it easy to test the site under HTTP.

## How it works

**Scroll choreography.** A sticky viewport sits inside a long document. A requestAnimationFrame loop eases toward the real scroll position using elapsed time. Smoothstep intervals control the window scale, cloud fade, aircraft approach, cabin reveal and globe entrance. The loop sleeps when scrolling settles.

**Window and cutaway.** Layered CSS gradients, masked rims and inset shadows form the illuminated window. Two opposing gradient masks align the exterior with a separately drawn SVG seating plan. The page never plays a recording of the animation.

**Globe.** Canvas samples simplified geographic polygons once, then projects the dots onto a sphere, culls the back hemisphere and draws the route arc. The globe stops rendering outside the last chapter. Device pixel density is capped to keep the canvas manageable.

## Project files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Sections, navigation, controls and native planner dialog |
| [flight.css](flight.css) | Window construction, typography, responsive layout and motion preferences |
| [flight.js](flight.js) | Scroll timeline, chapter links, route selection, itinerary export and sound |
| [globe.js](globe.js) | Globe projection, geographic outlines, city coordinates and pointer interaction |
| [cabin.svg](cabin.svg) and [emblem.svg](emblem.svg) | Vector cabin plan and Veyra insignia |
| [horizon.webp](horizon.webp) and [a1.webp](a1.webp) | Original AI-generated cloudscape and aircraft artwork, optimised for the web |
| [manrope.woff2](manrope.woff2) | Locally served Manrope typeface under the [SIL Open Font License](Manrope-LICENSE.txt) |
| [test.cjs](test.cjs) | Optional browser smoke test for desktop, mobile and reduced motion |

## Customise and verify

- Edit the route pairs and matching longitude/latitude entries together in **globe.js**.
- Adjust chapter destinations in **stops** and matching transition intervals in **render** in **flight.js**.
- Update the colours and frame dimensions in the opening block of **flight.css**.
- For automated checks, install Node.js and run the commands below from the project folder. The site itself does not require Node.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node test.cjs
```

The smoke test checks the aircraft transition, route selection, downloaded itinerary and return navigation. For visual review, also scroll through the transition in both directions in Safari and Chromium.

## GitHub Pages

The site is served directly from the root of the **main** branch. To deploy a fork, select **Settings → Pages → Deploy from a branch → main → / (root)** and save. Update the live links at the top of this README to your fork. Relative asset paths work under a repository subdirectory.

Built by [Djordje3002](https://github.com/Djordje3002).

[Start the flight ↗](https://djordje3002.github.io/VeyraAviation/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
