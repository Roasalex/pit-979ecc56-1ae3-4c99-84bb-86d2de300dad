#![no_std]
#![allow(static_mut_refs)]
// =====================================================================
//  SHOT LIST  -  paste your shoot here, one shot(...) per line.
//
//  shot("What the shot is (6 words max)", "5 sec", "Line to say (12 words max)", "Tip (8 words max)"),
//
//  Use "" for anything a shot does not have (no length, no line, no tip). Keep the quotes and the comma at the end.
//  The packager refuses to build if a line breaks the word limits.
// =====================================================================
const SHOTS: &[Shot] = &[
    shot("Check: car or small SUV?", "", "", "Truck: '$350' line, no ticket ad"),
    shot("Get today's ticket from Jared", "", "", "Retail $299 job, not dealer car"),
    shot("Dealer car before, if allowed", "5 sec", "", "Only with Jennifer's OK, no plate"),
    shot("Film roll being cut", "10 sec", "", "Close, steady, nobody talks"),
    shot("Squeegee on a side window", "10 sec", "", "6 inches away, 3 passes"),
    shot("Heat gun on back glass", "10 sec", "", "Close on film shrinking flat"),
    shot("Through finished glass at seats", "5 sec", "", "From outside, seats clear"),
    shot("Wide: Jared, car, sign", "5 sec", "", "All three in one frame"),
    shot("Car rolls out, dark glass", "5 sec", "", "Low angle, 3 takes, plate out"),
    shot("Finished car, slow side pass", "6 sec", "", "Low and slow, ending shot"),
    shot("Jared beside car: hook", "4 sec", "Just drove a new car home? Do this before winter's over.", "3 takes, punchy"),
    shot("Jared, hand on glass", "4 sec", "Low winter sun comes in sideways.", "Points at the window"),
    shot("Jared, hand on glass", "4 sec", "And anyone in the parking lot can see right in.", "Same spot as 12"),
    shot("Jared beside car", "4 sec", "Ceramic film, cut for your exact windows.", ""),
    shot("Jared beside car", "4 sec", "Done here in our shop in about an hour and a half.", ""),
    shot("Jared at open door", "4 sec", "All five side and back windows, two ninety-nine.", "Clear on 'two ninety-nine'"),
    shot("Jared at open door", "3 sec", "Lifetime warranty on the film.", ""),
    shot("Wide: Jared, car, sign", "4 sec", "We've tinted over thirty-one hundred cars in four years.", "Slow on the number"),
    shot("Jared to camera", "4 sec", "Tap Send Message, tell me your car, I'll send you your price.", "Ending for the Messenger ad"),
    shot("Jared to camera", "4 sec", "Tap Get Quote, tell us your car, we text you your price.", "Ending for the form ads"),
    shot("Jared leaning on car", "3 sec", "How is your car still not tinted?", "3 takes, eyes on lens"),
    shot("Jared to camera", "4 sec", "Most people think tint means losing a whole day.", ""),
    shot("Jared to camera", "3 sec", "This one took about an hour and a half.", "Only if true for this car"),
    shot("Ticket in hand, then hood", "5 sec", "Here's the whole ticket.", "Steady, name covered"),
    shot("Jared opens door, looks through", "5 sec", "", "Editor reuses lines 17 + 18"),
    shot("Every car done today", "3 sec", "", "3 sec each, low corner, plates out"),
    shot("Jared walks into frame", "3 sec", "Every car we tinted in Aurora today. Let's go.", "2 takes. Under 3 cars: 'in our bay'"),
    shot("Jared names each car", "3 sec", "This [car], ceramic, all five.", "Truck: 'Trucks are priced by size.'"),
    shot("Jared at bench, film roll", "4 sec", "Same ceramic film on every one. Lifetime warranty on the film.", ""),
    shot("Jared to camera", "5 sec", "Cars and small SUVs: two ninety-nine, all five side and back windows.", "Then ending 20"),
    shot("Still: car side-on", "", "", "Dark glass, good light, no plate"),
    shot("Still: Jared, car, sign", "", "", "Sign readable behind him"),
    shot("Dealer car after, same spot", "5 sec", "", "Same angle as shot 3"),
];
// =====================================================================
//  Nothing below needs changing for a new shoot.
// =====================================================================

