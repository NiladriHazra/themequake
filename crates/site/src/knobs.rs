use crate::style::{Ink, inter, mono};
use crate::{State, touched};
use afterdark::Control;
use rune::{Color, Cursor, Drag, El, Phase, Pixels, Tx, col, el, row, text};

pub fn hsv(rgb: u32) -> [f32; 3] {
    let [r, g, b] = [16, 8, 0].map(|n| ((rgb >> n) & 255) as f32 / 255.0);
    let (top, low) = (r.max(g).max(b), r.min(g).min(b));
    let d = top - low;
    let h = if d == 0.0 { 0.0 } else if top == r { ((g - b) / d).rem_euclid(6.0) } else if top == g { (b - r) / d + 2.0 } else { (r - g) / d + 4.0 };
    [h / 6.0, if top == 0.0 { 0.0 } else { d / top }, top]
}

pub fn rgb([h, s, v]: [f32; 3]) -> u32 {
    [5.0, 3.0, 1.0].iter().fold(0, |out, n| {
        let k = (n + h * 6.0) % 6.0;
        (out << 8) | ((v - v * s * k.min(4.0 - k).clamp(0.0, 1.0)) * 255.0).round() as u32
    })
}

fn picture(w: u32, h: u32, at: impl Fn(f32, f32) -> [f32; 3]) -> Pixels {
    let mut out = Vec::with_capacity((w * h * 4) as usize);
    for y in 0..h {
        for x in 0..w {
            let c = rgb(at(x as f32 / (w - 1) as f32, y as f32 / (h.max(2) - 1) as f32));
            out.extend([(c >> 16) as u8, (c >> 8) as u8, c as u8, 255]);
        }
    }
    Pixels::from_rgba(w, h, out)
}

pub fn rainbow() -> Pixels {
    picture(180, 2, |x, _| [x * 0.999, 1.0, 1.0])
}

pub fn shades(hue: f32) -> Pixels {
    picture(64, 48, move |x, y| [hue, x, 1.0 - y])
}

fn shown(v: f32) -> String {
    let v = (v * 100.0).round() / 100.0;
    format!("{v}")
}

/// The whole row is the slider, with its name and value inside.
pub fn slide(key: &'static str, label: &'static str, [min, max, step]: [f32; 3], value: f32, i: &Ink) -> El {
    let at = (value - min) / (max - min);
    let to = move |x: f32| (min + ((x.clamp(0.0, 1.0) * (max - min)) / step).round() * step).clamp(min, max);
    el().key(key).w_full().h(44.0).radius(12.0).fill(i.track).cursor(Cursor::Pointer)
        .role("slider").label(label).focusable(true).focus_ring(2.0, 2.0, i.accent)
        .range_value(f64::from(value), f64::from(min), f64::from(max)).range_step(f64::from(step))
        .on_step(move |s: &mut State, n, tx: &mut Tx| {
            s.studio.look = s.studio.look.clone().set(key, value + n as f32 * step);
            touched(s, tx, key);
        })
        .touch_drag_axis(true)
        .on_drag(move |s: &mut State, d: &mut Drag, tx: &mut Tx| {
            if d.phase != Phase::Up {
                s.studio.look = s.studio.look.clone().set(key, to(d.x / d.w.max(1.0)));
                touched(s, tx, key);
            }
        })
        .child(el().key("fill").absolute(0.0, 0.0).h_full().w_frac(at.max(0.03)).radius(12.0).fill(i.fill))
        .child(row().absolute(0.0, 0.0).w_full().h_full().items_center().justify_between().px(14.0)
            .child(text(label).font(inter(14.0, 500.0, 20.0, -0.14)).color(i.text))
            .child(text(shown(value)).font(mono(13.0, 20.0)).color(i.text)))
}

/// A colour, and the picker under it while it is open.
pub fn tint(s: &State, key: &'static str, label: &'static str, i: &Ink) -> El {
    let now = s.studio.look.color(key).unwrap_or_default();
    let open = s.picking == Some(key);
    let head = row().key("head").w_full().h(44.0).radius(12.0).fill(i.track).items_center().px(14.0).gap(10.0).cursor(Cursor::Pointer)
        .role("button").label(label).focusable(true).focus_ring(2.0, 2.0, i.accent)
        .on_press(move |s: &mut State| {
            s.picking = if s.picking == Some(key) { None } else { Some(key) };
            s.hsv = hsv(s.studio.look.color(key).unwrap_or_default());
            s.shades = shades(s.hsv[0]);
        })
        .child(text(label).font(inter(14.0, 500.0, 20.0, -0.14)).color(i.text).grow(1.0))
        .child(text(format!("#{now:06x}")).font(mono(13.0, 20.0)).color(i.text))
        .child(el().size(22.0, 22.0).radius(7.0).fill(Color::srgb(now)).border(1.0, i.fill));
    let box_ = col().key(key).w_full().gap(8.0).child(head);
    if !open {
        return box_;
    }
    let [h, sat, v] = s.hsv;
    let dot = |x: f32, y: f32| el().key("dot").size(18.0, 18.0).radius(9.0).fill(Color::srgb(now)).border(2.5, Color::srgb(0xffffff))
        .shadow(1.0, 4.0, Color::srgb(0x000000)).absolute_frac(x, y).live_nudge();
    let pick = move |s: &mut State, tx: &mut Tx| {
        s.studio.look = s.studio.look.clone().tint(key, rgb(s.hsv));
        touched(s, tx, key);
    };
    box_
        .child(el().key("shades").w_full().h(132.0).radius(12.0).pixels(&s.shades).cursor(Cursor::Pointer).label("Shade")
            .on_drag(move |s: &mut State, d: &mut Drag, tx: &mut Tx| {
                s.hsv[1] = (d.x / d.w.max(1.0)).clamp(0.0, 1.0);
                s.hsv[2] = 1.0 - (d.y / d.h.max(1.0)).clamp(0.0, 1.0);
                pick(s, tx);
            })
            .child(dot(sat, 1.0 - v)))
        .child(el().key("hue").w_full().h(22.0).radius(11.0).pixels(&s.rainbow).cursor(Cursor::Pointer).label("Hue").touch_drag_axis(true)
            .on_drag(move |s: &mut State, d: &mut Drag, tx: &mut Tx| {
                s.hsv[0] = (d.x / d.w.max(1.0)).clamp(0.0, 0.999);
                s.shades = shades(s.hsv[0]);
                pick(s, tx);
            })
            .child(dot(h, 0.5)))
}

trait Nudge {
    fn live_nudge(self) -> Self;
}
impl Nudge for El {
    /// Centres a dot on the point it is placed at.
    fn live_nudge(self) -> Self {
        self.live_offset(&rune::Live::new([-9.0, -9.0]))
    }
}

pub fn all(s: &State, i: &Ink) -> El {
    col().w_full().gap(8.0).children(s.studio.look.effect.controls.iter().map(|c| match *c {
        Control::Color { key, label, .. } => tint(s, key, label, i),
        Control::Range { key, label, min, max, step, value } => slide(key, label, [min, max, step], s.studio.look.range(key).unwrap_or(value), i),
    }))
}
