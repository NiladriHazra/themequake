//! Light and dark switches that take the page apart. Every effect is a WGSL shader run by
//! [Rune](https://github.com/anomalyco/rune) over your live page, with the old page as its material.
//!
//! 1. Wrap the window's root in [`Afterdark::stage`].
//! 2. Call [`Afterdark::switch`] from any press.
//! 3. Call [`Afterdark::tick`] from the app's `poll`.

#![forbid(unsafe_code)]

mod effects;

pub use effects::{Control, EFFECTS, Effect, HAMMERFALL, HEAT_VISION, Look, SYMBIOTE};
pub use rune;

use rune::{Cx, El, ElementShader, Pixels, ShaderSpec, ShaderUniforms, Tween, Tx};
use std::cell::Cell;
use std::time::Duration;

const PAGE: &str = "afterdark-page";

/// The theme, and the switch in flight if there is one.
pub struct Afterdark {
    pub dark: bool,
    pub look: Look,
    run: Option<Run>,
    waiting: bool,
    warmed: Option<&'static str>,
    size: Cell<(f32, f32)>,
    still: Cell<bool>,
    held: Option<f32>,
}

struct Run {
    was: Pixels,
    progress: Tween<f32>,
    shader: ShaderSpec,
    fixed: Vec<f32>,
    ends: f64,
}

impl Afterdark {
    pub fn new(look: Look) -> Self {
        Self { dark: false, look, run: None, waiting: false, warmed: None, size: Cell::new((0.0, 0.0)), still: Cell::new(false), held: None }
    }

    pub fn is_running(&self) -> bool {
        self.waiting || self.run.is_some()
    }

    /// Freezes a switch at a moment from 0 to 1, for scrubbing. `None` lets it play and finish.
    pub fn hold(&mut self, at: Option<f32>) {
        self.held = at.map(|t| t.clamp(0.0, 1.0));
    }

    /// Wraps the page. It must fill the window, so a press lands where the pointer is.
    pub fn stage<S>(&self, cx: &Cx<S>, page: El) -> El {
        self.size.set(cx.window_size());
        self.still.set(cx.is_reduced_motion());
        let page = page.key(PAGE);
        let Some(run) = &self.run else { return page };
        let start = match self.held {
            Some(at) => ShaderUniforms::new().f32(at),
            None => ShaderUniforms::new().live_f32(&run.progress),
        };
        let uniforms = run.fixed.iter().fold(start, |u, v| u.f32(*v));
        page.shader(ElementShader::new(&run.shader).texture(&run.was).uniforms(uniforms))
    }

    /// Flips the theme with the current look, starting from the press. Under reduced motion, or
    /// when the page cannot be captured, the theme still flips, at once.
    pub fn switch<S: 'static>(state: &mut S, tx: &mut Tx, of: fn(&mut S) -> &mut Afterdark) {
        let press = tx.press_point().map(|p| (p.window_x, p.window_y));
        let me = of(state);
        if me.is_running() {
            return;
        }
        let (w, h) = me.size.get();
        if me.still.get() || w <= 0.0 || h <= 0.0 {
            me.dark = !me.dark;
            return;
        }
        let (x, y) = press.unwrap_or((w * 0.5, h * 0.5));
        me.waiting = true;
        tx.capture_subtree(PAGE, move |state: &mut S, was, tx| {
            let me = of(state);
            me.waiting = false;
            me.dark = !me.dark;
            let Ok(was) = was else { return };
            let seconds = me.look.effect.seconds;
            let mut fixed = vec![f32::from(u8::from(me.dark)), x / w, y / h];
            fixed.extend_from_slice(me.look.values());
            me.run = Some(Run {
                was,
                progress: Tween::linear(0.0, 1.0, Duration::from_secs_f32(seconds)),
                shader: me.look.effect.shader(),
                fixed,
                ends: tx.clock() + f64::from(seconds),
            });
            tx.wake_after(Duration::from_secs_f32(seconds));
        });
    }

    /// Compiles the chosen shader ahead of the press, and lets go of a finished run.
    pub fn tick(&mut self, clock: f64, tx: &mut Tx) -> bool {
        if self.warmed != Some(self.look.effect.id) {
            self.warmed = Some(self.look.effect.id);
            tx.prewarm_shader(self.look.effect.shader());
        }
        match &self.run {
            Some(run) if self.held.is_none() && clock >= run.ends => {
                self.run = None;
                true
            }
            Some(_) => {
                tx.wake_after(Duration::from_millis(120));
                false
            }
            None => false,
        }
    }
}
