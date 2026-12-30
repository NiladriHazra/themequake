#![forbid(unsafe_code)]

mod knobs;
mod reel;
mod style;

use afterdark::{Afterdark, EFFECTS, Look};
use reel::Reel;
use rune::{AppSpec, Cursor, Cx, Drag, El, Phase, Pixels, RenderTier, ScrollSpec, Tx, col, el, row, text};
use std::cell::{Cell, RefCell};
use std::time::Duration;
use style::{Ink, ink, inter, mono, orb};

const N: usize = EFFECTS.len();
/// In the order of `EFFECTS`.
const CARDS: [&str; N] = ["card-symbiote", "card-nine-lives", "card-liquid-eclipse", "card-hammerfall", "card-heat-vision"];
const TITLES: [&str; N] = ["Feed\nit.", "Here,\nkitty.", "Total\neclipse.", "Still\nworthy?", "Look\nalive."];
/// Where the hero is struck when it plays by itself.
const STRIKES: [[f32; 2]; N] = [[0.86, 0.12], [0.62, 0.3], [0.86, 0.12], [0.5, 0.5], [0.2, 0.8]];

pub struct State {
    theme: Afterdark,
    hero: Reel,
    /// Which effect the hero plays next, and when.
    next: (usize, f64),
    cards: [Reel; N],
    over: Option<usize>,
    /// The open component, if any.
    open: Option<usize>,
    studio: Reel,
    /// When the preview plays by itself after the last change.
    replay: Option<f64>,
    edited: Option<&'static str>,
    picking: Option<&'static str>,
    hsv: [f32; 3],
    shades: Pixels,
    rainbow: Pixels,
    copied: Option<f64>,
    /// The address, as the view last saw it.
    url: RefCell<Option<String>>,
    booted: bool,
    night: Cell<bool>,
    quiet: bool,
    /// What is drawing the page: `None` while the GPU is still taking over.
    tier: Cell<Option<RenderTier>>,
    /// Which effects have compiled.
    ready: Cell<[bool; N]>,
    warmed: bool,
}

impl Default for State {
    fn default() -> Self {
        Self {
            theme: Afterdark::new(Look::new(EFFECTS[2])),
            hero: Reel::new("hero", "Lights out,\nproperly.", Look::new(EFFECTS[1])),
            next: (1, 0.0),
            cards: std::array::from_fn(|n| Reel::new(CARDS[n], TITLES[n], Look::new(EFFECTS[n]))),
            over: None,
            open: None,
            studio: Reel::new("studio", TITLES[0], Look::new(EFFECTS[0])),
            replay: None,
            edited: None,
            picking: None,
            hsv: [0.0; 3],
            shades: knobs::shades(0.0),
            rainbow: knobs::rainbow(),
            copied: None,
            url: RefCell::new(None),
            booted: false,
            night: Cell::new(false),
            quiet: false,
            tier: Cell::new(None),
            ready: Cell::new([false; N]),
            warmed: false,
        }
    }
}

/// A knob moved: hold the frame that shows it best, then play once the hand rests.
fn touched(s: &mut State, tx: &mut Tx, key: &'static str) {
    s.edited = Some(key);
    s.copied = None;
    let at = s.studio.held.unwrap_or(s.studio.look.effect.pose);
    Reel::pose(s, tx, at, |s| &mut s.studio);
    if !s.quiet {
        s.replay = Some(tx.clock() + 1.1);
        tx.wake_after(Duration::from_millis(1120));
    }
}

fn open(s: &mut State, n: usize) {
    s.open = Some(n);
    s.over = None;
    s.picking = None;
    s.edited = None;
    s.copied = None;
    s.studio = Reel::new("studio", TITLES[n], Look::new(EFFECTS[n]));
    s.replay = Some(0.0);
}

fn route(s: &mut State, url: &str) {
    let id = url.split("c=").nth(1).and_then(|v| v.split('&').next());
    match EFFECTS.iter().position(|e| Some(e.id) == id) {
        Some(n) => open(s, n),
        None => s.open = None,
    }
}

