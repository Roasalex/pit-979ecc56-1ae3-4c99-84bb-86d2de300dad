//! The universal page title. Every screen that names itself puts its title
//! here, in this face, so a chosen item's name can lift straight into it.
// every app that compiles this module uses a subset of it, so per-app dead code is expected.
#![allow(dead_code)]
pub const X: i32 = 30;
pub const Y: i32 = 48;
/// The 32 px face, `mira.text` font 2.
pub const FONT: i32 = 2;
pub const HEIGHT: i32 = 47;
pub const SPACING: i32 = 32;
pub const INK: i32 = 15;

pub const LIFT_MS: u32 = 240;
pub fn ease(t: f32) -> f32 {
    let u = 1.0 - t.clamp(0.0, 1.0);
    1.0 - u * u * u
}

/// Continue Home's title lift after the content app has already opened.
/// Only presentation changes: app input and data loading remain live.
pub struct Entrance { x: i32, y: i32, font: i32, elapsed: u32 }
impl Entrance {
    pub const fn new() -> Self { Self { x: X, y: Y + 16, font: FONT, elapsed: 0 } }
    pub fn from_context(context: &[u8]) -> Self {
        if context.len() != 8 || context[0] != b'T' { return Self::new(); }
        Self {
            x: u16::from_le_bytes([context[1], context[2]]).min(640) as i32,
            y: u16::from_le_bytes([context[3], context[4]]).min(480) as i32,
            font: (context[5] as i32).min(3),
            elapsed: u16::from_le_bytes([context[6], context[7]]) as u32,
        }
    }
    pub fn active(&self) -> bool { self.elapsed < LIFT_MS }
    pub fn tick(&mut self, ms: u32) -> bool {
        let changed = self.active();
        self.elapsed = self.elapsed.saturating_add(ms);
        changed
    }
    pub unsafe fn draw(&self, name: &[u8]) {
        let travel = ease(self.elapsed as f32 / LIFT_MS as f32);
        let x = self.x + ((X - self.x) as f32 * travel) as i32;
        let y = self.y + ((Y - self.y) as f32 * travel) as i32;
        if self.font == FONT {
            draw_text(x, y, 640 - x, HEIGHT, INK, FONT, 0, SPACING, name.as_ptr(), name.len() as i32);
        } else {
            let grow = ((travel - 0.5) / 0.5).clamp(0.0, 1.0);
            let old_ink = (INK as f32 * (1.0 - grow) + 0.5) as i32;
            let new_ink = (INK as f32 * grow + 0.5) as i32;
            if old_ink > 0 { draw_text(x, y, 640 - x, 60, old_ink, self.font, 0, 27, name.as_ptr(), name.len() as i32); }
            if new_ink > 0 { draw_text(x, y, 640 - x, HEIGHT, new_ink, FONT, 0, SPACING, name.as_ptr(), name.len() as i32); }
        }
    }
}

#[link(wasm_import_module = "mira")]
extern "C" {
    #[link_name = "text"]
    fn draw_text(x:i32,y:i32,w:i32,h:i32,c:i32,f:i32,a:i32,s:i32,p:*const u8,n:i32);
}
