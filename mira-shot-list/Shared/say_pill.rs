//! Shared native-font placement for every SAY pill.
// this file ships in the app SDK guide, so items the shell doesn't call are still public SDK surface.
#![allow(dead_code)]
pub const CAROUSEL_MS: u32 = 4_000;
const FADE_MS: u32 = 250;

/// Hold each example, fade it out, then fade the next one in. The pill stays lit.
pub fn carousel(elapsed: u32, count: usize) -> (usize, i32) {
    if count <= 1 { return (0, 15); }
    let phase = elapsed % CAROUSEL_MS;
    let ink = if phase < FADE_MS && elapsed >= CAROUSEL_MS {
        15 * phase / FADE_MS
    } else if phase > CAROUSEL_MS - FADE_MS {
        15 * (CAROUSEL_MS - phase) / FADE_MS
    } else { 15 };
    ((elapsed / CAROUSEL_MS) as usize % count, ink as i32)
}

/// Fast frames only during a fade; wake on time for the next fade to begin.
pub fn carousel_interval(elapsed: u32, count: usize) -> u32 {
    if count <= 1 { return 500; }
    let phase = elapsed % CAROUSEL_MS;
    if (phase < FADE_MS && elapsed >= CAROUSEL_MS) || phase >= CAROUSEL_MS - FADE_MS { 33 }
    else { (CAROUSEL_MS - FADE_MS - phase).min(500).max(1) }
}

#[link(wasm_import_module = "mira")]
extern "C" {
    #[link_name = "text"]
    fn draw_text(x:i32,y:i32,w:i32,h:i32,color:i32,font:i32,align:i32,spacing:i32,text:*const u8,len:i32);
}

pub unsafe fn label(x: i32, y: i32) {
    // F18 capitals occupy 13px, starting 1px below the font origin.
    // This places their visible ink centrally inside the 58×28 pill.
    draw_text(x, y + 7, 58, 18, 0, 1, 1, 18, b"SAY".as_ptr(), 3);
}
