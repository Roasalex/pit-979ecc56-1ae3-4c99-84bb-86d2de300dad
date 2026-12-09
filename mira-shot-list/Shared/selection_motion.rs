// Presentation-only selection motion. Callers update focus and activate items
// immediately; this geometry never owns input or defers navigation.
pub const DURATION_MS: u32 = 150;
// The first frame after input already shows movement, a frame's worth in.
pub const HEAD_START_MS: u32 = 40;

pub struct Motion {
    scope: u32,
    ready: bool,
    started: u32,
    from: [f32; 4],
    to: [f32; 4],
}

// Ease out: moves at once, then settles.
fn ease(t: f32) -> f32 {
    let u = 1.0 - t.clamp(0.0, 1.0);
    1.0 - u * u * u
}

// The marker's long axis: 0 for underlines, 1 for list rails.
fn long_axis(rect: &[f32; 4]) -> usize { if rect[2] >= rect[3] { 0 } else { 1 } }

impl Motion {
    pub const fn new() -> Self {
        Self { scope: 0, ready: false, started: 0, from: [0.0; 4], to: [0.0; 4] }
    }

    pub fn set_scope(&mut self, scope: u32) {
        if scope != self.scope || scope == 0 {
            self.scope = scope;
            self.ready = false;
        }
    }

    pub fn active(&self, now: u32) -> bool {
        self.ready && self.from != self.to && now.wrapping_sub(self.started) < DURATION_MS
    }

    /// Milliseconds of the move still to come.
    pub fn remaining(&self, now: u32) -> u32 {
        if self.active(now) { DURATION_MS - now.wrapping_sub(self.started) } else { 0 }
    }

    fn position(&self, now: u32) -> [f32; 4] {
        let t = (now.wrapping_sub(self.started) as f32 / DURATION_MS as f32).min(1.0);
        let travel = ease(t);
        let lead = ease(t / 0.7);
        let tail = ease((t - 0.2) / 0.8);
        let mut out = [0.0; 4];
        for i in 0..4 { out[i] = self.from[i] + (self.to[i] - self.from[i]) * travel; }
        // Stretch along the marker's long axis; its trailing edge catches up
        // without overshooting either item. This also works for list rails.
        let axis = long_axis(&self.to);
        let size = axis + 2;
        let forward = self.to[axis] >= self.from[axis];
        let start_t = if forward { tail } else { lead };
        let end_t = if forward { lead } else { tail };
        out[axis] = self.from[axis] + (self.to[axis] - self.from[axis]) * start_t;
        let end_from = self.from[axis] + self.from[size];
        let end_to = self.to[axis] + self.to[size];
        out[size] = (end_from + (end_to - end_from) * end_t - out[axis]).max(1.0);
        out
    }

    pub fn target(&mut self, rect: [i32; 4], now: u32) -> [i32; 4] {
        let target = rect.map(|v| v as f32);
        if !self.ready {
            self.from = target;
            self.to = target;
            self.started = now;
            self.ready = true;
        } else if target != self.to {
            let from = self.position(now);
            // Glide only along the marker's own line. A move to another row
            // or column (a grid wrap, say) jumps rather than crossing the screen.
            let axis = long_axis(&target);
            let same_line = long_axis(&from) == axis && (from[1 - axis] - target[1 - axis]).abs() < 1.0;
            self.from = if same_line { from } else { target };
            self.to = target;
            self.started = now.wrapping_sub(HEAD_START_MS);
        }
        self.position(now).map(|v| (v + 0.5) as i32)
    }
}
