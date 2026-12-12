# Family photographs on the television

The existing in-room television shows **57 unique supplied photographs**. The latest addition shows family beside the wooden crib in **1981**, the year supplied by Jared. It follows the previous five toy and patio references and preserves every earlier catalog position. The patio reupload is byte-identical to the photograph already shown at position 55, so it is recorded as a duplicate alias without another slide. Each displayed image receives **five seconds**. A complete uninterrupted cycle with images ready on time takes **285 seconds**, or 4 minutes 45 seconds; pauses and loading waits extend the elapsed time. The complete family-photo sequence remains on the television. The closet's 17 remembered toys share one separate, fixed photographic scene on white. Downloaded web references, manually isolated toy cutouts and that combined scene are excluded from the TV catalog.

The WebP catalog totals **4,140,626 bytes**. Its groups contain 14 exterior/aerial images, 2 layout images, 13 outdoor family images, 7 bedroom/bath images, 8 TV-room images, 1 front living/dining room image, 6 object-reference photographs and 6 baby-memory photographs. The first **56 encoded slides, catalog entries and complete per-slide records remain unchanged**, including their titles and earlier print crops. The new family-and-crib print is straightened and cropped to its visible boundaries, preserving both people, the crib and mobile, striped chair and room context while removing the modern display, speaker and desktop around the print. Both new uploads are archived byte-for-byte in `assets/source/family-photos/`. `IMG_0053(1).jpeg` exactly matches the archived patio original `IMG_0053.jpeg`, and the two older duplicate-alias records also remain unchanged. The 1981 title records Jared's identification without assigning a room not specified by the photograph's title. Earlier source dates and the distinct labels describing requested or inferred scene-reference years remain intact. See [the ordered asset inventory and reproduction instructions](TV_PHOTO_SLIDESHOW_ASSETS.md) for hashes, crop coordinates, dimensions and the `--append` workflow.

## Runtime controller

`dist/js/tv-photo-slideshow.js` exports a reusable controller:

```js
const slideshow = createTVPhotoSlideshow(THREE, {
  slides,
  initialIndex: 0,
  intervalMs: 5000,
  now: () => performance.now(),
  loadImage,
  createCanvas,
});
```

The catalog and prepared image files are supplied separately. The controller does not import a catalog, select photographs, alter source files or add scene objects. A slide supplies `url` (or `href`), with optional `id`, `sourceFilename`, `filename` and other catalog metadata.

`loadImage(url, slide)` may be injected and returns a promise for a drawable image or canvas with positive dimensions. `createCanvas(width, height)` may also be injected. The browser defaults use `Image` and 2D canvases. Providing both functions supports deterministic tests and offline preview export without browser globals.

### Returned interface

| Member | Contract |
| --- | --- |
| `texture` | One synchronously allocated **768 × 490** `THREE.CanvasTexture`, initially black. Its identity stays fixed as photographs change. It is `null` when canvas/image facilities are unavailable. |
| `ready` | A `Promise<boolean>`. Resolves `true` when the first valid photograph has actually been drawn. Resolves `false` for unsupported facilities, an empty catalog, all slides failing, or disposal before the first display. |
| `update(nowMs)` | Advances the clock and, when due and ready, displays the next photograph. Call from the application's existing animation frame. Returns a state snapshot. |
| `setPlaying(on, nowMs)` | Pauses or resumes the existing dwell without resetting it. Returns a state snapshot. |
| `getState()` | Returns a snapshot for integration and inspection. Reading state does not itself advance the clock. |
| `dispose()` | Idempotently disposes the GPU texture and clears the image cache. Late load completions are ignored and cannot draw or restart playback. |

Playback defaults to enabled in a supported runtime. The application owns television power and document-visibility behavior. It can call `setPlaying(false, now)` when the TV is switched off or the tab becomes hidden, then resume only when both conditions permit playback.

### Timing and source order

The first successful image starts its own five-second dwell **after it is drawn**, using the injected `now()` clock. Slow initial loading therefore does not consume display time. Later photographs advance only during `update(nowMs)`.

Each successfully displayed photo gets a fresh, full **5,000 ms** by default. The controller follows catalog order, wraps to the beginning, and honors a normalized `initialIndex`. An individual failed slide is marked and skipped for the remainder of that controller's lifetime. It is not repeatedly retried.

The next image is prefetched. If its loading takes longer than the current dwell, the visible photo remains on screen. Once loading succeeds, the next animation-frame update displays it and starts its full dwell. A large elapsed-time jump advances at most one photograph; it never skips through several photos to catch up.

Pausing freezes the current `elapsedMs` and `remainingMs`. Resuming continues the same photo with its unconsumed time. If a pause begins while an expired photo is waiting for the next load, the current photo remains visible until playback resumes and an update can display the next one.

No `setInterval` or repeating timeout drives the slideshow.

## Full-picture framing and color

The canvas aspect approximates the existing CRT display's **0.704 × 0.449 m** surface. Each prepared photo is fitted with **contain** scaling, so portrait and landscape pictures remain complete on the TV and keep their prepared aspect ratios. The first 43 slides and the new wagon image preserve their supplied source-frame ratios apart from integer-pixel rounding. Ten rectified landscape prints use the visually estimated **3:2** ratio at **960 × 640 pixels**. The front-door and stacking-ring portraits use **2:3** at **640 × 960 pixels**. The red-bat photograph preserves its unusually narrow print shape using a visually estimated **1:2** ratio at **480 × 960 pixels**. Some photographed print edges were already outside their uploads; no missing content is invented.

The available rectangle has a **6.5% safe margin on every edge**, leaving 87% of the canvas width and height. This inset was chosen for the existing rounded CRT superellipse so even a photograph matching the screen aspect keeps its rectangular corners visible. Additional black letterboxing or pillarboxing fills the unused space.

The controller adds no caption, filename, border text, scanline effect, sepia cast or other color treatment. The canvas texture uses sRGB. The integrating TV material is responsible for displaying it without unrelated scene tint or tone-mapping effects.

## Memory and failure handling

The image cache holds at most **two entries**, including pending requests: the current image and the next candidate. The previous image is released after a successful advance. When only one valid image remains, the same photograph can repeat without another download.

There is one GPU texture and two fixed-size CPU canvases. The second canvas is a staging surface. A new image is fully composed against black there before it is copied into the texture canvas, so a missing, invalid or undrawable image cannot clear the previous photograph or produce a black flash.

When all slides fail, `ready` settles as `false`, the state becomes `failed`, and no tight retry loop remains. When DOM facilities or either required canvas context are absent, the safe controller makes no image requests and returns `texture: null`. Explicit injected canvas/image functions are the supported exception for headless testing and preview construction.

## State fields

`getState()` includes:

- `supported`, `status`, `playing`, `disposed`, and `ready`, where the Boolean `ready` records whether any photo has been displayed.
- `index`, `slideId`, and `sourceFilename`, all `null` before the first successful display.
- `total`, `intervalMs`, `elapsedMs`, `remainingMs`, and `displayedCount`.
- `nextIndex`, `loading`, `cacheSize`, and sorted `failedIndices`.
- `frame`, containing the displayed rectangle's `x`, `y`, `width`, `height`, `imageWidth` and `imageHeight`, or `null` before display.
- Canvas `width`, `height`, `safeMargin`, and `lastError` for diagnostics.

Status values are `unsupported`, `empty`, `loading`, `playing`, `waiting`, `paused`, `failed` and `disposed`. A waiting photo has zero `remainingMs` but continues to be shown. A diagnostic `lastError` can describe an earlier skipped photo even after another photo succeeds.
