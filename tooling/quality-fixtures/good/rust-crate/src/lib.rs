//! A crate that meets every Rust rule: it passes fmt, clippy and its tests.

/// Errors from reading a port number.
#[derive(Debug, PartialEq, Eq)]
pub enum PortError {
    /// The text is not a number from 1 to 65535.
    Invalid,
}

/// Parses a port number from 1 to 65535.
///
/// # Errors
///
/// Returns [`PortError::Invalid`] when the text is not such a number.
pub fn port(text: &str) -> Result<u16, PortError> {
    match text.parse::<u16>() {
        Ok(0) | Err(_) => Err(PortError::Invalid),
        Ok(value) => Ok(value),
    }
}

#[cfg(test)]
mod tests {
    use super::{PortError, port};

    #[test]
    fn reads_a_port() {
        assert_eq!(port("8080"), Ok(8080));
    }

    #[test]
    fn refuses_zero_and_words() {
        assert_eq!(port("0"), Err(PortError::Invalid));
        assert_eq!(port("eighty").unwrap_err(), PortError::Invalid);
    }
}
