//! The office app starts and keeps updating without a display.

use bevy::camera::ClearColor;
use bevy::color::Color;
use office_client::build_headless_app;

#[test]
fn runs_three_updates_without_a_window() {
    let mut app = build_headless_app();

    for _ in 0..3 {
        app.update();
    }

    let clear = app.world().resource::<ClearColor>();
    assert_eq!(clear.0, Color::srgb_u8(0xE8, 0xE6, 0xE0));
}