fn code(s: &State) -> String {
    format!(
        "use afterdark::{{Afterdark, Look, {}}};\n\n// In your state\ntheme: Afterdark::new(\n{}\n),\n\n// Around your page, in view\ns.theme.stage(cx, page)\n\n// In poll\ns.theme.tick(clock, tx)\n\n// On any press\nAfterdark::switch(s, tx, |s| &mut s.theme)",
        s.studio.look.effect.constant,
        s.studio.look.code().lines().map(|l| format!("    {l}")).collect::<Vec<_>>().join("\n"),
    )
}

fn toggle(s: &State, i: &Ink) -> El {
    el().key("toggle").size(40.0, 40.0).radius(20.0).center().fill(i.track).hover_fill(i.fill).press_scale(0.92).cursor(Cursor::Pointer)
        .role("switch").label("Dark theme").checked(s.theme.dark).focusable(true).focus_ring(2.0, 2.0, i.accent)
        .on_press(|s: &mut State, tx: &mut Tx| Afterdark::switch(s, tx, |s| &mut s.theme))
        .child(orb(s.theme.dark, i.track, 16.0, i.text))
}

fn pill(key: &'static str, label: &'static str, strong: bool, i: &Ink) -> El {
    let (fill, color) = if strong { (i.text, i.page) } else { (i.track, i.text) };
    row().key(key).h(40.0).px(18.0).radius(20.0).center().fill(fill).press_scale(0.96).cursor(Cursor::Pointer)
        .role("button").label(label).focusable(true).focus_ring(2.0, 2.0, i.accent)
        .child(text(label).font(inter(14.0, 500.0, 20.0, -0.14)).color(color).nowrap())
}

fn home(s: &State, cx: &Cx<State>, i: &Ink, wide: f32, tall: f32) -> El {
    let phone = wide < 700.0;
    let gap = 20.0;
    // Two wide, then three. On a tablet the first one takes the row.
    let across = move |n: usize| if wide >= 960.0 { if n < 2 { 2 } else { 3 } } else if wide >= 640.0 && n > 0 { 2 } else { 1 };
    let hero = el().w_full().h((tall * 0.66).clamp(340.0, 640.0)).radius(28.0).cursor(Cursor::Pointer)
        .role("button").label("Play the next switch")
        .on_press(|s: &mut State, tx: &mut Tx| {
            if let Some(p) = tx.press_point() {
                s.hero.from = [p.x / p.w.max(1.0), p.y / p.h.max(1.0)];
            }
            strike(s, tx);
        })
        .child(s.hero.view(cx).clip_rounded(28.0));
    let size = if phone { 22.0 } else { 28.0 };
    let cards = EFFECTS.iter().enumerate().map(|(n, e)| {
        let each = ((wide - gap * (across(n) - 1) as f32) / across(n) as f32).floor();
        let tall = (each * if across(n) == 1 && !phone { 0.5 } else { 0.62 }).floor();
        col().key(e.id).w(each).gap(14.0).cursor(Cursor::Pointer)
            .role("link").label(e.name).focusable(true).focus_ring(2.0, 6.0, i.accent)
            .on_hover_change(move |s: &mut State, on, _: &mut Tx| {
                s.over = if on { Some(n) } else { s.over.filter(|o| *o != n) };
            })
            .on_press(move |s: &mut State, tx: &mut Tx| {
                open(s, n);
                let _ = tx.push_url(&format!("?c={}", EFFECTS[n].id));
            })
            .child(el().w_full().h(tall).child(s.cards[n].view(cx).clip_rounded(20.0)))
            .child(col().w_full().gap(2.0)
                .child(text(e.name).font(inter(16.0, 500.0, 24.0, -0.2)).color(i.text))
                .child(text(e.line).font(inter(14.0, 400.0, 21.0, -0.14)).color(i.muted).w_full().wrap()))
    });
    col().w_full()
        .child(hero)
        .child(text("Theme switches that take your page apart. Each one is a shader, playing over the real page.")
            .font(inter(size, 400.0, size * 1.3, -size * 0.03)).color(i.text).w_full().max_w(620.0).wrap().mt(if phone { 36.0 } else { 56.0 }))
        .child(row().w_full().flex_wrap().gap(gap).items_start().mt(if phone { 36.0 } else { 56.0 }).children(cards))
        .child(text(if s.tier.get().is_some_and(RenderTier::is_cpu) { "This browser gave the page no GPU, so the effects are off. The theme still switches." } else { "Pick one to tune it. Rust and WGSL, no images." }).font(inter(14.0, 400.0, 21.0, -0.14)).color(i.muted).w_full().wrap().mt(56.0))
}

