use rune::ShaderSpec;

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
    controls: &[
        color("beam", "Beam", 0xff1e12),
        color("ember", "Embers", 0xff8a2b),
        range("width", "Beam width", [0.3, 2.5, 0.1], 1.0),
        range("burn", "Burn rate", [0.5, 2.0, 0.05], 1.0),
        range("haze", "Heat haze", [0.0, 2.0, 0.05], 1.0),
    ],
    wgsl: wgsl!("heat_vision"),
};

pub static EFFECTS: [&Effect; 3] = [&SYMBIOTE, &HAMMERFALL, &HEAT_VISION];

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

    /// Sets a range by key. A key the effect does not have changes nothing.
    pub fn set(mut self, key: &str, to: f32) -> Self {
        let mut at = 0;
        for control in self.effect.controls {
            match control {
                Control::Range { key: k, min, max, .. } => {
                    if *k == key {
                        self.values[at] = to.clamp(*min, *max);
                    }
                    at += 1;
                }
                Control::Color { .. } => at += 3,
            }
        }
        self
    }

    /// Sets a colour by key, as `0xrrggbb`.
    pub fn tint(mut self, key: &str, to: u32) -> Self {
        let mut at = 0;
        for control in self.effect.controls {
            match control {
                Control::Color { key: k, .. } => {
                    if *k == key {
                        self.values[at..at + 3].copy_from_slice(&channels(to));
                    }
                    at += 3;
                }
                Control::Range { .. } => at += 1,
            }
        }
        self
    }

    pub(crate) fn values(&self) -> &[f32] {
        &self.values
    }
}

fn channels(rgb: u32) -> [f32; 3] {
    [16, 8, 0].map(|shift| ((rgb >> shift) & 0xff) as f32 / 255.0)
}
