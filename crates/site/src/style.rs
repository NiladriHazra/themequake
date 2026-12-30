use rune::tok::{Family, OpticalSize, TextStyle};
use rune::{Color, El, el};

pub struct Ink {
    pub page: Color,
    pub card: Color,
    pub track: Color,
    pub fill: Color,
    pub text: Color,
    pub muted: Color,
    pub accent: Color,
}

pub fn ink(dark: bool) -> Ink {
    let c = |light, night| Color::srgb(if dark { night } else { light });
    Ink {
        page: c(0xffffff, 0x0b0b0b),
        card: c(0xf6f6f5, 0x161616),
        track: c(0xefefee, 0x1e1e1e),
        fill: c(0xdededc, 0x323232),
        text: c(0x111111, 0xf5f5f5),
        muted: c(0x6b6b69, 0x9a9a98),
        accent: c(0x0a66d8, 0x7fb4ff),
    }
}

pub fn inter(size: f32, weight: f32, line_height: f32, tracking: f32) -> TextStyle {
    face(Family::Sans, size, weight, line_height, tracking)
}

pub fn mono(size: f32, line_height: f32) -> TextStyle {
    face(Family::Mono, size, 400.0, line_height, 0.0)
}

fn face(family: Family, size: f32, weight: f32, line_height: f32, tracking: f32) -> TextStyle {
    TextStyle { size, weight, family, line_height, tracking, variations: "", features: "", optical_size: OpticalSize::Auto, italic: false }
}

/// A sun that slides into a crescent.
pub fn orb(dark: bool, behind: Color, size: f32, color: Color) -> El {
    let (bite, at) = if dark { (size * 0.86, size * 0.34) } else { (0.0, size) };
    el().key("orb").size(size, size).radius(size / 2.0).fill(color)
        .child(el().key("bite").size(bite, bite).radius(bite / 2.0).fill(behind).absolute(at, if dark { -size * 0.12 } else { 0.0 }))
}