#[path = "../Shared/companion.rs"] mod companion;
#[path = "../Shared/content.rs"] mod content;
#[path = "../Shared/text.rs"] mod text;

pub struct Shot { what: &'static str, length: &'static str, say: &'static str, tip: &'static str }
const fn shot(what: &'static str, length: &'static str, say: &'static str, tip: &'static str) -> Shot {
    Shot { what, length, say, tip }
}

// A clapperboard for the sidebar.
app_icon!(content::app_icon::Icon::new()
    .rect(4, 12, 24, 16).line(4, 8, 28, 4).line(10, 7, 12, 11).line(18, 5, 20, 10).0);

#[link(wasm_import_module = "mira")]
extern "C" {
    fn begin();
    fn present();
    fn text(x: i32, y: i32, w: i32, h: i32, gray: i32, font: i32, align: i32, spacing: i32, p: *const u8, n: i32);
    fn line(x0: i32, y0: i32, x1: i32, y1: i32, width: i32, gray: i32);
    fn fill_round_rect(x: i32, y: i32, w: i32, h: i32, r: i32, gray: i32);
    fn foreground_interval_ms(ms: i32) -> i32;
}
#[panic_handler] fn panic(_: &core::panic::PanicInfo) -> ! { loop {} }

// Swipe mapping. You asked for "swipe forward = next shot", so event 1 (swipe forward) goes forward.
// MIRA's own menus use the opposite (event 1 = previous). If it feels backwards on the glasses, swap these two numbers.
const EV_NEXT: i32 = 1;
const EV_PREV: i32 = 2;
const EV_TAP: i32 = 0;
const EV_LONG_CLICK: i32 = 9;
const EV_HOLD_START: i32 = 10;
const EV_HOLD_END: i32 = 12;

const MAX: usize = 64;
const APP_NAME: &[u8] = b"Shot List";
const F18: i32 = 1; const F24: i32 = 0; const F32: i32 = 2; const F40: i32 = 3;
const LEFT: i32 = 24; const WIDTH: i32 = 592;

static mut BRIDGE: companion::Companion<512, 512> = companion::Companion::new(APP_NAME);
static mut CUR: usize = 0;              // 0..count-1 = a shot, count = the end screen
static mut DONE: [bool; MAX] = [false; MAX];
static mut NEED_SEND: bool = false;
static mut DIRTY: bool = true;

fn count() -> usize { if SHOTS.len() < MAX { SHOTS.len() } else { MAX } }

unsafe fn put(x: i32, y: i32, w: i32, h: i32, gray: i32, font: i32, align: i32, s: &[u8]) {
    text(x, y, w, h, gray, font, align, 0, s.as_ptr(), s.len() as i32);
}

fn digits(mut n: u32, out: &mut [u8]) -> usize {
    let mut rev = [0u8; 10]; let mut c = 0;
    loop { rev[c] = b'0' + (n % 10) as u8; c += 1; n /= 10; if n == 0 { break; } }
    for i in 0..c { out[i] = rev[c - 1 - i]; }
    c
}

struct Buf { b: [u8; 64], n: usize }
impl Buf {
    fn new() -> Self { Buf { b: [0; 64], n: 0 } }
    fn s(&mut self, s: &[u8]) -> &mut Self { for c in s { if self.n < 64 { self.b[self.n] = *c; self.n += 1; } } self }
    fn num(&mut self, v: usize) -> &mut Self { let mut t = [0u8; 10]; let k = digits(v as u32, &mut t); self.s(&t[..k]) }
    fn get(&self) -> &[u8] { &self.b[..self.n] }
}

fn lines_of(wrapped: &[u8]) -> i32 { 1 + wrapped.iter().filter(|c| **c == b'\n').count() as i32 }

