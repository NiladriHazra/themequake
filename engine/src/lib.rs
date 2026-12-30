//! Afterdark: theme transitions that physically destroy the page.
#![no_std]
#![allow(static_mut_refs)]

mod effects;
mod glsl;
mod mesh;

#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

#[no_mangle]
pub extern "C" fn effect_count() -> u32 {
    effects::ALL.len() as u32
}
