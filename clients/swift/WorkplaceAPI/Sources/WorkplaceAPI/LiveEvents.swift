// Generated from openapi/workplace-events.v1.json by "pnpm wp:openapi:gen". Do not edit. Changed by hand.

import Foundation

public enum LiveEvent: Equatable, Sendable {
    case memberStatus(MemberStatusEvent)
    case officeLayoutPublished(OfficeLayoutPublishedEvent)
    case msgNew(MsgNewEvent)
    case msgEdit(MsgEditEvent)
    case msgDelete(MsgDeleteEvent)
    case reactAdd(ReactAddEvent)
    case reactRemove(ReactRemoveEvent)
    case typing(TypingEvent)
    case readUpdate(ReadUpdateEvent)
    case notifyNew(NotifyNewEvent)
    case callRing(CallRingEvent)
    case callCancel(CallCancelEvent)
    case dmCreated(DmCreatedEvent)
    case timerChanged(TimerChangedEvent)
    case taskUpsert(TaskUpsertEvent)
    case taskMove(TaskMoveEvent)
    case commentNew(CommentNewEvent)
    case milestoneUpsert(MilestoneUpsertEvent)
    case callState(CallStateEvent)
    case recordingState(RecordingStateEvent)
}

struct LiveEnvelope: Decodable {
    let event: LiveEvent?

    enum CodingKeys: String, CodingKey { case v, type, data }

    init(from decoder: any Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        let type = try container.decode(String.self, forKey: .type)
        guard try container.decode(Int.self, forKey: .v) == 1 else {
            event = nil
            return
        }
        switch type {
        case "member.status": event = .memberStatus(try container.decode(MemberStatusEvent.self, forKey: .data))
        case "office.layout_published": event = .officeLayoutPublished(try container.decode(OfficeLayoutPublishedEvent.self, forKey: .data))
        case "msg.new": event = .msgNew(try container.decode(MsgNewEvent.self, forKey: .data))
        case "msg.edit": event = .msgEdit(try container.decode(MsgEditEvent.self, forKey: .data))
        case "msg.delete": event = .msgDelete(try container.decode(MsgDeleteEvent.self, forKey: .data))
        case "react.add": event = .reactAdd(try container.decode(ReactAddEvent.self, forKey: .data))
        case "react.remove": event = .reactRemove(try container.decode(ReactRemoveEvent.self, forKey: .data))
        case "typing": event = .typing(try container.decode(TypingEvent.self, forKey: .data))
        case "read.update": event = .readUpdate(try container.decode(ReadUpdateEvent.self, forKey: .data))
        case "notify.new": event = .notifyNew(try container.decode(NotifyNewEvent.self, forKey: .data))
        case "call.ring": event = .callRing(try container.decode(CallRingEvent.self, forKey: .data))
        case "call.cancel": event = .callCancel(try container.decode(CallCancelEvent.self, forKey: .data))
        case "dm.created": event = .dmCreated(try container.decode(DmCreatedEvent.self, forKey: .data))
        case "timer.changed": event = .timerChanged(try container.decode(TimerChangedEvent.self, forKey: .data))
        case "task.upsert": event = .taskUpsert(try container.decode(TaskUpsertEvent.self, forKey: .data))
        case "task.move": event = .taskMove(try container.decode(TaskMoveEvent.self, forKey: .data))
        case "comment.new": event = .commentNew(try container.decode(CommentNewEvent.self, forKey: .data))
        case "milestone.upsert": event = .milestoneUpsert(try container.decode(MilestoneUpsertEvent.self, forKey: .data))
        case "call.state": event = .callState(try container.decode(CallStateEvent.self, forKey: .data))
        case "recording.state": event = .recordingState(try container.decode(RecordingStateEvent.self, forKey: .data))
        default: event = nil
        }
    }
}

/// A person chose another status or status text (#26).
public struct MemberStatusEvent: Decodable, Equatable, Sendable {
    public let personId: String
    public let status: MemberStatus
    public let statusText: String?
    public let changedAt: Date

