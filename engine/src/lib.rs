//! The physics of Themequake. Everything heavy is worked out once when the button is pressed and kept as
//! frames, so an effect can play forwards, backwards or stand still without simulating again.

mod cloth;
mod pile;
mod shatter;

use std::cell::UnsafeCell;

struct Shared(UnsafeCell<Vec<f32>>);
unsafe impl Sync for Shared {}
static OUT: Shared = Shared(UnsafeCell::new(Vec::new()));
static INPUT: Shared = Shared(UnsafeCell::new(Vec::new()));

// Wasm here has one thread, and JavaScript never holds these across a call.
#[allow(clippy::mut_from_ref)]
fn out() -> &'static mut Vec<f32> {
    unsafe { &mut *OUT.0.get() }
}
fn input() -> &'static mut Vec<f32> {
    unsafe { &mut *INPUT.0.get() }
}

pub struct Rng(pub u32);
impl Rng {
    pub fn next(&mut self) -> f32 {
        self.0 = self.0.wrapping_add(0x6d2b79f5);
        let mut t = (self.0 ^ (self.0 >> 15)).wrapping_mul(1 | self.0);
        t = t.wrapping_add((t ^ (t >> 7)).wrapping_mul(61 | t)) ^ t;
        ((t ^ (t >> 14)) as f32) / 4294967296.0
    }
}

#[no_mangle]
pub extern "C" fn result() -> *const f32 {
    out().as_ptr()
}
/// Room for `n` numbers from JavaScript.
#[no_mangle]
pub extern "C" fn room(n: usize) -> *mut f32 {
    let v = input();
    v.clear();
    v.resize(n, 0.0);
    v.as_mut_ptr()
}
#[no_mangle]
pub extern "C" fn shatter(seed: u32, x: f32, y: f32, w: f32, h: f32, count: usize, pull: f32) -> usize {
    shatter::run(out(), seed, x, y, w, h, count, pull);
    out().len()
}
#[no_mangle]
pub extern "C" fn cloth(w: f32, h: f32, x: f32, y: f32, stiff: f32, flutter: f32) -> usize {
    cloth::bake(w, h, x, y, stiff, flutter)
}
#[no_mangle]
pub extern "C" fn cloth_at(t: f32) -> usize {
    cloth::at(out(), t);
    out().len()
}
#[no_mangle]
pub extern "C" fn pile(w: f32, h: f32, gravity: f32, bounce: f32, kick: f32, x: f32, y: f32) -> usize {
    pile::bake(input(), w, h, gravity, bounce, kick, x, y)
}
#[no_mangle]
pub extern "C" fn pile_at(t: f32) -> usize {
    pile::at(out(), t);
    out().len()
}
