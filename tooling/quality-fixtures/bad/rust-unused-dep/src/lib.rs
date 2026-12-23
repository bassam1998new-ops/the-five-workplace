//! A sample that lists a dependency it never uses.

/// Adds one.
#[must_use]
pub const fn add_one(value: u32) -> u32 {
    value + 1
}
