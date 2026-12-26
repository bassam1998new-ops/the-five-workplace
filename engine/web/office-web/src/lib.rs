//! The browser bundle of the office client. The JavaScript bridge and its exports come with OFF-5.

// Linked into the bundle before anything is exported, so the browser builds prove both compile to WebAssembly.
use office_client as _;
use wasm_bindgen as _;

#[cfg(test)]
mod tests {
    use office_client::{OfficeClientPlugin, build_headless_app};

    #[test]
    fn carries_the_office_client() {
        let mut app = build_headless_app();

        app.update();

        assert!(app.is_plugin_added::<OfficeClientPlugin>());
    }
}
