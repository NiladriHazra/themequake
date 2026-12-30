//! Every effect: its text, controls, timing and shaders.
mod hammerfall;
mod heat_vision;
mod symbiote;

pub enum Control {
    Color { key: &'static str, label: &'static str, value: &'static str },
    Range { key: &'static str, label: &'static str, min: f32, max: f32, step: f32, value: f32 },
}

/// Which geometry the page is cut into. `None` is drawn by the shader alone.
#[derive(Clone, Copy, PartialEq)]
pub enum Mesh {
    None,
    Shards,
}

pub struct Effect {
    pub id: &'static str,
    pub name: &'static str,
    pub line: &'static str,
    pub duration: u32,
    pub mesh: Mesh,
    pub controls: &'static [Control],
    pub back: &'static str,
    pub skin: &'static str,
    pub front: &'static str,
}

pub static ALL: [Effect; 3] = [symbiote::EFFECT, hammerfall::EFFECT, heat_vision::EFFECT];
