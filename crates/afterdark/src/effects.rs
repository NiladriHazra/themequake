use rune::{ElementShader, Pixels, ShaderSpec, ShaderUniforms, Tween};

/// One knob of an effect. The same list draws the customizer, fills the shader and writes the code.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Control {
    Color { key: &'static str, label: &'static str, value: u32 },
    Range { key: &'static str, label: &'static str, min: f32, max: f32, step: f32, value: f32 },
}

pub struct Effect {
    pub id: &'static str,
    pub name: &'static str,
    pub line: &'static str,
    pub seconds: f32,
    /// The moment, from 0 to 1, that shows the effect best in a still.
    pub pose: f32,
    /// The name of its static, for written-out code.
    pub constant: &'static str,
    pub controls: &'static [Control],
    wgsl: &'static str,
}

impl Effect {
    pub fn shader(&self) -> ShaderSpec {
        ShaderSpec::new(self.wgsl)
    }
}

macro_rules! wgsl {
    ($file:literal) => {
        concat!(include_str!("wgsl/common.wgsl"), include_str!(concat!("wgsl/", $file, ".wgsl")))
    };
}
const fn color(key: &'static str, label: &'static str, value: u32) -> Control {
    Control::Color { key, label, value }
}
const fn range(key: &'static str, label: &'static str, [min, max, step]: [f32; 3], value: f32) -> Control {
    Control::Range { key, label, min, max, step, value }
}

pub static SYMBIOTE: Effect = Effect {
    id: "symbiote",
    name: "Symbiote",
    line: "Black goo grows from your click, finds a face, and swallows the page.",
    seconds: 2.9,
    pose: 0.5,
    constant: "SYMBIOTE",
    controls: &[
        range("tendrils", "Tendrils", [1.0, 9.0, 0.5], 4.5),
        range("teeth", "Teeth", [5.0, 17.0, 1.0], 9.0),
        range("gloss", "Gloss", [0.0, 2.0, 0.05], 1.0),
        color("goo", "Goo", 0x07080a),
        color("sheen", "Sheen", 0x7fa8ff),
    ],
    wgsl: wgsl!("symbiote"),
};

pub static HAMMERFALL: Effect = Effect {
    id: "hammerfall",
    name: "Hammerfall",
    line: "A storm hammer hits the glass. Your page shatters and drops out.",
    seconds: 2.6,
    pose: 0.43,
    constant: "HAMMERFALL",
    controls: &[
        color("lightning", "Lightning", 0x8fc4ff),
        range("pieces", "Pieces", [20.0, 160.0, 5.0], 110.0),
        range("force", "Force", [0.3, 2.0, 0.05], 1.0),
        range("bolts", "Bolts", [0.0, 6.0, 1.0], 4.0),
        range("spin", "Hammer spin", [0.0, 3.0, 0.25], 1.5),
    ],
    wgsl: wgsl!("hammerfall"),
};

pub static HEAT_VISION: Effect = Effect {
    id: "heat-vision",
    name: "Heat Vision",
    line: "Two beams, straight from your eyes. The page burns where you look.",
    seconds: 2.5,
    pose: 0.5,
    constant: "HEAT_VISION",
    controls: &[
        color("beam", "Beam", 0xff1e12),
        color("ember", "Embers", 0xff8a2b),
        range("width", "Beam width", [0.3, 2.5, 0.1], 1.0),
        range("burn", "Burn rate", [0.5, 2.0, 0.05], 1.0),
        range("haze", "Heat haze", [0.0, 2.0, 0.05], 1.0),
    ],
    wgsl: wgsl!("heat_vision"),
};

pub static LIQUID_ECLIPSE: Effect = Effect {
    id: "liquid-eclipse",
    name: "Liquid Eclipse",
    line: "Sun and moon meet inside a drop of glass, then it floods the page.",
    seconds: 3.0,
    pose: 0.5,
    constant: "LIQUID_ECLIPSE",
    controls: &[
        color("sun", "Sun", 0xff9e33),
        range("size", "Drop size", [0.6, 1.6, 0.05], 1.0),
        range("bend", "Refraction", [0.0, 2.0, 0.05], 1.0),
        range("split", "Colour split", [0.0, 3.0, 0.1], 1.0),
        range("wobble", "Wobble", [0.0, 2.5, 0.1], 1.0),
        range("corona", "Corona", [0.0, 2.0, 0.05], 1.0),
    ],
    wgsl: wgsl!("liquid_eclipse"),
};

pub static NINE_LIVES: Effect = Effect {
    id: "nine-lives",
    name: "Nine Lives",
    line: "A paw rips the page to strips. Whatever was behind it looks back.",
    seconds: 3.4,
    pose: 0.6,
    constant: "NINE_LIVES",
    controls: &[
        color("eyes", "Eyes", 0xb8ff40),
        color("fur", "Fur", 0x0e0e12),
        range("claws", "Claw spread", [0.6, 1.5, 0.05], 1.0),
        range("curl", "Paper curl", [0.5, 1.8, 0.05], 1.0),
        range("slant", "Slant", [-1.5, 1.5, 0.1], 0.6),
    ],
    wgsl: wgsl!("nine_lives"),
};