    public init(personId: String, status: MemberStatus, statusText: String?, changedAt: Date) {
        self.personId = personId
        self.status = status
        self.statusText = statusText
        self.changedAt = changedAt
    }

    enum CodingKeys: String, CodingKey {
        case personId = "person_id"
        case status = "status"
        case statusText = "status_text"
        case changedAt = "changed_at"
    }
}

/// An office has a new published layout (#102).
public struct OfficeLayoutPublishedEvent: Decodable, Equatable, Sendable {
    public let officeId: String
    public let layoutVersion: Int

    public init(officeId: String, layoutVersion: Int) {
        self.officeId = officeId
        self.layoutVersion = layoutVersion
    }

    enum CodingKeys: String, CodingKey {
        case officeId = "office_id"
        case layoutVersion = "layout_version"
    }
}

/// A new message in the channel (#45). Fetch the whole message by id.
public struct MsgNewEvent: Decodable, Equatable, Sendable {
    public let id: String
    public let channelId: String
    /// The place in the channel; a gap means a missed message.
    public let seq: Int64
    /// The first message of the thread, for a reply.
    public let parentId: String?
    public let authorKind: AuthorKind
    public let authorPersonId: String?
    /// The id the sending app made, to match its own unsent copy.
    public let clientId: String?
    public let createdAt: Date
    /// The first 140 characters.
    public let preview: String
    public let attachmentCount: Int

    public init(id: String, channelId: String, seq: Int64, parentId: String?, authorKind: AuthorKind, authorPersonId: String?, clientId: String?, createdAt: Date, preview: String, attachmentCount: Int) {
        self.id = id
        self.channelId = channelId
        self.seq = seq
        self.parentId = parentId
        self.authorKind = authorKind
        self.authorPersonId = authorPersonId
        self.clientId = clientId
        self.createdAt = createdAt
        self.preview = preview
        self.attachmentCount = attachmentCount
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case channelId = "channel_id"
        case seq = "seq"
        case parentId = "parent_id"
        case authorKind = "author_kind"
        case authorPersonId = "author_person_id"
        case clientId = "client_id"
        case createdAt = "created_at"
        case preview = "preview"
        case attachmentCount = "attachment_count"
    }
}

/// The text of a message changed (#45).
public struct MsgEditEvent: Decodable, Equatable, Sendable {
    public let id: String
    public let channelId: String
    public let seq: Int64
    public let editedAt: Date
    /// The first 140 characters.
    public let preview: String

    public init(id: String, channelId: String, seq: Int64, editedAt: Date, preview: String) {
        self.id = id
        self.channelId = channelId
        self.seq = seq
        self.editedAt = editedAt
        self.preview = preview
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case channelId = "channel_id"
        case seq = "seq"
        case editedAt = "edited_at"
        case preview = "preview"
    }
}

/// A message was deleted (#45).
public struct MsgDeleteEvent: Decodable, Equatable, Sendable {
    public let id: String
    public let channelId: String
    public let seq: Int64

    public init(id: String, channelId: String, seq: Int64) {
        self.id = id
        self.channelId = channelId
        self.seq = seq
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case channelId = "channel_id"
        case seq = "seq"
    }
}

/// A person added a reaction (#46).
public struct ReactAddEvent: Decodable, Equatable, Sendable {
    public let messageId: String
    public let channelId: String
    public let emoji: String
    public let personId: String

    public init(messageId: String, channelId: String, emoji: String, personId: String) {
        self.messageId = messageId
        self.channelId = channelId
        self.emoji = emoji
        self.personId = personId
    }

    enum CodingKeys: String, CodingKey {
        case messageId = "message_id"
        case channelId = "channel_id"
        case emoji = "emoji"
        case personId = "person_id"
    }
}

/// A person took a reaction away (#46).
public struct ReactRemoveEvent: Decodable, Equatable, Sendable {
    public let messageId: String
    public let channelId: String
    public let emoji: String
    public let personId: String

    public init(messageId: String, channelId: String, emoji: String, personId: String) {
        self.messageId = messageId
        self.channelId = channelId
        self.emoji = emoji
        self.personId = personId
    }

