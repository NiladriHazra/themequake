#![no_std]
#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

// Seed a repeatable, seamless noise texture. Four independent channels per texel.
static mut TILE: [u8; 256 * 256 * 4] = [0; 256 * 256 * 4];
#[no_mangle]
pub extern "C" fn noise(mut seed: u32) -> *const u8 {
    let ptr = core::ptr::addr_of_mut!(TILE).cast::<u8>();
    for i in 0..256 * 256 * 4 {
        seed ^= seed << 13;
        seed ^= seed >> 17;
        seed ^= seed << 5;
        unsafe { ptr.add(i).write(seed as u8) }
    }
    ptr
}
#[no_mangle]
pub extern "C" fn sweep(t: f32, mode: u32) -> f32 {
    let x = t.clamp(0., 1.);
    let cubic = x * x * (3. - 2. * x);
    match mode {
        1 => x,
        2 => cubic,
        3 => x * x,
        _ => 0.55 * x + 0.45 * cubic,
    }
}
// Clustered murmuration: quadratic flight paths and triangular wing strokes.
#[no_mangle]
pub extern "C" fn bird(i: u32, t: f32, field: u32) -> f32 {
    let r = |k: u32| unsafe { TILE[(i * 7 + k) as usize % 262144] as f32 / 255. };
    let a = t * 2.7 - r(0) * 1.2;
    match field {
        0 => a - 0.24,
        1 => r(1) * 1.45 - 0.18 - 0.38 * a + 0.4 * a * a + r(2) * 0.13,
        2 => 0.009 + 0.066 * r(3) * r(3),
        _ => {
            let f = t * (7. + r(4) * 8.) + r(5);
            ((f - f as i32 as f32) * 2. - 1.).abs() * 1.7 - 0.65
        }
    }
}
