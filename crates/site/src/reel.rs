use crate::style::inter;
use afterdark::Look;
use rune::{Color, Cx, El, Pixels, Tween, Tx, col, el, row, text};
use std::cell::Cell;
use std::time::Duration;

/// A small page that an effect plays over, on its own, away from the site's theme.
pub struct Reel {
    pub key: &'static str,
    pub title: &'static str,
    pub look: Look,
    pub dark: bool,
    /// Stops the effect at this moment.
    pub held: Option<f32>,
    pub from: [f32; 2],
    was: Option<Pixels>,
    /// The best frame, kept as a picture so a resting card costs nothing.
    print: Option<Pixels>,
    play: Option<(Tween<f32>, f64)>,
    waiting: bool,
    size: Cell<(f32, f32)>,
    shot: (f32, f32),
    still: Cell<bool>,
    /// How many pictures came back empty in a row.
    blanks: u8,
}

impl Reel {
    pub fn new(key: &'static str, title: &'static str, look: Look) -> Self {
        Self {
            key, title, look, dark: false, held: None, from: [0.8, 0.16], was: None, print: None, play: None, waiting: false,
            size: Cell::new((0.0, 0.0)), shot: (0.0, 0.0), still: Cell::new(false), blanks: 0,
        }
    }

    pub fn busy(&self) -> bool {
        self.waiting || self.play.is_some()
    }

    pub fn view<S>(&self, cx: &Cx<S>) -> El {
        if let Some([w, h]) = cx.layout_size(self.key) {
            self.size.set((w, h));
        }
        self.still.set(cx.is_reduced_motion());
        let (w, h) = self.size.get();
        let frame = el().key(self.key).w_full().h_full();
        if w <= 0.0 {
            return frame;
        }
        if let (Some(print), None) = (&self.print, &self.play) {
            return frame.child(el().key("print").w_full().h_full().pixels(print));
        }
        let page = page(self.title, self.dark, w, h).key("sheet");
        frame.child(match (&self.was, self.held, &self.play) {
            (Some(was), Some(at), _) => page.shader(self.look.still(was, at, self.dark, self.from)),
            (Some(was), None, Some((tween, _))) => page.shader(self.look.playing(was, tween, self.dark, self.from)),
            _ => page,
        })
    }