    enum CodingKeys: String, CodingKey {
        case messageId = "message_id"
        case channelId = "channel_id"
        case emoji = "emoji"
        case personId = "person_id"
    }
}

/// A person is typing (#45). Apps send it at most once in 3 seconds and show it for 5.
public struct TypingEvent: Codable, Equatable, Sendable {
    public let personId: String

    public init(personId: String) {
        self.personId = personId
    }

    enum CodingKeys: String, CodingKey {
        case personId = "person_id"
    }
}

/// The person read a channel on one of their devices (#46).
public struct ReadUpdateEvent: Decodable, Equatable, Sendable {
    public let channelId: String
    public let lastSeenSeq: Int64

    public init(channelId: String, lastSeenSeq: Int64) {
        self.channelId = channelId
        self.lastSeenSeq = lastSeenSeq
    }

    enum CodingKeys: String, CodingKey {
        case channelId = "channel_id"
        case lastSeenSeq = "last_seen_seq"
    }
}

/// A new or grown notification (#48).
public struct NotifyNewEvent: Decodable, Equatable, Sendable {
    public let id: String
    public let type: NotificationType
    public let refType: NotificationRefType
    public let refId: String
    public let channelId: String?
    /// How many things this one notification stands for.
    public let count: Int
    public let createdAt: Date

    public init(id: String, type: NotificationType, refType: NotificationRefType, refId: String, channelId: String?, count: Int, createdAt: Date) {
        self.id = id
        self.type = type
        self.refType = refType
        self.refId = refId
        self.channelId = channelId
        self.count = count
        self.createdAt = createdAt
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case type = "type"
        case refType = "ref_type"
        case refId = "ref_id"
        case channelId = "channel_id"
        case count = "count"
        case createdAt = "created_at"
    }
}

/// Someone calls the person (#54, #86).
public struct CallRingEvent: Decodable, Equatable, Sendable {
    public let callId: String
    public let kind: CallKind
    public let caller: Caller
    public let expiresAt: Date

    public init(callId: String, kind: CallKind, caller: Caller, expiresAt: Date) {
        self.callId = callId
        self.kind = kind
        self.caller = caller
        self.expiresAt = expiresAt
    }

    enum CodingKeys: String, CodingKey {
        case callId = "call_id"
        case kind = "kind"
        case caller = "caller"
        case expiresAt = "expires_at"
    }
}

/// The call no longer rings (#54, #86).
public struct CallCancelEvent: Decodable, Equatable, Sendable {
    public let callId: String
    public let reason: CallCancelReason

    public init(callId: String, reason: CallCancelReason) {
        self.callId = callId
        self.reason = reason
    }

    enum CodingKeys: String, CodingKey {
        case callId = "call_id"
        case reason = "reason"
    }
}

/// Someone started a direct chat with the person (#45).
public struct DmCreatedEvent: Decodable, Equatable, Sendable {
    public let channelId: String

    public init(channelId: String) {
        self.channelId = channelId
    }

    enum CodingKeys: String, CodingKey {
        case channelId = "channel_id"
    }
}

/// The person's timer started, stopped or changed (#61).
public struct TimerChangedEvent: Decodable, Equatable, Sendable {
    public let running: Bool
    public let entryId: String
    public let taskId: String?
    public let projectId: String?
    public let startedAt: Date

    public init(running: Bool, entryId: String, taskId: String?, projectId: String?, startedAt: Date) {
        self.running = running
        self.entryId = entryId
        self.taskId = taskId
        self.projectId = projectId
        self.startedAt = startedAt
    }

    enum CodingKeys: String, CodingKey {
        case running = "running"
        case entryId = "entry_id"
        case taskId = "task_id"
        case projectId = "project_id"
        case startedAt = "started_at"
    }
}