fn scrub(s: &State, i: &Ink) -> El {
    let at = s.studio.held.unwrap_or(0.0);
    el().key("scrub").grow(1.0).h(40.0).radius(20.0).fill(i.track).cursor(Cursor::Pointer).touch_drag_axis(true)
        .role("slider").label("Moment").focusable(true).focus_ring(2.0, 2.0, i.accent)
        .range_value(f64::from(at), 0.0, 1.0).range_step(0.02)
        .on_step(|s: &mut State, n, tx: &mut Tx| {
            let at = (s.studio.held.unwrap_or(0.0) + n as f32 * 0.02).clamp(0.0, 1.0);
            s.replay = None;
            Reel::pose(s, tx, at, |s| &mut s.studio);
        })
        .on_drag(|s: &mut State, d: &mut Drag, tx: &mut Tx| {
            if d.phase != Phase::Up {
                s.replay = None;
                Reel::pose(s, tx, (d.x / d.w.max(1.0)).clamp(0.0, 1.0), |s| &mut s.studio);
            }
        })
        .child(el().key("fill").absolute(0.0, 0.0).h_full().w_frac(at.max(0.08)).radius(20.0).fill(i.fill))
        .child(row().absolute(0.0, 0.0).w_full().h_full().items_center().justify_between().px(18.0)
            .child(text("Drag through it").font(inter(14.0, 500.0, 20.0, -0.14)).color(i.text))
            .child(text(format!("{:.2} s", at * s.studio.look.effect.seconds)).font(mono(13.0, 20.0)).color(i.text)))
}

fn listing(s: &State, i: &Ink) -> El {
    let source = code(s);
    let mut lines = col().w_full();
    for (n, line) in source.lines().enumerate() {
        let hot = s.edited.is_some_and(|k| line.contains(&format!("\"{k}\"")));
        let color = if hot { i.accent } else if line.trim_start().starts_with("//") { i.muted } else { i.text };
        lines = lines.child(text(if line.is_empty() { " ".to_string() } else { line.to_string() }).key(format!("line-{n}")).font(mono(13.0, 21.0)).color(color).w_full().wrap());
    }
    let label = if s.copied.is_some() { "Copied" } else { "Copy code" };
    col().key("code").w_full().radius(20.0).fill(i.card).padding(20.0).gap(14.0)
        .child(row().w_full().items_center().justify_between()
            .child(text("Rust").font(inter(14.0, 500.0, 20.0, -0.14)).color(i.muted))
            .child(pill("copy", label, true, i).on_press(|s: &mut State, tx: &mut Tx| {
                tx.copy(code(s));
                s.copied = Some(tx.clock() + 1.6);
                tx.wake_after(Duration::from_millis(1620));
            })))
        .child(lines.selectable(true))
}