    /// Photographs the page as it is, flips it, and plays `look` between the two.
    pub fn play<S: 'static>(s: &mut S, tx: &mut Tx, of: impl Fn(&mut S) -> &mut Reel + 'static) {
        let me = of(s);
        me.held = None;
        if me.still.get() {
            me.dark = !me.dark;
            return;
        }
        if me.waiting {
            return;
        }
        me.play = None;
        me.waiting = true;
        me.shoot(tx, me.dark, move |s: &mut S, tx| {
            let me = of(s);
            me.waiting = false;
            me.dark = !me.dark;
            let seconds = me.look.effect.seconds;
            me.play = Some((Tween::linear(0.0, 1.0, Duration::from_secs_f32(seconds)), tx.clock() + f64::from(seconds)));
            tx.wake_after(Duration::from_secs_f32(seconds));
            me
        });
    }

    /// Stops on a moment of the switch into the dark, taking the picture it needs first.
    pub fn pose<S: 'static>(s: &mut S, tx: &mut Tx, at: f32, of: impl Fn(&mut S) -> &mut Reel + 'static) {
        let me = of(s);
        if me.waiting {
            return;
        }
        me.play = None;
        me.held = Some(at);
        let size = me.size.get();
        if me.dark && me.was.is_some() && me.shot == size {
            return;
        }
        me.dark = true;
        me.shot = size;
        me.waiting = true;
        me.shoot(tx, false, move |s: &mut S, _| {
            let me = of(s);
            me.waiting = false;
            me
        });
    }

    /// Draws the best frame once, off the page, and keeps the picture.
    pub fn develop<S: 'static>(s: &mut S, tx: &mut Tx, of: impl Fn(&mut S) -> &mut Reel + 'static) {
        let me = of(s);
        if me.waiting {
            return;
        }
        me.play = None;
        me.waiting = true;
        me.shot = me.size.get();
        let (w, h) = me.shot;
        tx.capture_el(page(me.title, false, w, h), (w, h), 2.0, move |s: &mut S, was, tx| {
            let me = of(s);
            let Ok(was) = was else {
                me.waiting = false;
                me.blanks += 1;
                tx.wake_after(Duration::from_millis(120));
                return;
            };
            let sheet = page(me.title, true, w, h).shader(me.look.still(&was, me.look.effect.pose, true, me.from).hide_while_compiling());
            tx.capture_el(sheet, (w, h), 2.0, move |s: &mut S, print, tx| {
                let me = of(s);
                me.waiting = false;
                // A capture can need its own compile, and is empty until that is done.
                me.print = print.ok().filter(|p| p.to_rgba().is_some_and(|(_, _, px)| px.get(px.len() / 8 * 4 + 3).is_some_and(|a| *a > 0)));
                me.blanks = if me.print.is_some() { 0 } else { me.blanks + 1 };
                tx.wake_after(Duration::from_millis(120));
            });
        });
    }

    /// Whether the kept picture is missing or the wrong size.
    pub fn undeveloped(&self) -> bool {
        self.measured() && self.blanks < 40 && (self.print.is_none() || self.shot != self.size.get())
    }

    fn shoot<S: 'static>(&self, tx: &mut Tx, dark: bool, then: impl for<'a> FnOnce(&'a mut S, &mut Tx) -> &'a mut Reel + 'static) {
        let (w, h) = self.size.get();
        tx.capture_el(page(self.title, dark, w, h), (w, h), 2.0, move |s: &mut S, was, tx| {
            let me = then(s, tx);
            me.was = was.ok();
        });
    }

    pub fn measured(&self) -> bool {
        self.size.get().0 > 0.0
    }

    /// Lets go of a finished run. True when something changed.
    pub fn tick(&mut self, clock: f64, tx: &mut Tx) -> bool {
        match &self.play {
            Some((_, ends)) if clock >= *ends => {
                self.play = None;
                true
            }
            Some(_) => {
                tx.wake_after(Duration::from_millis(100));
                false
            }
            None => false,
        }
    }
}

/// The page in the reel. Everything is sized from its width, so a card and the hero match.
fn page(title: &'static str, dark: bool, w: f32, h: f32) -> El {
    let c = |light, night| Color::srgb(if dark { night } else { light });
    let (paper, ink, soft) = (c(0xf3f1ec, 0x101012), c(0x141414, 0xf4f3f0), c(0xe2dfd7, 0x232326));
    let wide = w / h > 1.8;
    let u = if wide { h / 56.0 } else { w / 100.0 };
    let size = if wide { 14.0 * u } else { 17.0 * u }.min(w * 0.17);
    let lines = title.lines().map(|l| text(l).font(inter(size, 600.0, size * 0.96, -size * 0.045)).color(ink).nowrap());
    let bar = |n: f32| el().size(n * u, 1.6 * u).radius(u).fill(soft);
    let tile = |fill| el().grow(1.0).h_full().radius(2.0 * u).fill(fill);
    col().size(w, h).fill(paper).padding(4.6 * u).justify_between()
        .child(row().w_full().items_center().gap(3.0 * u)
            .child(el().size(4.0 * u, 4.0 * u).radius(2.0 * u).fill(ink))
            .child(bar(9.0)).child(bar(12.0)).child(bar(7.0)))
        .child(col().children(lines))
        .child(row().w_full().h(11.0 * u).gap(2.0 * u)
            .child(tile(c(0xff5b2e, 0xff6a3d))).child(tile(soft)).child(tile(c(0x2f5bff, 0x5a7dff))).child(tile(soft)))
}
