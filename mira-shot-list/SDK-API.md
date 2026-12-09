# On-glasses WebAssembly apps

Apps you add in the MIRA app are installed into the glasses' app storage. They
survive phone disconnects and glasses restarts, and an installed app opens on the
glasses even while the phone is disconnected. Downloads and updates happen only
when the user asks for them. An interrupted download or update leaves the
previously installed version working. If the glasses run out of app storage,
MIRA lists the installed apps with their sizes so the user can remove some.

Each app is one WebAssembly 1.0 content module that runs beneath MIRA's resident
shell. The shell draws Home, the look-up dashboard, notifications and MIRA's
answers, and it sees every gesture first. Audio, networking, AI, transcription,
credentials and HTML companions live on the phone.

Modules import drawing calls from `mira`:

```text
mira.begin()                                      -> void
mira.frame_checkpoint()                           -> i32 saved
mira.frame_restore()                              -> i32 restored
mira.frame_mark()                                 -> i32 mark
mira.glide(first, end, dx, dy, durationMs)          -> i32 applied
mira.glide_state(first, end, outPointer, capacity) -> i32 byteCount
mira.line(x0, y0, x1, y1, width, gray)           -> void
mira.fill_rect(x, y, width, height, gray)         -> void
mira.stroke_rect(x, y, width, height, line, gray) -> void
mira.fill_circle(cx, cy, radius, gray)             -> void
mira.stroke_circle(cx, cy, radius, line, gray)     -> void
mira.fill_round_rect(x, y, w, h, radius, gray)    -> void
mira.stroke_round_rect(x, y, w, h, r, line, gray) -> void
mira.fill_triangle(x0, y0, x1, y1, x2, y2, gray) -> void
mira.text(x, y, w, h, gray, font, align,
          lineSpacing, utf8Pointer, utf8Length)    -> void
mira.bitmap4(x, y, w, h, pixelsPointer, pixelsLen) -> void
mira.bitmap4_rotated(x, y, w, h, pixelsPointer, pixelsLen, degrees) -> void
mira.bitmap1(x, y, w, h, maskPointer, maskLen, gray) -> void
mira.bitmap1_scaled(x, y, w, h, maskPointer, maskLen, scale, gray) -> void
mira.present()                                    -> void
mira.now_ms()                                     -> i32
mira.display_brightness_get()                      -> i32 percent
mira.display_brightness_set(percent)               -> i32 appliedPercent
mira.display_power_get()                           -> i32 active (0 or 1)
mira.display_power_set(on)                         -> void
mira.device_status(outPointer, capacity)            -> i32 byteCount
mira.media_state(outPointer, capacity)              -> i32 byteCount
mira.media_command(command)                         -> i32 accepted
mira.imu_ready()                                  -> i32
mira.imu_threshold(aboveCdeg, belowCdeg)            -> i32
mira.imu_share_thresholds(enabled)                -> i32
mira.imu_stop()
mira.imu_pitch_cdeg()                             -> i32
mira.imu_roll_cdeg()                              -> i32
mira.imu_yaw_cdeg()                               -> i32
mira.imu_raw_read(outPointer)                    -> i32 ready
mira.ble_request(method, payloadPointer, length)  -> i32 requestId
mira.ble_response_len(requestId)                  -> i32
mira.ble_response_read(requestId, out, capacity)  -> i32
```

`display_brightness_get` reads the glasses' current brightness. `display_brightness_set`
clamps to 0–100 and applies brightness immediately. Both work without a phone
connection or pending phone API slots.

`display_power_get` reads local active/asleep state, including the dimmed state.
`display_power_set(1)` wakes or refreshes the idle timer; an already-active display
stays visible. On wake the LCD stays black until the first complete frame has
transferred. `display_power_set(0)` sleeps it. These imports require current
glasses firmware.

Coordinates target the 640x480 canvas. `gray` is 0 (black) through 15 (white).
`begin` starts a replacement frame on the caller's retained surface; `present`
composes content then chrome. Identical primitive payloads remain in place.
Changed and removed primitives contribute their old and new bounds to a clipped
partial repaint. Each surface has its own dirty accumulator and checkpoint.
`frame_checkpoint` saves a vector/text prefix; `frame_restore` discards only that
surface's suffix. It returns zero after a canvas reset, module replacement, or
an unavailable checkpoint. Bitmap4 prefixes cannot be checkpointed. Copied
bitmap1 masks can be retained. The helper in `Shared/retained_frame.rs` manages
local content invalidation; shell changes no longer require content repainting.