fn studio(s: &State, cx: &Cx<State>, i: &Ink, wide: f32, tall: f32) -> El {
    let effect = s.studio.look.effect;
    let split = wide >= 900.0;
    let side = 340.0;
    let width = if split { wide - side - 28.0 } else { wide };
    let stage = (width * 0.62).min((tall - 190.0).max(260.0)).floor();
    let preview = col().w(width).gap(12.0)
        .child(el().w_full().h(stage).radius(24.0).cursor(Cursor::Pointer).role("button").label("Play from here")
            .on_press(|s: &mut State, tx: &mut Tx| {
                if let Some(p) = tx.press_point() {
                    s.studio.from = [p.x / p.w.max(1.0), p.y / p.h.max(1.0)];
                }
                s.replay = None;
                Reel::play(s, tx, |s| &mut s.studio);
            })
            .child(s.studio.view(cx).clip_rounded(24.0)))
        .child(row().w_full().gap(10.0)
            .child(pill("play", "Play", true, i).on_press(|s: &mut State, tx: &mut Tx| {
                s.replay = None;
                Reel::play(s, tx, |s| &mut s.studio);
            }))
            .child(scrub(s, i)));
    let panel = col().w(if split { side } else { wide }).gap(20.0)
        .child(col().w_full().gap(4.0)
            .child(text(effect.name).font(inter(32.0, 600.0, 38.0, -1.1)).color(i.text))
            .child(text(effect.line).font(inter(15.0, 400.0, 22.0, -0.18)).color(i.muted).w_full().wrap()))
        .child(knobs::all(s, i))
        .child(row().gap(10.0).flex_wrap()
            .child(pill("whole", "Switch this whole page", false, i).on_press(|s: &mut State, tx: &mut Tx| {
                s.theme.look = s.studio.look.clone();
                Afterdark::switch(s, tx, |s| &mut s.theme);
            }))
            .child(pill("reset", "Reset", false, i).on_press(|s: &mut State, tx: &mut Tx| {
                s.studio.look = Look::new(s.studio.look.effect);
                s.picking = None;
                touched(s, tx, "");
            })));
    let top = if split { row().items_start() } else { col() };
    col().w_full().gap(28.0)
        .child(top.w_full().gap(28.0).child(preview).child(panel))
        .child(listing(s, i))
}

fn view(s: &State, cx: &mut Cx<State>) -> El {
    *s.url.borrow_mut() = cx.current_url().map(str::to_string);
    s.night.set(cx.system_dark());
    s.tier.set(cx.render_tier());
    s.ready.set(EFFECTS.map(|e| cx.is_shader_ready(&e.shader())));
    if cx.current_url().is_some_and(|u| u.contains("slow")) {
        cx.time_scale(0.08);
    }
    let i = ink(s.theme.dark);
    let (w, h) = cx.window_size();
    let side = if w < 700.0 { 16.0 } else { 32.0 };
    let wide = (w - side * 2.0).min(1240.0).floor();
    let brand = row().items_center().gap(8.0)
        .child(text("Afterdark").font(inter(16.0, 600.0, 22.0, -0.3)).color(i.text))
        .key("brand").cursor(Cursor::Pointer).role("link").label("Afterdark").focusable(true).focus_ring(2.0, 4.0, i.accent)
        .on_press(|s: &mut State, tx: &mut Tx| {
            if s.open.take().is_some() {
                let _ = tx.push_url("?");
            }
        });
    let crumb = s.open.map(|n| text(format!("/  {}", EFFECTS[n].name)).font(inter(16.0, 400.0, 22.0, -0.2)).color(i.muted));
    let header = row().w_full().h(72.0).items_center().justify_between()
        .child(row().items_center().gap(8.0).child(brand).children(crumb))
        .child(toggle(s, &i));
    let (key, body) = match s.open {
        Some(_) => ("studio-page", studio(s, cx, &i, wide, h)),
        None => ("home-page", home(s, cx, &i, wide, h)),
    };
    let page = col().w_full().h_full().fill(i.page)
        .child(col().key(key).w_full().h_full().scroll(ScrollSpec { stick_bottom: false })
            .child(col().w_full().items_center()
                .child(col().w(wide).pb(72.0).child(header).child(body))));
    s.theme.stage(cx, page)
}