pub static EFFECTS: [&Effect; 5] = [&SYMBIOTE, &NINE_LIVES, &LIQUID_ECLIPSE, &HAMMERFALL, &HEAT_VISION];

/// An effect with its knobs set.
#[derive(Clone)]
pub struct Look {
    pub effect: &'static Effect,
    values: Vec<f32>,
}

impl Look {
    pub fn new(effect: &'static Effect) -> Self {
        let mut values = Vec::new();
        for control in effect.controls {
            match control {
                Control::Color { value, .. } => values.extend(channels(*value)),
                Control::Range { value, .. } => values.push(*value),
            }
        }
        Self { effect, values }
    }

    fn find(&self, key: &str) -> Option<(usize, &'static Control)> {
        let mut at = 0;
        for control in self.effect.controls {
            let (k, width) = match control {
                Control::Color { key, .. } => (*key, 3),
                Control::Range { key, .. } => (*key, 1),
            };
            if k == key {
                return Some((at, control));
            }
            at += width;
        }
        None
    }

    /// Sets a range by key, kept inside its limits. A key the effect does not have changes nothing.
    pub fn set(mut self, key: &str, to: f32) -> Self {
        if let Some((at, Control::Range { min, max, .. })) = self.find(key) {
            self.values[at] = to.clamp(*min, *max);
        }
        self
    }

    /// Sets a colour by key, as `0xrrggbb`.
    pub fn tint(mut self, key: &str, to: u32) -> Self {
        if let Some((at, Control::Color { .. })) = self.find(key) {
            self.values[at..at + 3].copy_from_slice(&channels(to));
        }
        self
    }

    pub fn range(&self, key: &str) -> Option<f32> {
        match self.find(key) {
            Some((at, Control::Range { .. })) => Some(self.values[at]),
            _ => None,
        }
    }

    pub fn color(&self, key: &str) -> Option<u32> {
        match self.find(key) {
            Some((at, Control::Color { .. })) => {
                Some(self.values[at..at + 3].iter().fold(0, |rgb, v| (rgb << 8) | (v * 255.0).round() as u32))
            }
            _ => None,
        }
    }

    /// This look as the Rust that builds it.
    pub fn code(&self) -> String {
        let mut out = format!("Look::new(&{})", self.effect.constant);
        for control in self.effect.controls {
            match control {
                Control::Color { key, .. } => out += &format!("\n    .tint(\"{key}\", 0x{:06x})", self.color(key).unwrap_or_default()),
                Control::Range { key, .. } => {
                    let v = (self.range(key).unwrap_or_default() * 100.0).round() / 100.0;
                    out += &format!("\n    .set(\"{key}\", {v:?})");
                }
            }
        }
        out
    }

    /// The effect stopped at one moment, `at` from 0 to 1, over an element showing the new page.
    /// `was` is the old page and `from` the press, as fractions of the element.
    pub fn still(&self, was: &Pixels, at: f32, dark: bool, from: [f32; 2]) -> ElementShader {
        self.over(was, ShaderUniforms::new().f32(at), dark, from)
    }

    /// The effect playing: like [`Look::still`], with a tween from 0 to 1 as its clock.
    pub fn playing(&self, was: &Pixels, at: &Tween<f32>, dark: bool, from: [f32; 2]) -> ElementShader {
        self.over(was, ShaderUniforms::new().live_f32(at), dark, from)
    }

    fn over(&self, was: &Pixels, clock: ShaderUniforms, dark: bool, [x, y]: [f32; 2]) -> ElementShader {
        let head = clock.f32(f32::from(u8::from(dark))).f32(x).f32(y);
        let uniforms = self.values.iter().fold(head, |u, v| u.f32(*v));
        ElementShader::new(&self.effect.shader()).texture(was).uniforms(uniforms)
    }
}

fn channels(rgb: u32) -> [f32; 3] {
    [16, 8, 0].map(|shift| ((rgb >> shift) & 0xff) as f32 / 255.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_effect_is_whole() {
        for e in EFFECTS {
            assert!(e.wgsl.contains(&format!("const SECONDS = {:?};", e.seconds)), "{} disagrees on its length", e.id);
            let floats: usize = e.controls.iter().map(|c| if matches!(c, Control::Color { .. }) { 3 } else { 1 }).sum();
            assert_eq!(Look::new(e).values.len(), floats);
            assert!(!e.wgsl.contains(&format!("rune_param({}u)", 4 + floats)), "{} reads past its knobs", e.id);
        }
    }

    #[test]
    fn code_follows_the_knobs() {
        let look = Look::new(&HAMMERFALL).set("pieces", 999.0).tint("lightning", 0xff0040).set("nope", 1.0);
        assert_eq!(look.range("pieces"), Some(160.0));
        assert_eq!(look.color("lightning"), Some(0xff0040));
        assert!(look.code().contains(".tint(\"lightning\", 0xff0040)\n    .set(\"pieces\", 160.0)"));
    }
}
