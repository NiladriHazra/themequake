#![forbid(unsafe_code)]

use afterdark::{Afterdark, EFFECTS, Look};
use rune::tok::{Family, OpticalSize, TextStyle};
use rune::{AppSpec, Color, Cx, El, Tx, col, el, row, text};

/// `?at=0.5` freezes every switch at that moment, for looking at single frames.
static HELD: std::sync::OnceLock<Option<f32>> = std::sync::OnceLock::new();

struct State {
    theme: Afterdark,
}

impl Default for State {
    fn default() -> Self {
        Self { theme: Afterdark::new(Look::new(EFFECTS[0])) }
    }
}

struct Ink {
    page: Color,
    card: Color,
    text: Color,
    muted: Color,
}

fn ink(dark: bool) -> Ink {
    let c = |light, night| Color::srgb(if dark { night } else { light });
    Ink { page: c(0xffffff, 0x0b0b0b), card: c(0xf5f5f4, 0x191919), text: c(0x111111, 0xf5f5f5), muted: c(0x6b6b69, 0x9a9a98) }
}

fn inter(size: f32, weight: f32, line_height: f32, tracking: f32) -> TextStyle {
    TextStyle { size, weight, family: Family::Sans, line_height, tracking, variations: "", features: "", optical_size: OpticalSize::Auto, italic: false }
}

fn view(s: &State, cx: &mut Cx<State>) -> El {
    if cx.current_url().is_some_and(|u| u.contains("slow")) {
        cx.time_scale(0.08);
    }
    HELD.get_or_init(|| cx.current_url().and_then(|u| u.split("at=").nth(1)).and_then(|v| v.split('&').next()).and_then(|v| v.parse().ok()));
    let i = ink(s.theme.dark);
    let toggle = el().size(40.0, 40.0).radius(20.0).fill(i.text).key("toggle").label("Switch theme").on_press(|s: &mut State, tx: &mut Tx| {
        Afterdark::switch(s, tx, |s| &mut s.theme);
    });
    let cards = EFFECTS.iter().enumerate().map(|(n, e)| {
        col().key(e.id).flex_basis(0.0).min_w(0.0).grow(1.0).h(200.0).radius(20.0).fill(i.card).px(20.0).pt(20.0).gap(6.0)
            .child(text(e.name).font(inter(16.0, 500.0, 22.0, -0.2)).color(i.text))
            .child(text(e.line).font(inter(14.0, 400.0, 20.0, -0.14)).color(i.muted).w_full().wrap())
            .on_press(move |s: &mut State, tx: &mut Tx| {
                s.theme.look = Look::new(EFFECTS[n]);
                Afterdark::switch(s, tx, |s| &mut s.theme);
            })
    });
    let page = col().w_full().h_full().fill(i.page).px(32.0)
        .child(row().w_full().h(64.0).items_center().justify_between()
            .child(text("Afterdark").font(inter(16.0, 600.0, 22.0, -0.3)).color(i.text))
            .child(toggle))
        .child(text("Lights out, properly.").font(inter(64.0, 600.0, 68.0, -2.6)).color(i.text).mt(56.0).max_w(560.0))
        .child(row().w_full().gap(16.0).mt(64.0).children(cards));
    s.theme.stage(cx, page)
}

fn poll(s: &mut State, clock: f64, tx: &mut Tx) -> bool {
    s.theme.hold(HELD.get().copied().flatten());
    s.theme.tick(clock, tx)
}

fn spec() -> AppSpec<State> {
    AppSpec { poll: Some(poll), ..AppSpec::new("Afterdark", (1120.0, 760.0), State::default, view) }
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen::prelude::wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console, js_name = error)]
    fn log_error(message: &str);
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen::prelude::wasm_bindgen(start))]
pub fn start() {
    #[cfg(target_arch = "wasm32")]
    if let Err(error) = rune::App::new(spec()).try_run() {
        log_error(&error.to_string());
    }
    #[cfg(not(target_arch = "wasm32"))]
    rune::run(spec());
}