`frame_mark` returns the current caller-local drawing slot. `glide` applies to
the half-open range between two marks (at most 128 slots per call). Draw at the
destination, then glide from the supplied x/y offset. Positive durations use
the standard ease; negative durations use constant speed. Duration magnitude
is capped at 2,000 ms; durations shorter than two display frames land immediately.
Native rendering advances motion from elapsed active time, so a lower display
frame rate does not reduce the requested speed. Sleep/hide pauses that clock;
stalls longer than 250 ms rebase it without a catch-up jump.
Explicitly redrawing a shape cancels its previous glide, including when drawn
at its current displayed position. Restoring a retained prefix preserves its glide.

Before replacing a retained frame, `glide_state` samples the first moving shape
in the marked range, or an idle shape if none is moving. It writes three
little-endian signed i32 values: current-minus-destination x, y, and remaining
display-frame time in milliseconds. Valid idle shapes report three zeros.
It returns 12 on success, 0 for an invalid/stale/empty range, and -1 for capacity
below 12. Use a range whose shapes share one glide; exclude independently
animated controls. Sample before `begin`, which resets the drawing slots.
This import requires the matching current firmware and phone SDK.

`bitmap4` copies a 4-bit grayscale sprite into the retained frame using the
same native image renderer and transparency mask as MIRA's interface. Each row is
`ceil(w / 2)` bytes, with the left pixel in the high nibble; odd-width rows pad
the low nibble. Gray 15 is transparent, so use 14 for the brightest opaque
pixel. `pixelsLen` must equal `ceil(w / 2) * h`. Width is 1–640 and height is
1–480. A frame permits at most 64 bitmap calls and 131,072 total bitmap pixels,
within the shared 512-primitive limit. Each call uses one retained primitive.
Unrotated single-color images are retained as packed 1-bit masks; multicolor
and rotated images use 4-bit pixelmaps.
Invalid dimensions/lengths, exhausted budgets and unavailable image storage
skip the call; invalid guest memory traps the module. Coordinates
are clamped to −1024…1023 and rendering clips to the canvas. There is no scaling.

`bitmap4_rotated` uses the same bitmap format, pool, validation and limits.
It rotates around the image center with the native BLE image renderer, normalizing
integer degrees into 0–359. Rotated bounds are invalidated conservatively.
The original `bitmap4` remains an unrotated wrapper. Modules using the new import
(such as a rotating icon) require current glasses firmware; app-specific
screens and animation logic remain in WASM.

`bitmap1` copies a packed, MSB-first monochrome mask into one of sixteen retained
32×32 slots, then draws its set pixels in the supplied 4-bit grayscale color.
Each row occupies `ceil(w / 8)` bytes and `maskLen` must equal that stride times
height. It accepts widths and heights from 1–32; invalid dimensions, lengths,
or an exhausted sixteen-mask budget shared by content and the resident skip
the call. Unlike `bitmap4`, it does not use the image pool and works with `frame_checkpoint`/`frame_restore`.

`bitmap1_scaled` handles larger monochrome frames without expanding pixels in
WASM. It accepts the same row-padded, MSB-first mask and an integer scale of
1–4. Destination dimensions must fit 640×480; destination pixels count against
the shared 131,072-pixel frame budget. It copies a scaled mask into the existing
image pool, so guest bytes may change after return. Unlike `bitmap1`, this uses
frame image storage, not the sixteen small mask slots. Invalid dimensions,
lengths, or exhausted storage leave the draw unchanged. This import requires
the native bitmap firmware update; older firmware cannot load modules using it.

Bitmap1 uses sixteen 128-byte native mask slots, separate from the bitmap4 pool.
Bitmap4 pixels and transparency masks share a 32 KiB data budget across the
resident and content surfaces, plus 2 KiB of allocator headers. Allow for both
row strides: `ceil(w/2)*h + ceil(w/8)*h`, rounded to four bytes per allocation.
An unrotated image with one opaque gray uses only `ceil(w/8)*h` bytes; its clear
bits remain transparent and its original gray is preserved. These frame masks
share the image pool and bitmap work limit, not the sixteen retained icon slots,
and prevent checkpoints just like other frame-owned images.
Thirty-two small sprites use about 21 KiB including headers.
Phone-streamed image updates have an additional 8 KiB staging buffer; a target
whose pixel capacity exceeds 8 KiB is rejected before staging. WASM bitmap4 calls
copy directly into the retained pool and do not use that staging buffer.
Large imported sprites must fit the shared budget; unavailable storage skips
the draw.

