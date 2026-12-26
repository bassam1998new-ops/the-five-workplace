//! Settings supplied by the app shell or the development binary.
use bevy::prelude::*;

/// Frozen stage colours. The map axes never depend on the language.
#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum Theme {
    /// Paper.
    #[default]
    Day,
    /// Charcoal.
    Night,
}
impl Theme {
    /// V362 Main board, --stage.
    #[must_use]
    pub fn stage(self) -> Color {
        match self {
            Self::Day => Color::srgb_u8(0xe8, 0xe6, 0xe0),
            Self::Night => Color::srgb_u8(0x12, 0x12, 0x12),
        }
    }
}

/// One office viewport. The manifest is validated before adding the layout plugin.
#[derive(Resource, Clone, Default)]
pub struct ClientConfig {
    /// An existing browser canvas, or a new native window.
    pub canvas_selector: Option<String>,
    /// Root directory or same-origin URL for versioned kit assets.
    pub asset_base: String,
    /// JSON supplied by the office API.
    pub manifest_json: String,
    /// Selected level.
    pub floor: String,
    /// Day or Night.
    pub theme: Theme,
    /// Limit pixel density and omit shadow maps.
    pub phone_default: bool,
}
