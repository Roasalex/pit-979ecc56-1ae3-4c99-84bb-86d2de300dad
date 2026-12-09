//! Shared reading pace and motion for rich outputs and agent replies.
pub const START_DELAY_MS: u32 = 2000;
pub const FRAME_MS: i32 = 33;

pub fn step(elapsed: u32, delay: &mut u32, remainder: &mut u32) -> i32 {
    // A sleeping display or stalled frame must not skip unread content.
    if elapsed > 250 { return 0; }
    let waiting = (*delay).min(elapsed);
    *delay -= waiting;
    *remainder += (elapsed - waiting) * 306;
    let pixels = (*remainder / 10000) as i32;
    *remainder %= 10000;
    pixels
}

pub fn advance(elapsed: u32, target: i32, minimum: i32, maximum: i32,
               position: &mut f32, velocity: &mut f32) -> i32 {
    let target = target.clamp(minimum, maximum) as f32;
    let mut remaining = elapsed.min(120);
    let omega = 2.0 / 0.130;
    while remaining > 0 {
        let slice = remaining.min(20);
        let dt = slice as f32 / 1000.0;
        let x = omega * dt;
        let decay = 1.0 / (1.0 + x + 0.48 * x * x + 0.235 * x * x * x);
        let delta = *position - target;
        let impulse = (*velocity + omega * delta) * dt;
        *velocity = (*velocity - omega * impulse) * decay;
        *position = target + (delta + impulse) * decay;
        remaining -= slice;
    }
    *position = (*position).clamp(minimum as f32, maximum as f32);
    if (*position - target).abs() < 0.35 && velocity.abs() < 4.0 {
        *position = target; *velocity = 0.0;
    }
    (*position + if *position < 0.0 { -0.5 } else { 0.5 }) as i32
}