The shared status bar shows a phone outline with a check when the local BLE
connection flag is set and a slash when it is disconnected or not yet known.
Classic audio pairing alone does not set this indicator. This reports the BLE
link only: it does not certify that the phone host is responding or has internet.
Battery and time continue to render locally while disconnected. The icon lives
in the SDK and uses the existing `device_status` import.

`media_state` reads the glasses' local AVRCP cache immediately, without a phone
app request or request-table slot. It returns available and playing bytes followed
by NUL-terminated UTF-8 title and artist (up to 80 bytes each; use a 164-byte buffer).
No track returns `[0,0]`; insufficient capacity returns `-1` without writing.
`media_command` sends directly to the Bluetooth chip: 0 previous, 1 toggle play/pause,
2 next, 3 volume up, 4 volume down. Returns 1 if accepted for transport, 0 if sending
failed, -1 for an invalid command. Acceptance is not playback confirmation.
Use `Shared/media.rs`; sample the local cache when opening a media view and every
250 ms while visible. Metadata arrives from the player via AVRCP independently of
the Mira phone app. These imports require current glasses firmware.

`device_status` reads local hardware without Bluetooth, phone requests, or API
slots. Capacity must be at least 10 bytes; success writes and returns 10:
battery percent (0–100; other values mean unavailable), charging flag, classic
Bluetooth connected flag, BLE connected flag, RTC-valid flag, hour (0–23),
minute, month (1–12), day (1–31), and weekday (Sunday=0). Invalid capacity returns
-1. Battery/charging use the local battery cache;
date/time use the glasses' real-time clock, which continues after phone disconnection.
Connection warnings must use this local BLE flag. A slow, expired, or rejected
phone request is not evidence of disconnection. The shared shell checks the flag
when a phone action starts or fails; its five-second warning timer only controls
how long the message stays visible.

Orientation and screen coordinates use these conventions across SDK apps:

- Angles are centidegrees (`100` = 1 degree). Positive yaw turns right;
  compute the shortest signed yaw difference across the -180°/180° boundary.
- Positive pitch looks up. Screen X increases rightward and screen Y increases
  downward, so head-controlled screen positions use `x = centerX + yawDelta * scale`
  and `y = centerY - pitchDelta * scale`. Apply user axis-inversion settings after
  this conversion, including the inverse mapping used for edge recentering.
  Raw phone-streamed AHRS `attitude.y_pitch` has the opposite pitch sign.
  Do not copy that raw pitch sign into WASM head controls. Roll and acceleration vectors are sensor axes, not
  screen-coordinate deltas.

The shared SDK shell defaults to local pitch thresholds: looking up past 27°
opens the notification dashboard inside an app, and lowering to 24° closes it.
Threshold monitoring sleeps when the screen is off and resumes on screen wake;
it does not fill the motion ring or send continuous IMU data over BLE.

`imu_threshold(aboveCdeg, belowCdeg)` returns 0 below, 1 above, -1 while asleep
or awaiting calibrated data, and -2 while an exclusive full WASM or phone IMU
stream owns the sensor. Threshold values and dashboard behavior belong to the SDK.

The orientation getters and `imu_raw_read` claim full IMU sampling, which
suppresses the look-up dashboard by default. `imu_ready` stays zero until a calibrated
sample arrives. Call `mira.imu_stop()` (Rust: `content::imu::stop()`) to release
that claim and restore threshold monitoring without leaving the app. App exit
also releases its claims. Apps such as Maps that need heading updates while keeping
look-up enabled call `mira.imu_share_thresholds(1)` (Rust:
`content::imu::share_thresholds(true)`). This content-app policy allows the local
threshold monitor to reuse fused orientation alongside WASM and phone sampling;
it keeps the same screen gating, calibration requirement, and 27°/24° hysteresis.
It returns 0 on success and -1 for an invalid value or a non-content caller.
The policy persists across `imu_stop()` and resets when the app exits, or when
the app calls `imu_share_thresholds(0)`. Other head-controlled apps retain the
exclusive default. Full mode retains continuous sampling. These primitives
require current glasses firmware.

