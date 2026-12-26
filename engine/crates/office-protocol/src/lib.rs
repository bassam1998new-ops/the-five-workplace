//! The wire contract between the office server and the office client (SPEC.md section 7a).
//!
//! It depends on neither Bevy nor tokio, so both sides can share it.

pub mod close;
mod codec;
pub mod layout;
mod msg;
pub mod sim;

pub use close::{KickCode, RejectCode};
pub use codec::{
    CodecError, decode_client, decode_server, encode_client, encode_server, peek_hello_protocol,
};
pub use msg::{Anim, AvatarLook, Dir8, Emote, Pos, Range, Role, Status};
pub use msg::{ClientMsg, EntityId, LeftReason, LiveKitGrant, PlayerInfo, PlayerPos, ServerMsg};

/// Increment before changing any published wire representation.
pub const PROTOCOL_VERSION: u16 = 1;
/// Oldest protocol the server will admit.
pub const MIN_CLIENT_PROTOCOL: u16 = 1;
/// Server snapshots per second.
pub const TICK_HZ: u8 = 10;
/// Simulation tick duration.
pub const TICK_MS: u32 = 100;
/// Nominal spacing between movement samples.
pub const INPUT_MS: u8 = 50;
/// Hard byte limit before decoding an input.
pub const MAX_CLIENT_FRAME: usize = 4 * 1024;
/// Hard byte limit for an update.
pub const MAX_SERVER_FRAME: usize = 64 * 1024;
/// Wire capacity. An individual server may enforce a smaller limit.
pub const MAX_ROOM_PLAYERS: u16 = 500;
/// Seconds allowed for the first frame.
pub const HELLO_TIMEOUT_SECS: u64 = 5;
/// Also shown by the client on receiving a mismatched welcome.
pub const RELOAD_MESSAGE: &str = "The office was updated. Reload the page to join.";

/// Handshake result before consuming a ticket.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum VersionCheck {
    /// The server understands this version.
    Ok,
    /// The client must reload.
    ClientTooOld,
    /// The server is still rolling out.
    ClientTooNew,
}

/// Compare only the stable version prefix before decoding the rest of a hello.
#[must_use]
pub const fn check_client_version(client: u16) -> VersionCheck {
    if client < MIN_CLIENT_PROTOCOL {
        VersionCheck::ClientTooOld
    } else if client > PROTOCOL_VERSION {
        VersionCheck::ClientTooNew
    } else {
        VersionCheck::Ok
    }
}

/// The rejection to send before closing with [`close::PROTOCOL_MISMATCH`].
#[must_use]
pub fn version_rejection(client: u16) -> Option<ServerMsg> {
    let (code, message) = match check_client_version(client) {
        VersionCheck::Ok => return None,
        VersionCheck::ClientTooOld => (RejectCode::ProtocolTooOld, RELOAD_MESSAGE),
        VersionCheck::ClientTooNew => (
            RejectCode::ProtocolTooNew,
            "This office server is older than your app. Try again in a minute.",
        ),
    };
    Some(ServerMsg::Reject {
        code,
        server_protocol: PROTOCOL_VERSION,
        min_protocol: MIN_CLIENT_PROTOCOL,
        message: message.into(),
    })
}

#[cfg(test)]
mod tests {
    use super::PROTOCOL_VERSION;

    #[test]
    fn is_the_first_version() {
        assert_eq!(PROTOCOL_VERSION, 1);
    }
}
