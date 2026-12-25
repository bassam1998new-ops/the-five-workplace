//! The wire contract between the office server and the office client (SPEC.md section 7a).
//!
//! It depends on neither Bevy nor tokio, so both sides can share it.

/// Version of the protocol. A server and a client with different versions cannot talk.
pub const PROTOCOL_VERSION: u16 = 1;

#[cfg(test)]
mod tests {
    use super::PROTOCOL_VERSION;

    #[test]
    fn is_the_first_version() {
        assert_eq!(PROTOCOL_VERSION, 1);
    }
}