`imu_raw_read` writes nine native float32 sensor values (36 bytes):
accelerometer X/Y/Z, gyroscope X/Y/Z, then magnetometer X/Y/Z. These are
copies of the existing glasses driver outputs, with no additional SDK scaling,
axis changes, filtering, fusion, or motion calculations. Returns 1 when fresh
(at most 500 ms old), 0 when unavailable/stale, or -1 for an invalid buffer.
Only use the values when the result is 1. Reading claims local IMU sampling;
`imu_stop` or app teardown releases it. This snapshot is non-consuming and
requires no phone, BLE subscription, or calibrated attitude. Raw reads do not
request sensor fusion; orientation processing runs only for other active consumers.

Pre-rendered movie assets, the four `animation_*` imports, and their bundled
audio playback APIs are no longer supported. Apps still animate normally by
updating drawing primitives and small sprites in their own render loops.

`ble_request` is the asynchronous escape hatch for work that belongs on the
phone, including transcription, account-backed data, and AI. Up to eight
requests may be in flight, request and response payloads are capped at 384
bytes, and unanswered requests expire after eight seconds. Poll
`ble_response_len`: `-1` means pending, `-2` unknown, and `-3` timed out. A
non-negative value is the response size and can be consumed once with
`ble_response_read`; `-4` means the supplied output buffer is too small.
Phone-side API failures are returned as `-100 - status`.

Content apps use these phone service API methods:

- `0x0001` / `0x0002` — start or stop transcription.
- `0x0003` — transcription snapshot: state byte, final byte, then UTF-8 text.

### App sidebar icons

Apps define their own 32 × 32 monochrome icon in Rust, alongside their code:

```rust
#[path = "../Shared/content.rs"] mod content;
app_icon!(content::app_icon::Icon::new()
    .circle(16, 16, 12).line(10, 16, 22, 16).line(16, 10, 16, 22).0);
```

The const helper offers two-pixel lines, rectangle outlines and circles.
Alternatively pass a `[u8;128]` mask directly: four bytes per row, MSB first,
one bit per pixel. Set bits are tinted to match the sidebar row. `app_icon!`
retains the mask in a `mira.icon` custom section, including with the SDK's
`--strip-all` build flags. Define it once per module.

MIRA reads the icons directly from installed packages and draws them next to app
names. No phone connection or running app instance is required. Missing or
invalid masks get a generic app icon.

### Audio levels

- `mira.audio_level(channel: i32) -> i32` — local PCM loudness, 0–255.
  Channel `0` reads the microphone before LC3 encoding; `1` reads the assistant
  speaker stream after decoding at playback consumption. Values approximate
  RMS energy over 50 ms, mapped from −48 dBFS (0) to −12 dBFS (255).
  Invalid channels and readings older than 400 ms return 0; stream close also
  clears the level. Apps read it during animation ticks and own their smoothing and UI.

Font values are `0` for 24 px, `1` for 18 px, `2` for 32 px, and `3` for 40
px. Text alignment is `0` left, `1` center, or `2` right. All text is copied
into firmware-owned bounded storage before the WASM call returns.
An app must export:

```text
app_init()          -> void
app_render(elapsedMs) -> void
app_stop()          -> void
app_event(event)    -> void
```

Apps with state that must advance while the LCD is off can also export
`app_update(elapsedMs) -> void`. With this
export, the host calls `update` for state and calls `render(force) -> void` only
while the LCD is active. `force` is 1 for the first render after wake, so the
app should draw even if no state changed. Apps without `app_update` receive
elapsed milliseconds in `app_render` while the LCD is active.

`background_interval_ms(milliseconds) -> i32` sets a guest's requested maximum
screen-off update interval from 200 to 60,000 ms; 0 restores the default of
2,000 ms. The host uses the shortest requested interval among the resident and
active content app, rounded to a GUI timer tick. Incoming pushed data or API
responses can prompt an earlier update. Use `display_active() -> i32` before
drawing directly from an input handler.

