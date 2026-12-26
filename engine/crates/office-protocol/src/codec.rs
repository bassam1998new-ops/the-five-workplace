//! One bounded Postcard value per binary WebSocket frame.

use postcard::{take_from_bytes, to_allocvec};

use crate::{ClientMsg, MAX_CLIENT_FRAME, MAX_ROOM_PLAYERS, MAX_SERVER_FRAME, ServerMsg};

/// A frame rejected before it reaches the simulation.
#[derive(Clone, Copy, Debug, PartialEq, Eq, thiserror::Error)]
pub enum CodecError {
    /// Do not decode frames above the direction-specific limit.
    #[error("office frame exceeds its byte limit")]
    TooLarge,
    /// Invalid encoding, field or handshake prefix.
    #[error("malformed office message")]
    Malformed,
    /// The outer tag is not defined in this protocol.
    #[error("unknown office message")]
    UnknownVariant,
    /// Concatenating messages would bypass the per-frame rate limit.
    #[error("extra bytes after office message")]
    TrailingBytes,
}

fn bounded(n: usize, limit: usize) -> Result<(), CodecError> {
    if n > limit {
        Err(CodecError::TooLarge)
    } else {
        Ok(())
    }
}

fn decode<'a, T: serde::Deserialize<'a>>(bytes: &'a [u8], limit: usize, last: u32) -> Result<T, CodecError> {
    bounded(bytes.len(), limit)?;
    let (tag, _) = take_from_bytes::<u32>(bytes).map_err(|_| CodecError::Malformed)?;
    if tag > last {
        return Err(CodecError::UnknownVariant);
    }
    let (msg, tail) = take_from_bytes(bytes).map_err(|_| CodecError::Malformed)?;
    if !tail.is_empty() {
        return Err(CodecError::TrailingBytes);
    }
    Ok(msg)
}

fn encode(value: &impl serde::Serialize, limit: usize) -> Result<Vec<u8>, CodecError> {
    let bytes = to_allocvec(value).map_err(|_| CodecError::Malformed)?;
    bounded(bytes.len(), limit)?;
    Ok(bytes)
}

fn check_text(text: &str) -> Result<(), CodecError> {
    if text.is_empty() || text.chars().take(201).count() > 200 {
        return Err(CodecError::Malformed);
    }
    Ok(())
}

fn check_client(msg: &ClientMsg) -> Result<(), CodecError> {
    match msg {
        ClientMsg::Hello { build, ticket, .. } if build.len() > 40 || ticket.len() > 2048 => {
            Err(CodecError::Malformed)
        }
        ClientMsg::Input { dt_ms, .. } if !(1..=100).contains(dt_ms) => Err(CodecError::Malformed),
        ClientMsg::SayNearby { text } => check_text(text),
        _ => Ok(()),
    }
}

fn check_server(msg: &ServerMsg) -> Result<(), CodecError> {
    let limit = usize::from(MAX_ROOM_PLAYERS);
    match msg {
        ServerMsg::Welcome {
            players, positions, ..
        } => {
            bounded(players.len(), limit)?;
            bounded(positions.len(), limit)
        }
        ServerMsg::Snapshot { moved, .. } => bounded(moved.len(), limit),
        ServerMsg::Audio { members, .. } => bounded(members.len(), limit),
        ServerMsg::NearbySaid { text, .. } => check_text(text),
        _ => Ok(()),
    }
}

/// Serialize one command.
///
/// # Errors
/// Rejects invalid fields or a frame above the client limit.
pub fn encode_client(msg: &ClientMsg) -> Result<Vec<u8>, CodecError> {
    check_client(msg)?;
    encode(msg, MAX_CLIENT_FRAME)
}

/// Decode exactly one client command.
///
/// # Errors
/// Rejects unknown tags, bad fields, extra bytes and oversized frames.
pub fn decode_client(bytes: &[u8]) -> Result<ClientMsg, CodecError> {
    let msg = decode(bytes, MAX_CLIENT_FRAME, 7)?;
    check_client(&msg)?;
    Ok(msg)
}

/// Serialize one server update.
///
/// # Errors
/// Rejects invalid updates and frames above the server limit.
pub fn encode_server(msg: &ServerMsg) -> Result<Vec<u8>, CodecError> {
    check_server(msg)?;
    encode(msg, MAX_SERVER_FRAME)
}

/// Decode exactly one server update.
///
/// # Errors
/// Rejects unknown tags, bad fields, extra bytes and oversized frames.
pub fn decode_server(bytes: &[u8]) -> Result<ServerMsg, CodecError> {
    let msg = decode(bytes, MAX_SERVER_FRAME, 10)?;
    check_server(&msg)?;
    Ok(msg)
}

/// Read the version even when the rest of the hello belongs to a newer client.
///
/// # Errors
/// Rejects oversized frames and missing or invalid hello prefixes.
pub fn peek_hello_protocol(bytes: &[u8]) -> Result<u16, CodecError> {
    bounded(bytes.len(), MAX_CLIENT_FRAME)?;
    let rest = bytes.strip_prefix(&[0]).ok_or(CodecError::Malformed)?;
    take_from_bytes::<u16>(rest)
        .map(|(version, _)| version)
        .map_err(|_| CodecError::Malformed)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::Dir8;

    #[test]
    fn strict_framing() {
        assert_eq!(decode_client(&[7, 7]), Err(CodecError::TrailingBytes));
        assert_eq!(decode_client(&[8]), Err(CodecError::UnknownVariant));
        assert_eq!(decode_server(&[11]), Err(CodecError::UnknownVariant));
        assert_eq!(decode_client(&[0]), Err(CodecError::Malformed));
        assert_eq!(
            decode_client(&vec![7; MAX_CLIENT_FRAME + 1]),
            Err(CodecError::TooLarge)
        );
        assert_eq!(
            decode_server(&vec![0; MAX_SERVER_FRAME + 1]),
            Err(CodecError::TooLarge)
        );
    }

    #[test]
    fn reject_impossible_inputs_even_from_untrusted_encoders() -> Result<(), postcard::Error> {
        for dt_ms in [0, 101, 255] {
            let msg = ClientMsg::Input {
                seq: 1,
                dir: Dir8::E,
                sprint: true,
                dt_ms,
            };
            assert_eq!(decode_client(&to_allocvec(&msg)?), Err(CodecError::Malformed));
            assert_eq!(encode_client(&msg), Err(CodecError::Malformed));
        }
        assert!(
            encode_client(&ClientMsg::SayNearby {
                text: "أ".repeat(200)
            })
            .is_ok()
        );
        assert!(
            encode_client(&ClientMsg::SayNearby {
                text: "أ".repeat(201)
            })
            .is_err()
        );
        Ok(())
    }
}
