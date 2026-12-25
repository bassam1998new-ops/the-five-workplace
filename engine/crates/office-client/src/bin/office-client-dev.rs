//! Opens the office in a desktop window while developing.

use bevy::app::AppExit;

fn main() -> AppExit {
    office_client::build_app().run()
}
