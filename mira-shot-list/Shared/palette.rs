//! Selection contrast shared by the resident shell and bundled SDK apps (0–15 luminance).
// every app that compiles this module uses a subset of it, so per-app dead code is expected.
#![allow(dead_code)]
pub const UNFOCUSED: i32 = 5;
