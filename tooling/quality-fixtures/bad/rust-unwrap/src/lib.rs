//! A sample that unwraps instead of handling the error.

/// Parses a port number.
#[must_use]
pub fn port(text: &str) -> u16 {
    text.parse().unwrap()
}