/// A task is new or changed (#63). An older revision than the one on screen is ignored.
public struct TaskUpsertEvent: Decodable, Equatable, Sendable {
    public let id: String
    /// Null for a personal task.
    public let projectId: String?
    public let stageId: String?
    public let state: TaskState
    public let assigneeKind: AssigneeKind?
    public let assigneeId: String?
    /// The order inside the stage.
    public let position: Double
    public let revision: Int
    public let archived: Bool
    public let updatedAt: Date

    public init(id: String, projectId: String?, stageId: String?, state: TaskState, assigneeKind: AssigneeKind?, assigneeId: String?, position: Double, revision: Int, archived: Bool, updatedAt: Date) {
        self.id = id
        self.projectId = projectId
        self.stageId = stageId
        self.state = state
        self.assigneeKind = assigneeKind
        self.assigneeId = assigneeId
        self.position = position
        self.revision = revision
        self.archived = archived
        self.updatedAt = updatedAt
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case projectId = "project_id"
        case stageId = "stage_id"
        case state = "state"
        case assigneeKind = "assignee_kind"
        case assigneeId = "assignee_id"
        case position = "position"
        case revision = "revision"
        case archived = "archived"
        case updatedAt = "updated_at"
    }
}

/// Only the stage or the order of a task changed (#63).
public struct TaskMoveEvent: Decodable, Equatable, Sendable {
    public let id: String
    /// Null for a personal task.
    public let projectId: String?
    public let stageId: String?
    public let state: TaskState
    public let assigneeKind: AssigneeKind?
    public let assigneeId: String?
    /// The order inside the stage.
    public let position: Double
    public let revision: Int
    public let archived: Bool
    public let updatedAt: Date

    public init(id: String, projectId: String?, stageId: String?, state: TaskState, assigneeKind: AssigneeKind?, assigneeId: String?, position: Double, revision: Int, archived: Bool, updatedAt: Date) {
        self.id = id
        self.projectId = projectId
        self.stageId = stageId
        self.state = state
        self.assigneeKind = assigneeKind
        self.assigneeId = assigneeId
        self.position = position
        self.revision = revision
        self.archived = archived
        self.updatedAt = updatedAt
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case projectId = "project_id"
        case stageId = "stage_id"
        case state = "state"
        case assigneeKind = "assignee_kind"
        case assigneeId = "assignee_id"
        case position = "position"
        case revision = "revision"
        case archived = "archived"
        case updatedAt = "updated_at"
    }
}

/// A new comment on a task (#63).
public struct CommentNewEvent: Decodable, Equatable, Sendable {
    public let id: String
    public let taskId: String
    public let authorPersonId: String
    public let createdAt: Date

    public init(id: String, taskId: String, authorPersonId: String, createdAt: Date) {
        self.id = id
        self.taskId = taskId
        self.authorPersonId = authorPersonId
        self.createdAt = createdAt
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case taskId = "task_id"
        case authorPersonId = "author_person_id"
        case createdAt = "created_at"
    }
}

/// A milestone is new, changed or deleted (#105).
public struct MilestoneUpsertEvent: Decodable, Equatable, Sendable {
    public let id: String
    public let projectId: String
    public let dueOn: String
    public let reached: Bool

    public init(id: String, projectId: String, dueOn: String, reached: Bool) {
        self.id = id
        self.projectId = projectId
        self.dueOn = dueOn
        self.reached = reached
    }

    enum CodingKeys: String, CodingKey {
        case id = "id"
        case projectId = "project_id"
        case dueOn = "due_on"
        case reached = "reached"
    }
}

/// The state of the call changed (#54, #86).
public struct CallStateEvent: Decodable, Equatable, Sendable {
    public let status: CallStatus

    public init(status: CallStatus) {
        self.status = status
    }

    enum CodingKeys: String, CodingKey {
        case status = "status"
    }
}

/// The state of a recording changed (#59).
public struct RecordingStateEvent: Decodable, Equatable, Sendable {
    public let callId: String
    public let recordingId: String
    public let state: RecordingState
    /// Null until it records.
    public let startedAt: Date?
    public let startedBy: String?
    /// Why it failed.
    public let reason: String?