`foreground_interval_ms(milliseconds) -> i32` sets a guest's screen-on update
interval from 20 to 60,000 ms. Zero requests no periodic deadline for that
guest while the screen is on; subscribed phone data, API responses, display changes, IMU
threshold transitions and audio-level changes still call `update`. The host
uses the shortest nonzero
interval across the resident and content app and arms one timer for it. Each
guest can change its interval while running: request 40 ms during animation,
then a longer interval once static. Render-only apps retain the 40 ms default
until they request another cadence. `imu_threshold(above, below)` subscribes to
pitch-threshold state; the SDK receives an update when that state changes and
can read its new value with the same import. Phone feeds use their existing
push subscription; `update` drains the local mailbox when data arrives. The
host keeps a 1-second retry only while a feed-registry change is unacknowledged.

The glasses can sleep between updates. Apps request an update cadence rather
than a CPU clock, and do not configure the Bluetooth connection interval.

WASM input event values are `0` click, `1` swipe forward, `2` swipe backward,
`3` double click, `9` long click, `10` hold start, and `12` hold end.
For menus and readers, event `1` selects the previous/up/left item or earlier
content; event `2` selects the next/down/right item or later content. The wire
names `scrollTop`/`scrollBottom` and touch-bar forward/backward refer to this same
pair.
Game-specific actions may use the pair differently (e.g. forward/back or
volume up/down), but shared sidebar/card navigation always
uses the same previous/next rule. Do not invert the shared events per app.
MIRA's resident shell sees every gesture first and forwards the ones it
declines to the active content module. Content apps import `Shared/content.rs`
for generic services.
Double-tap precedence is modal/notification overlay, open sidebar, active app's
valid local claim, then Shell's default global action. Double tap also requests
AI cancellation; neither phone state nor its reply delays navigation.
`gesture_policy(event,local)` accepts events 3, 9, 10 and 12 with local 0 or 1
only from the active content instance. Claims reset on app switch. Use
`content::holds_local(true)` for long-click and hold edges. A claimed
hold release always reaches the app; the app checks chrome visibility before
starting a held action. Home's contextual controls are handled inside Shell.
A content module that claims hold edges owns its own held-action presentation;
Shell adds nothing beside the pointer. A conversation with Mira still opens the
shared answer sheet above it.

MIRA's answers appear in one answer sheet that rises over Home, Settings and any
content app. Notifications use their own top overlay, and the look-up dashboard
can open above an app. While any of these covers your app,
`content::overlay_visible()` is true; `content::dashboard_open()` reports the
dashboard alone, and `content::context_changed()` reports when either changes.
Confirmations use the same sheet and take input first; double tap cancels them.

`content_cursor(x,y,flags)` (Rust: `content::cursor`) publishes the content's
focus anchor for voice feedback. MIRA draws no navigation pointer; apps indicate
selection through their own row or button styling. The resident picks up anchor
changes on its next local tick and moves active voice feedback without waiting
for BLE or a content redraw. Idle anchor changes do not animate.

Each callback has a firmware-enforced instruction budget. WASI, threads,
filesystem, sockets, and dynamic code generation are intentionally unavailable.
Modules with a WebAssembly start section or legacy `__post_instantiate` hook are
rejected; put initialization in the metered `app_init` export instead.

The firmware runtime supports `memory.copy` and `memory.fill` (LLVM's
`bulk-memory-opt`, which every app should enable) but not the rest of the
bulk-memory proposal or reference types; keep `bulk-memory` and
`reference-types` disabled.

Ring taps, swipes, hold-start, and release use the same local input events as the
touch bar. WASM owns gesture behavior and requests phone services only for
actions that need them.


### Public companion device access

All installed HTML/WASM companions, including imported apps, can call:

- `await miraCompanion.getMediaState()` returns `{available, title, artist,
  playing, elapsedMs, durationMs, volume}`. Volume is the phone output level in
  percent; elapsed/duration are milliseconds. The read uses the current Bluetooth
  now-playing service. `available: false` means no metadata was returned.
- `await miraCompanion.mediaCommand(code)` accepts the same codes as the local
  WASM media API: 0 previous, 1 toggle, 2 next, 3 volume up, 4 volume down. Returns
  `{accepted}`; transport acceptance is not playback confirmation.
- `await miraCompanion.getIMU()` starts/reuses glasses streaming and returns
  `{available, active, source, sampleCount, receivedAt, ageMs, accelerometer,
  gyroscope, magnetometer, attitude}`. Missing vectors/fields must be treated as
  unavailable. Vectors contain x/y/z and sensor timestamp metadata. Attitude uses
  x_roll/y_pitch/z_yaw and can include a stale flag. These are the existing raw
  phone-stream units/conventions (attitude degrees), distinct from the WASM
  orientation getters' centidegrees. Use the local WASM IMU getters for games
  that need minimal latency. Poll raw diagnostics at a bounded rate (e.g. 400 ms).