fn strike(s: &mut State, tx: &mut Tx) {
    if s.hero.busy() {
        return;
    }
    let (n, _) = s.next;
    s.hero.look = Look::new(EFFECTS[n]);
    s.next = ((n + 1) % EFFECTS.len(), tx.clock() + f64::from(EFFECTS[n].seconds) + 2.4);
    Reel::play(s, tx, |s| &mut s.hero);
}

fn poll(s: &mut State, clock: f64, tx: &mut Tx) -> bool {
    let mut changed = false;
    if !s.booted {
        let Some(url) = s.url.borrow().clone() else {
            tx.wake_after(Duration::from_millis(30));
            return false;
        };
        s.booted = true;
        s.theme.dark = s.night.get();
        s.quiet = url.contains("still");
        s.next.1 = clock + 1.2;
        route(s, &url);
        changed = true;
    }
    changed |= s.theme.tick(clock, tx);
    let gpu = s.tier.get().is_some_and(|t| !t.is_cpu());
    if gpu && !s.warmed {
        s.warmed = true;
        tx.prewarm_shaders(EFFECTS.iter().map(|e| e.shader()));
    }
    let ready = if gpu { s.ready.get() } else { [false; N] };
    if s.tier.get().is_none() || (gpu && ready.contains(&false)) {
        // Nothing announces a finished compile, so look again shortly.
        tx.wake_after(Duration::from_millis(80));
        changed = true;
    }
    if s.copied.is_some_and(|until| clock >= until) {
        s.copied = None;
        changed = true;
    }
    if s.open.is_some() {
        changed |= s.studio.tick(clock, tx);
        if !s.studio.measured() {
            tx.wake_after(Duration::from_millis(30));
            return true;
        }
        let able = s.open.is_some_and(|n| ready[n]);
        if let Some(at) = s.replay.filter(|at| able && clock >= *at) {
            s.replay = None;
            if s.quiet {
                let pose = s.studio.look.effect.pose;
                Reel::pose(s, tx, pose, |s| &mut s.studio);
            } else {
                if at > 0.0 {
                    s.studio.dark = false;
                }
                Reel::play(s, tx, |s| &mut s.studio);
            }
            changed = true;
        }
        return changed;
    }
    changed |= s.hero.tick(clock, tx);
    for n in 0..N {
        changed |= s.cards[n].tick(clock, tx);
    }
    if let Some(n) = s.over.filter(|n| ready[*n] && !s.cards[*n].busy()) {
        s.cards[n].dark = false;
        Reel::play(s, tx, move |s| &mut s.cards[n]);
        changed = true;
    }
    // One picture at a time, so opening the page never asks the GPU for five at once.
    if !s.cards.iter().any(Reel::busy) && !s.hero.busy()
        && let Some(n) = (0..N).find(|n| ready[*n] && s.cards[*n].undeveloped())
    {
        Reel::develop(s, tx, move |s| &mut s.cards[n]);
        changed = true;
    }
    if !s.hero.measured() || !s.cards.iter().all(Reel::measured) {
        tx.wake_after(Duration::from_millis(30));
        return true;
    }
    if !s.quiet && ready[s.next.0] && !s.theme.is_running() && !s.hero.busy() {
        if clock >= s.next.1 {
            s.hero.from = STRIKES[s.next.0];
            strike(s, tx);
            changed = true;
        } else {
            tx.wake_after(Duration::from_secs_f64((s.next.1 - clock).max(0.02)));
        }
    }
    changed
}

fn spec() -> AppSpec<State> {
    AppSpec { poll: Some(poll), min_size: Some((320.0, 400.0)), ..AppSpec::new("Afterdark", (1120.0, 760.0), State::default, view) }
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
    if let Err(error) = rune::App::new(spec()).on_url_change(|s, url, _| route(s, url)).try_run() {
        log_error(&error.to_string());
    }
    #[cfg(not(target_arch = "wasm32"))]
    rune::run(spec());
}