/// Draw `s` wrapped to WIDTH, using the largest font in `fonts` that fits in `max_lines`. Returns the height used.
unsafe fn block(y: i32, gray: i32, fonts: &[(i32, i32)], max_lines: i32, s: &[u8]) -> i32 {
    let mut out = [0u8; 256];
    for (i, (font, px)) in fonts.iter().enumerate() {
        // The 40 px face is measured with the 32 px table, so give it a 25% safety margin.
        let room = if *font == F40 { WIDTH * 32 / 40 } else { WIDTH };
        let n = text::wrap(if *font == F40 { F32 } else { *font }, s, room, &mut out);
        let lines = lines_of(&out[..n]);
        if lines <= max_lines || i + 1 == fonts.len() {
            let lines = if lines > max_lines { max_lines } else { lines };
            let step = px + 8;
            let mut start = 0; let mut row = 0;
            for k in 0..=n {
                if k == n || out[k] == b'\n' {
                    if row < lines { put(LEFT, y + row * step, WIDTH, step, gray, *font, 0, &out[start..k]); }
                    row += 1; start = k + 1;
                }
            }
            return lines * step;
        }
    }
    0
}

unsafe fn check_mark(x: i32, y: i32, gray: i32) {
    line(x, y + 14, x + 10, y + 24, 5, gray);
    line(x + 10, y + 24, x + 30, y, 5, gray);
}

unsafe fn done_count() -> usize { let mut d = 0; for i in 0..count() { if DONE[i] { d += 1; } } d }
unsafe fn first_not_done() -> usize { for i in 0..count() { if !DONE[i] { return i; } } count() }

unsafe fn render() {
    begin();
    let n = count();
    if n == 0 {
        put(LEFT, 180, WIDTH, 48, 15, F32, 1, b"No shots in the list");
    } else if CUR >= n {
        let d = done_count();
        let mut b = Buf::new(); b.num(d).s(b" of ").num(n).s(b" marked done");
        if d == n {
            check_mark(296, 110, 15);
            put(LEFT, 160, WIDTH, 52, 15, F40, 1, b"All shots done");
            put(LEFT, 230, WIDTH, 40, 12, F32, 1, b.get());
        } else {
            put(LEFT, 140, WIDTH, 52, 15, F40, 1, b"End of shot list");
            put(LEFT, 210, WIDTH, 40, 12, F32, 1, b.get());
            let mut h = Buf::new(); h.s(b"Hold to jump to shot ").num(first_not_done() + 1);
            put(LEFT, 270, WIDTH, 32, 10, F24, 1, h.get());
        }
    } else {
        let s = &SHOTS[CUR];
        // Line 1: "Shot 3 of 12" (+ check mark) on the left, length on the right.
        let mut head = Buf::new(); head.s(b"Shot ").num(CUR + 1).s(b" of ").num(n);
        put(LEFT, 36, 300, 40, 13, F32, 0, head.get());
        if DONE[CUR] {
            let x = LEFT + text::width(F32, head.get()) + 16;
            fill_round_rect(x, 34, 120, 38, 10, 15);
            check_mark(x + 10, 41, 0);
            put(x + 46, 38, 70, 34, 0, F24, 0, b"Done");
        }
        if !s.length.is_empty() { put(LEFT + 300, 32, WIDTH - 300, 48, 15, F40, 2, s.length.as_bytes()); }
        // Line 2: the shot.
        let mut y = 100;
        y += block(y, 15, &[(F40, 40), (F32, 32)], 1, s.what.as_bytes()) + 16;
        // Lines 3-4: the line to say.
        if !s.say.is_empty() {
            let mut q = [0u8; 200]; let mut k = 0;
            for c in b"\"".iter().chain(s.say.as_bytes()).chain(b"\"".iter()) { if k < q.len() { q[k] = *c; k += 1; } }
            y += block(y, 15, &[(F32, 32), (F24, 24)], 2, &q[..k]) + 16;
        }
        // Line 5: one tip.
        if s.tip.is_empty() { content::cursor(612, 440, false); present(); return; }
        let mut tip = [0u8; 120]; let mut k = 0;
        for c in b"Tip: ".iter().chain(s.tip.as_bytes()) { if k < tip.len() { tip[k] = *c; k += 1; } }
        if y < 330 { y = 330; }
        block(y, 13, &[(F24, 24), (F18, 18)], 1, &tip[..k]);
    }
    content::cursor(612, 440, false);
    present();
}

