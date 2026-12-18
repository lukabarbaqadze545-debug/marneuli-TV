# Region 360

Region 360 is an unofficial digital product concept for Region News, formerly Marneuli TV, in Georgia. It connects a regional television newsroom with a multilingual news portal, coverage map, community calendar and commercial directory.

## Run locally

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000` locally. For a production build, run `npm run build` followed by `npm start`.

## Explore the prototype

| Route | Workflow |
| --- | --- |
| `/` | Read regional coverage. Switch among Georgian, Azerbaijani, Russian and English. Filter by topic or search by place or title. |
| `/map` | Pan and zoom the Leaflet map, filter by municipality, village or topic, and open a story marker. Toggle sample infrastructure routes and inspect project or event milestones. |
| `/marketplace` | Search and filter the fictional business directory. Open profiles and product lists. Compare sponsored stories, paid directory placement and bundled broadcast and digital placements. Submit a sample advertising inquiry. |
| `/community` | Filter listings by category, municipality or calendar date. Open event and listing details. Submit a sample event for editorial review. |
| `/studio` | Switch among five broadcast scenes. Select a graphics language, toggle lower thirds and present the programme output fullscreen at 16:9. |
| `/media-studio` | Search the video archive, seek through caption cues, edit and translate time-coded text, export SRT or WebVTT and review a vertical cut. Submit, approve and publish the subtitles to the public archive in the current browser. |
| `/advertising` | Review inquiries and demo campaign placements, compare media packages and see how sponsorship is disclosed separately from independent coverage. |
| `/dashboard` | Create and translate articles, move them through editorial review, schedule or publish them, approve community submissions, update advertising campaigns and explore sample audience charts. |
| `/live` and `/archive` | Play two locally bundled photo reels. The Live TV page simulates a rolling programme preview. |

### Connected demo workflows

1. Submit an inquiry in Marketplace and open **Advertising** in the dashboard. The sample inquiry appears with the chosen package, municipality and goal. Move it to **Planned**, **Active** or **Complete**.
2. Submit a community event and open **Moderation** in the dashboard. Approve the submission and revisit the calendar to see it on the selected June 2026 date.
3. Create an article, complete at least one language, then save it at each stage from **In review** to **Approved**. Publish it immediately or schedule it for a future local time. The public portal reads eligible stories when the page loads.
4. In **Media Studio**, choose a reel, select the source and subtitle languages, and edit a cue. Use **Short-form** to set the in and out points and preview a 9:16 crop. Submit the work for review, approve it, and publish to the local video archive. The bundled sample transcript illustrates the simulated AI workflow. SRT and VTT files contain the selected language’s timed cues.

These workflows use browser local storage. The dashboard uses a demo editor session, and analytics, placements, listings and all editorial examples use fictional demonstration data. The prototype has no payment processing or contact fields. Use a fresh browser profile or clear site storage to reset the demo.

## Verify and capture

The Playwright suite uses Chromium from `CHROMIUM_PATH`, system Chromium if available, or Playwright’s Chromium installation. To install Playwright’s browser, run `npx playwright install chromium`.

Run `npm run lint`, `npm run typecheck`, and `npm run build` for static checks. With the app running, use `REGION_360_CAPTURE=0 npm test` for the original functional regression suite and `npm run test:upgrade` for Media Studio workflow tests, responsive localization checks, and screenshots.

The upgrade suite checks English, Georgian, Azerbaijani, and Russian. Its presentation capture mode records each page in [desktop](presentation/redesign/desktop/) and [mobile](presentation/redesign/mobile/) layouts. Set `REGION_360_URL` to test a different server, or `REGION_360_CAPTURE=0` to run checks without capturing images.

The production mobile matrix checks widths of 320, 360, 375, 390, 393, 414, and 430 pixels. Run it against a production build with `REGION_360_CAPTURE=0 npm run test:upgrade`. Install WebKit with `npx playwright install webkit` and set `REGION_360_BROWSER=webkit` to run the same checks in that browser. The [before](presentation/production-audit/before/) and [after](presentation/production-audit/after/) screenshots compare the previously deployed release with the audited candidate at 390 pixels in Georgian.

## Geography and media credits

The map uses real OpenStreetMap features with [OpenTopoMap](https://opentopomap.org/about) cartography and SRTM elevation data and [geoBoundaries](https://www.geoboundaries.org/) Georgia ADM2 outlines. The outline dataset represents 2007 boundaries, with Rustavi labeled as a city. Project routes, project statuses, and planned events are illustrative. The locally bundled map tiles cover the demonstration area.

| Regional photograph | Source and license |
| --- | --- |
| Khrami Valley | Svjatosha · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%E1%83%AE%E1%83%A0%E1%83%90%E1%83%9B%E1%83%98%E1%83%A1_%E1%83%AE%E1%83%94%E1%83%9D%E1%83%91%E1%83%90_-_panoramio.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Bridge over the Khrami in Imiri | Aleksey Muhranoff · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bridge_over_the_Khrami_in_Imiri,_Georgia..jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Bolnisi scenery | Aleksey Muhranoff · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bolnisi_scenery.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Countryside around Bolnisi | Brejnev · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Countryside_around_Bolinisi_1.jpg) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Dmanisi fortress | Aleksey Muhranoff · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dmanisi_fortress_(Photo_A._Muhranoff,_2011).jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Rustavi Park | Deu · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rustavi_Park.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Tsalka Reservoir and Mt Arjevani | Yasuhiro Kojima · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tsalka_Reservoir_and_Mt_Arjevani.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

Photos are resized, compressed and cropped for display. The animated Khrami and Dmanisi photo reels are adaptations under CC BY-SA 3.0. Illustrative marketplace photography is distributed under the [Unsplash License](https://unsplash.com/license) and depicts generic products and scenes. [Produce](https://images.unsplash.com/photo-1542838132-92c53300491e) · [Bread](https://images.unsplash.com/photo-1509440159596-0249088772ff) · [Ceramics](https://images.unsplash.com/photo-1490312278390-ab64016e0aa9) · [Market](https://images.unsplash.com/photo-1488459716781-31db52582fe9)
