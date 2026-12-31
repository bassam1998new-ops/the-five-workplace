//! Postcard numbers variants and fields by declaration order. Append only under a new version.

use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{KickCode, RejectCode};

/// Temporary player number, scoped to one office connection.
pub type EntityId = u16;

/// Map direction, north towards row zero.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Dir8 {
    N,
    NE,
    E,
    SE,
    S,
    SW,
    W,
    NW,
    /// Stationary.
    None,
}

/// Loop selected by the server.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Anim {
    Idle,
    Walk,
    Run,
    Sit,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Emote {
    /// A 1.6 second greeting.
    Wave,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Status {
    Available,
    Busy,
    Focusing,
    Away,
    InCall,
}

/// Office membership at join time.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Role {
    Owner,
    Admin,
    TeamLead,
    Member,
    Guest,
}

/// Conversation range in the office controls.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Range {
    Close,
    Normal,
    Far,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum LeftReason {
    Bye,
    Disconnected,
    Revoked,
    OpenedElsewhere,
    Kicked,
}

/// Integer world coordinates.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Pos {
    /// Centimetres east of the left edge.
    pub x: i32,
    /// Centimetres south of the top edge.
    pub y: i32,
}

/// Appearance keys, independent of the render assets.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct AvatarLook {
    /// Appearance format version.
    pub v: u8,
    pub body: u8,
    pub top: u8,
    pub shirt: u8,
}

/// Player data sent separately from motion.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PlayerInfo {
    pub id: EntityId,
    pub person_id: Uuid,
    pub name: String,
    pub role: Role,
    pub look: AvatarLook,
    pub status: Status,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct PlayerPos {
    pub id: EntityId,
    pub pos: Pos,
    pub facing: Dir8,
    pub anim: Anim,
}

/// Private to the recipient of an audio update.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LiveKitGrant {
    pub url: String,
    pub room: String,
    pub token: String,
    /// Expiry in Unix milliseconds.
    pub expires_at_ms: u64,
}

/// Commands from one authenticated transport.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum ClientMsg {
    /// Always variant zero with the version first.
    Hello {
        protocol: u16,
        build: String,
        /// One-use office ticket.
        ticket: String,
    },
    Input {
        seq: u32,
        dir: Dir8,
        sprint: bool,
        /// Elapsed milliseconds, from 1 to 100.
        dt_ms: u8,
    },
    Emote {
        kind: Emote,
    },
    SetLook {
        look: AvatarLook,
    },
    SetRange {
        range: Range,
    },
    /// Send an ephemeral message.
    SayNearby {
        /// Plain text, at most 200 characters.
        text: String,
    },
    Ping {
        client_ms: u32,
    },
    Bye,
}

/// Authoritative room updates for one recipient.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum ServerMsg {
    /// Initial state after authentication.
    Welcome {
        protocol: u16,
        you: EntityId,
        office_id: Uuid,
        layout_version: u32,
        tick: u32,
        server_ms: u64,
        players: Vec<PlayerInfo>,
        positions: Vec<PlayerPos>,
    },
    /// Refuse before joining.
    Reject {
        code: RejectCode,
        server_protocol: u16,
        min_protocol: u16,
        message: String,
    },
    /// Reconcile predicted motion.
    Snapshot {
        tick: u32,
        /// Last input applied for this client.
        ack_seq: u32,
        /// Only changed transforms.
        moved: Vec<PlayerPos>,
    },
    Joined {
        info: PlayerInfo,
        pos: PlayerPos,
    },
    Left {
        id: EntityId,
        reason: LeftReason,
    },
    Updated {
        info: PlayerInfo,
    },
    EmoteShown {
        id: EntityId,
        kind: Emote,
    },
    Audio {
        zone: Option<Uuid>,
        group: Option<Uuid>,
        /// Audible players.
        members: Vec<EntityId>,
        /// Fresh grant when the media room changes.
        livekit: Option<LiveKitGrant>,
    },
    NearbySaid {
        from: EntityId,
        /// Plain text, at most 200 characters.
        text: String,
        at_ms: u64,
    },
    Pong {
        client_ms: u32,
        server_ms: u64,
        tick: u32,
    },
    /// Disconnect after joining.
    Kick {
        code: KickCode,
        message: String,
    },
}