// Phone sync: the glasses send {"type":"state","k":<list id>,"i":<shot>,"d":"0101"} so the phone can remember progress
// and restore it if you leave the app mid-shoot.
fn fingerprint() -> u32 {
    let mut h: u32 = 0x811c9dc5;
    for s in SHOTS { for part in [s.what, s.length, s.say, s.tip] { for b in part.as_bytes() { h = (h ^ *b as u32).wrapping_mul(0x01000193); } h = (h ^ 0x1f).wrapping_mul(0x01000193); } }
    h
}
fn find(hay: &[u8], needle: &[u8]) -> Option<usize> {
    if needle.len() > hay.len() { return None; }
    (0..=hay.len() - needle.len()).find(|i| &hay[*i..*i + needle.len()] == needle)
}
fn number_after(msg: &[u8], key: &[u8]) -> Option<u32> {
    let mut i = find(msg, key)? + key.len();
    let mut v: u32 = 0; let mut any = false;
    while i < msg.len() && msg[i].is_ascii_digit() { v = v.wrapping_mul(10).wrapping_add((msg[i] - b'0') as u32); i += 1; any = true; }
    if any { Some(v) } else { None }
}
unsafe fn restore(msg: &[u8]) {
    let n = count();
    if number_after(msg, b"\"k\":") != Some(fingerprint()) { return; }
    let Some(i) = number_after(msg, b"\"i\":") else { return; };
    let Some(at) = find(msg, b"\"d\":\"") else { return; };
    let d = &msg[at + 5..];
    if d.len() < n + 1 || d[n] != b'"' || (i as usize) > n { return; }
    for k in 0..n { DONE[k] = d[k] == b'1'; }
    CUR = i as usize;
    DIRTY = true;
}
unsafe fn send_state() {
    let mut j = [0u8; 160]; let mut k = 0;
    let mut add = |s: &[u8], j: &mut [u8; 160]| { for c in s { if k < j.len() { j[k] = *c; k += 1; } } };
    let mut t = [0u8; 10];
    add(b"{\"type\":\"state\",\"k\":", &mut j); let m = digits(fingerprint(), &mut t); add(&t[..m], &mut j);
    add(b",\"i\":", &mut j); let m = digits(CUR as u32, &mut t); add(&t[..m], &mut j);
    add(b",\"n\":", &mut j); let m = digits(count() as u32, &mut t); add(&t[..m], &mut j);
    add(b",\"d\":\"", &mut j);
    for i in 0..count() { add(if DONE[i] { b"1" } else { b"0" }, &mut j); }
    add(b"\"}", &mut j);
    if BRIDGE.send(&j[..k]) { NEED_SEND = false; }
}

#[no_mangle] pub unsafe extern "C" fn app_init() {
    BRIDGE = companion::Companion::new(APP_NAME);
    CUR = 0; DONE = [false; MAX];
    content::holds_local(true);
    foreground_interval_ms(250);
    NEED_SEND = true; DIRTY = true;
    render(); DIRTY = false;
}

#[no_mangle] pub unsafe extern "C" fn app_render(ms: i32) {
    if content::context_changed() { DIRTY = true; }
    if let Some(msg) = BRIDGE.tick(ms.max(0) as u32) {
        if find(msg, b"\"type\":\"restore\"").is_some() { restore(msg); NEED_SEND = true; }
        if find(msg, b"\"type\":\"sync\"").is_some() { NEED_SEND = true; }
    }
    if NEED_SEND { send_state(); }
    if DIRTY { DIRTY = false; render(); }
}

#[no_mangle] pub unsafe extern "C" fn app_event(e: i32) {
    let n = count();
    let blocked = content::overlay_visible() || content::sidebar_open();
    match e {
        EV_NEXT => { if CUR < n { CUR += 1; } }
        EV_PREV => { if CUR > 0 { CUR -= 1; } }
        EV_TAP => { if CUR < n { DONE[CUR] = !DONE[CUR]; } }
        EV_LONG_CLICK | EV_HOLD_START => { if !blocked { CUR = first_not_done(); } }
        EV_HOLD_END => {}
        _ => return,
    }
    NEED_SEND = true;
    render(); DIRTY = false;
}

#[no_mangle] pub extern "C" fn app_stop() {}
