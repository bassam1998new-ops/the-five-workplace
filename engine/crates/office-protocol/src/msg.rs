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
    /// North.
    N,
    /// North-east.
    NE,
    /// East.
    E,
    /// South-east.
    SE,
    /// South.
    S,
    /// South-west.
    SW,
    /// West.
    W,
    /// North-west.
    NW,
    /// Stationary.
    None,
}

/// Loop selected by the server.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Anim {
    /// At rest.
    Idle,
    /// Normal stride.
    Walk,
    /// Sprint.
    Run,
    /// Seated.
    Sit,
}

/// One-shot gestures.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Emote {
    /// A 1.6 second greeting.
    Wave,
}

/// Presence shared with nearby colleagues.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Status {
    /// Open to conversation.
    Available,
    /// Occupied.
    Busy,
    /// Focus time.
    Focusing,
    /// Temporarily away.
    Away,
    /// On a call.
    InCall,
}

/// Office membership at join time.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Role {
    /// Workspace owner.
    Owner,
    /// Workspace administrator.
    Admin,
    /// Team lead.
    TeamLead,
    /// Regular member.
    Member,
    /// Invited guest.
    Guest,
}

/// Conversation range in the office controls.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum Range {
    /// Immediate neighbours.
    Close,
    /// Default radius.
    Normal,
    /// Wider circle.
    Far,
}

/// Why a player disappeared from the room.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(u8)]
pub enum LeftReason {
    /// Clean exit.
    Bye,
    /// Lost connection.
    Disconnected,
    /// Access withdrawn.
    Revoked,
    /// Another session took over.
    OpenedElsewhere,
    /// Removed by the server.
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
    /// Body style.
    pub body: u8,
    /// Top style.
    pub top: u8,
    /// Fabric colour.
    pub shirt: u8,
}

/// Player data sent separately from motion.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PlayerInfo {
    /// Room-local player number.
    pub id: EntityId,
    /// Workspace person.
    pub person_id: Uuid,
    /// Display name.
    pub name: String,
    /// Office role.
    pub role: Role,
    /// Saved appearance.
    pub look: AvatarLook,
    /// Current presence.
    pub status: Status,
}

/// Small snapshot entry for a moving player.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct PlayerPos {
    /// Room-local player number.
    pub id: EntityId,
    /// Map position.
    pub pos: Pos,
    /// Last direction faced.
    pub facing: Dir8,
    /// Current animation loop.
    pub anim: Anim,
}

/// Private to the recipient of an audio update.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LiveKitGrant {
    /// Media endpoint.
    pub url: String,
    /// Media room name.
    pub room: String,
    /// Short-lived join credential.
    pub token: String,
    /// Expiry in Unix milliseconds.
    pub expires_at_ms: u64,
}

/// Commands from one authenticated transport.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum ClientMsg {
    /// Always variant zero with the version first.
    Hello {
        /// Protocol version.
        protocol: u16,
        /// Client build identifier.
        build: String,
        /// One-use office ticket.
        ticket: String,
    },
    /// Move or stop.
    Input {
        /// Input sequence number.
        seq: u32,
        /// Requested movement.
        dir: Dir8,
        /// Use running speed.
        sprint: bool,
        /// Elapsed milliseconds, from 1 to 100.
        dt_ms: u8,
    },
    /// Play a gesture.
    Emote {
        /// One-shot gesture.
        kind: Emote,
    },
    /// Apply a saved appearance.
    SetLook {
        /// Saved appearance.
        look: AvatarLook,
    },
    /// Change conversation range.
    SetRange {
        /// Desired voice radius.
        range: Range,
    },
    /// Send an ephemeral message.
    SayNearby {
        /// Plain text, at most 200 characters.
        text: String,
    },
    /// Measure round trip time.
    Ping {
        /// Client clock sample.
        client_ms: u32,
    },
    /// Leave cleanly.
    Bye,
}

/// Authoritative room updates for one recipient.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum ServerMsg {
    /// Initial state after authentication.
    Welcome {
        /// Protocol version.
        protocol: u16,
        /// Your room-local number.
        you: EntityId,
        /// Joined office.
        office_id: Uuid,
        /// Published map revision.
        layout_version: u32,
        /// Server simulation tick.
        tick: u32,
        /// Server time in milliseconds.
        server_ms: u64,
        /// Current roster.
        players: Vec<PlayerInfo>,
        /// Initial transforms.
        positions: Vec<PlayerPos>,
    },
    /// Refuse before joining.
    Reject {
        /// Machine-readable reason.
        code: RejectCode,
        /// Newest supported version.
        server_protocol: u16,
        /// Oldest accepted version.
        min_protocol: u16,
        /// User-facing explanation.
        message: String,
    },
    /// Reconcile predicted motion.
    Snapshot {
        /// Server simulation tick.
        tick: u32,
        /// Last input applied for this client.
        ack_seq: u32,
        /// Only changed transforms.
        moved: Vec<PlayerPos>,
    },
    /// Add another player.
    Joined {
        /// Public profile.
        info: PlayerInfo,
        /// Map position.
        pos: PlayerPos,
    },
    /// Remove a player.
    Left {
        /// Room-local player number.
        id: EntityId,
        /// Departure reason.
        reason: LeftReason,
    },
    /// Replace public profile data.
    Updated {
        /// Public profile.
        info: PlayerInfo,
    },
    /// Play a remote gesture.
    EmoteShown {
        /// Room-local player number.
        id: EntityId,
        /// One-shot gesture.
        kind: Emote,
    },
    /// Update audibility and media credentials.
    Audio {
        /// Audio zone, if any.
        zone: Option<Uuid>,
        /// Conversation group, if any.
        group: Option<Uuid>,
        /// Audible players.
        members: Vec<EntityId>,
        /// Fresh grant when the media room changes.
        livekit: Option<LiveKitGrant>,
    },
    /// Deliver nearby text.
    NearbySaid {
        /// Sender.
        from: EntityId,
        /// Plain text, at most 200 characters.
        text: String,
        /// Server timestamp in milliseconds.
        at_ms: u64,
    },
    /// Echo a clock sample.
    Pong {
        /// Client clock sample.
        client_ms: u32,
        /// Server time in milliseconds.
        server_ms: u64,
        /// Server simulation tick.
        tick: u32,
    },
    /// Disconnect after joining.
    Kick {
        /// Machine-readable reason.
        code: KickCode,
        /// User-facing explanation.
        message: String,
    },
}