- `await miraCompanion.stopIMU()` releases that companion's streaming claim.
  Stop, app switching, and companion replacement also release it automatically.
- `await miraCompanion.startCapture()` starts or shares the glasses microphone
  and returns `{sampleRate: 16000, channels: 1, format: "s16le"}` when ready.
  While capture is active, commands registered with `setVoiceCommands()` are
  recognized without turning on Listen.
  Recognition is limited to the foreground app and pauses for system overlays.
  `startDictation()` requires this app-owned capture. The Listen toggle has no
  effect on SDK dictation.
  Repeated starts reuse the capture. Startup rejects if glasses are unavailable,
  microphone enable fails, or the capture is stopped before it becomes ready.

- `miraCompanion.onCapture(handler)` registers a PCM handler and returns an
  unsubscribe function. Each frame is `{samples: Int16Array, sampleRate: 16000,
  channels: 1, sampleOffset}`. Samples are signed 16-bit mono, decoded from the
  glasses' LC3 stream with the phone's microphone gain applied. Delivery batches
  contain roughly 100–256 ms of audio. The host buffers at most 256 ms and drops
  the oldest waiting samples when WebKit falls behind; `sampleOffset` identifies
  the first sample since capture started, so gaps reveal dropped samples.
  Service-level microphone mute suppresses delivery. Audio stays on the phone;
  use the companion to process it or upload it to your own service.
- `await miraCompanion.stopCapture()` releases only the companion's microphone
  claim and returns `{ok: true}`. It also ends the app’s dictation, even if Listen
  is on. It discards pending audio and leaves other
  microphone consumers active. Unsubscribing removes a handler without stopping
  capture. App switching, page replacement/termination, and glasses disconnect
  also release capture; after reconnect, call `startCapture()` again.

Register the handler before starting capture:

```js
const unsubscribe = miraCompanion.onCapture(({samples, sampleOffset}) => {
  // Process signed PCM samples here; use sampleOffset to detect delivery gaps.
});
await miraCompanion.startCapture();
// When finished:
await miraCompanion.stopCapture();
unsubscribe();
```

These methods require the companion's app to be running. They reuse existing
phone hardware services and require no new firmware imports. They are available
through the same host bridge for every package; there are no app-name privileges.
`sendToApp` returns a promise that resolves when the host accepts the message,
not when WASM consumes it; rejection can be used for bounded retry/backpressure.

For phone text entry, `miraCompanion.bindPasteButton(button, onPaste)` displays an
iOS system Paste control in the HTML button's bounds. The HTML button remains a
hidden layout anchor; the existing web editor is unchanged. `onPaste(text)`
receives plain text from the user's paste action, with multiple text items joined
by a blank line. The app decides where to insert it. This avoids programmatic web
clipboard reads and their additional confirmation. Hidden/disabled button state
and bounds are synchronized automatically. Multiple Paste controls are supported.
The binding exposes `ready` and `dispose()`; controls are also removed on page
replacement. This phone capability requires no glasses connection or WASM change.

For larger immutable payloads, `miraCompanion.setBytesForApp(id, uint8Array)`
stages one object of 1–65,536 bytes for the active companion page. IDs are nonzero
u32 values. Notify the app of the ID, length, and FNV-1a checksum using an ordered
`sendToApp` message. `Shared/companion_bytes.rs::Reader` downloads it into an
app-owned buffer, with four requests in flight, three attempts per page, and a
checksum verified before completion. A new object replaces the old one; app or
page teardown releases it. Cancelling drains pending responses before reusing
request slots. The reader uses the existing `ble_request` imports, so no
per-frame transfer or firmware change is required.

`Shared/companion.rs` accepts optional compile-time input/output buffer sizes:
`Companion::<512, 512>::new(APP_NAME)`. Defaults retain the full 4096-byte buffers.
The input capacity must fit the mailbox's sequence field and the entire incoming
JSON message, not just the decoded application payload. Size messages to fit
these app-chosen bounds and the public 3500/4096 byte limits.