    public init(callId: String, recordingId: String, state: RecordingState, startedAt: Date?, startedBy: String?, reason: String?) {
        self.callId = callId
        self.recordingId = recordingId
        self.state = state
        self.startedAt = startedAt
        self.startedBy = startedBy
        self.reason = reason
    }

    enum CodingKeys: String, CodingKey {
        case callId = "call_id"
        case recordingId = "recording_id"
        case state = "state"
        case startedAt = "started_at"
        case startedBy = "started_by"
        case reason = "reason"
    }
}

extension TypingEvent {
    /// What the app broadcasts.
    public var message: LiveMessage<Self> { LiveMessage(type: "typing", data: self) }
}

public struct Caller: Decodable, Equatable, Sendable {
    public let personId: String
    public let name: String
    /// Null without a picture.
    public let avatarKey: String?

    public init(personId: String, name: String, avatarKey: String?) {
        self.personId = personId
        self.name = name
        self.avatarKey = avatarKey
    }

    enum CodingKeys: String, CodingKey {
        case personId = "person_id"
        case name = "name"
        case avatarKey = "avatar_key"
    }
}

/// `unknown` stands for a word of a newer server.
public enum MemberStatus: String, Decodable, CaseIterable, Sendable {
    case available = "available"
    case busy = "busy"
    case focusing = "focusing"
    case away = "away"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum AuthorKind: String, Decodable, CaseIterable, Sendable {
    case person = "person"
    case dina = "dina"
    case system = "system"
    case agent = "agent"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum NotificationType: String, Decodable, CaseIterable, Sendable {
    case dm = "dm"
    case mention = "mention"
    case threadReply = "thread_reply"
    case channelMessage = "channel_message"
    case taskAssigned = "task_assigned"
    case taskDue = "task_due"
    case reviewRequested = "review_requested"
    case callMissed = "call_missed"
    case dinaAction = "dina_action"
    case monitoringOn = "monitoring_on"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum NotificationRefType: String, Decodable, CaseIterable, Sendable {
    case message = "message"
    case channel = "channel"
    case task = "task"
    case call = "call"
    case dinaAction = "dina_action"
    case settings = "settings"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum CallKind: String, Decodable, CaseIterable, Sendable {
    case direct = "direct"
    case huddle = "huddle"
    case room = "room"
    case meeting = "meeting"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum CallStatus: String, Decodable, CaseIterable, Sendable {
    case idle = "idle"
    case ringing = "ringing"
    case live = "live"
    case missed = "missed"
    case declined = "declined"
    case cancelled = "cancelled"
    case ended = "ended"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum CallCancelReason: String, Decodable, CaseIterable, Sendable {
    case answeredElsewhere = "answered_elsewhere"
    case cancelled = "cancelled"
    case missed = "missed"
    case declined = "declined"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum RecordingState: String, Decodable, CaseIterable, Sendable {
    case pending = "pending"
    case recording = "recording"
    case processing = "processing"
    case ready = "ready"
    case failed = "failed"
    case deleted = "deleted"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum TaskState: String, Decodable, CaseIterable, Sendable {
    case todo = "todo"
    case inProgress = "in_progress"
    case inReview = "in_review"
    case blocked = "blocked"
    case done = "done"
    case cancelled = "cancelled"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

/// `unknown` stands for a word of a newer server.
public enum AssigneeKind: String, Decodable, CaseIterable, Sendable {
    case person = "person"
    case agent = "agent"
    case unknown = "unknown"

    public init(from decoder: any Decoder) throws {
        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .unknown
    }
}

public enum LiveTopic {
    /// Everyone in the company.
    public static func org(_ orgId: String) -> String { "wp:org:\(orgId)" }
    /// The people in the channel.
    public static func channel(_ channelId: String) -> String { "wp:chan:\(channelId)" }
    /// That person only.
    public static func person(_ personId: String) -> String { "wp:user:\(personId)" }
    /// The people in the project.
    public static func project(_ projectId: String) -> String { "wp:proj:\(projectId)" }
    /// The people in the call.
    public static func call(_ callId: String) -> String { "wp:call:\(callId)" }
}
