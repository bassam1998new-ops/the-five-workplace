//! Transport reasons are separate from the one-based reason codes in message payloads.

use serde::{Deserialize, Serialize};

/// Reload to get a compatible client.
pub const PROTOCOL_MISMATCH: u16 = 4001;
/// Missing, invalid or expired credentials.
pub const INVALID_TICKET: u16 = 4002;
/// A ticket cannot join twice.
pub const TICKET_REPLAYED: u16 = 4003;
/// Membership no longer allows access.
pub const ACCESS_REVOKED: u16 = 4004;
/// No free player slot.
pub const OFFICE_FULL: u16 = 4005;
/// The client exceeded its input budget.
pub const RATE_LIMITED: u16 = 4006;
/// Reconnect after maintenance.
pub const SERVER_RESTART: u16 = 4007;
/// A newer session replaced this connection.
pub const OPENED_ELSEWHERE: u16 = 4008;
/// Invalid frame or message.
pub const BAD_MESSAGE: u16 = 4009;
/// Office not currently available.
pub const OFFICE_UNAVAILABLE: u16 = 4010;

// Postcard normally encodes enum indices starting at zero. Wire reasons start at one.
macro_rules! reasons {
    ($name:ident, $doc:literal, $($variant:ident = $value:literal => $why:literal),+ $(,)?) => {
        #[doc = $doc]
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
        #[repr(u8)]
        #[serde(into = "u8", try_from = "u8")]
        pub enum $name {
            $(#[doc = $why] $variant = $value,)+
        }

        impl From<$name> for u8 {
            fn from(value: $name) -> Self {
                value as Self
            }
        }

        impl TryFrom<u8> for $name {
            type Error = &'static str;

            fn try_from(value: u8) -> Result<Self, Self::Error> {
                match value {
                    $($value => Ok(Self::$variant),)+
                    _ => Err("unknown disconnect reason"),
                }
            }
        }
    };
}

reasons!(
    RejectCode, "Why a handshake failed.",
    ProtocolTooOld = 1 => "The client needs an update.",
    ProtocolTooNew = 2 => "The server needs an update.",
    TicketInvalid = 3 => "Invalid credentials.",
    TicketExpired = 4 => "Join deadline elapsed.",
    TicketReplayed = 5 => "Ticket already consumed.",
    OfficeFull = 6 => "At capacity.",
    OfficeUnavailable = 7 => "Office offline.",
    NotAllowed = 8 => "Membership denied.",
);
reasons!(
    KickCode, "Why an existing session ended.",
    AccessRevoked = 1 => "Membership ended.",
    OpenedElsewhere = 2 => "Another session took over.",
    RateLimited = 3 => "Input rate exceeded.",
    BadMessage = 4 => "Invalid traffic.",
    ServerRestart = 5 => "Restart scheduled.",
);