For compact realtime state, use `companion::Realtime::new(APP_NAME)` and
`miraCompanion.setLatestForApp(value)`. `send` replaces pending controls (JSON up
to 379 bytes); call `tick` every frame. The host retains only the latest scene
(JSON up to 380 bytes), and returns it in the same BLE round trip as the controls.
The helper ignores old or duplicate inputs, limits requests to one in
flight, and returns changed scenes only. Pending realtime messages in the phone
host are coalesced; ordinary ordered messages are preserved. Use this channel
for replaceable state, never transactions or events that must all be delivered.

### Contextual local voice commands

Spoken selections use the same focus state as ring or tap selections. Move the
selection highlight to the matching visible item before performing its action.
When the page stays open, preserve that focus; when returning from a child page,
restore the parent choice. Updating focus must not perform the action a second time.

A companion can call `await miraCompanion.setVoiceCommands(["New note", "Save"])`
when its visible screen changes. After `await miraCompanion.startCapture()`,
MIRA listens for that app's registered commands without requiring Listen. MIRA's
own navigation commands keep working during SDK capture. Display power commands
are excluded from this menu.
It emits
`{type:"voiceCommand", command:"New note"}` through `onFromApp`. Register at most
16 labels. For dynamic
labels, pass a third argument mapping command labels to their descriptions, such as
`setVoiceCommands(["Open Groceries"], "notes-page-1", {"Open Groceries":"Open the saved note titled Groceries."})`.
Generic Left, Right, Up, Down, Select, Approve and Cancel voice categories are
excluded from the shared runtime menu, including SDK registrations. Use named actions instead; physical
ring and touch input still navigate normally.

Do not register categories for hidden screens. Pass an optional second string
argument identifying the screen or selected record, so a pending recognition
cannot act on a different record after navigation. The host clears registration when
the app closes. Pending approval controls take priority over app commands.

For free-form text, first `await miraCompanion.startCapture()`, then call
`await miraCompanion.startDictation()`. The Listen toggle is unrelated: it neither
starts SDK capture nor satisfies this requirement. Dictation starts with fresh
audio by default; the optional `{includeRecentAudio:true}` replays the last two
seconds and can include the command that opened the field.
Dictation emits `{type:"dictation", text, confirmedText, final, status}` through `onFromApp`.
`confirmedText` is the stable prefix, independent of utterance endpoints.
Set `{endpointDetection:false}` to keep transcribing across pauses without speech
endpoint detection (enabled by default). Voice commands keep working during dictation.
`await miraCompanion.stopDictation()` returns `{text}` and keeps capture active
for the app's registered commands. `stopCapture()` ends both capture and
dictation. Closing the app or losing capture also ends dictation.
Pass a `captureID` to `startDictation` to receive it on each event and reject
late text after switching fields.

### Native script execution

Each SDK guest (the foreground content app and the resident shell) may create
its own native JavaScript context with
`script_create() -> i32` (1 success, -2 insufficient memory) and release it with
`script_close()`. It is also released automatically when that app stops. The
context uses a lazily allocated, bounded 192 KiB arena outside WASM linear memory;
one guest never closes the other guest's context.

`script_resource(name, name_len, out, capacity) -> i32` reads a custom section of
the calling app only. `script_eval(source, length) -> i32` compiles and executes
UTF-8 source (1 success, -1 error, up to 48 KiB). The source allocation must
include a trailing zero at `source[length]`; `length` excludes that terminator.
This applies to short evaluation commands too. `script_frame(elapsed_ms) -> i32`
invokes its global `frame(elapsed_ms)` function; return its duration in ms
(0–120,000) or -1 on error. `script_error(out, capacity) -> i32` copies the last
error. All pointers/lengths are checked before entering these imports.

JavaScript has a deliberately small native surface: `nativeResource(name)` reads
up to 2 KiB from its own package; `nativeDraw(opcode, ...arguments)` emits a
bounded native vector primitive during frame execution. Opcodes are the ASCII
codes of `L/R/Q/O/P/C/D/T/B`; arguments are numeric integers in the same order as
the corresponding drawing import. For example, `nativeDraw(76, x0, y0, x1, y1,
width, gray)` draws a line. Text uses `nativeDraw(88, x, y, width, gray, text)`;
the label is ASCII, at most 1,023 bytes. There are at most 400 primitives per
frame. Coordinates cross directly as numbers; no drawing-command strings are
encoded or parsed on the glasses. No file, network, timer or binary-bytecode
loader is exposed. App presentation logic belongs in the package, not firmware.
