// Generated from openapi/workplace-events.v1.json by "pnpm wp:openapi:gen". Do not edit.

package space.thefive.workplace.api.events

import java.util.UUID
import kotlinx.serialization.KSerializer
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonObject

sealed interface LiveEvent

internal val liveEventSerializers: Map<String, KSerializer<out LiveEvent>> = mapOf(
    "member.status" to MemberStatusEvent.serializer(),
    "office.layout_published" to OfficeLayoutPublishedEvent.serializer(),
    "msg.new" to MsgNewEvent.serializer(),
    "msg.edit" to MsgEditEvent.serializer(),
    "msg.delete" to MsgDeleteEvent.serializer(),
    "react.add" to ReactAddEvent.serializer(),
    "react.remove" to ReactRemoveEvent.serializer(),
    "typing" to TypingEvent.serializer(),
    "read.update" to ReadUpdateEvent.serializer(),
    "notify.new" to NotifyNewEvent.serializer(),
    "call.ring" to CallRingEvent.serializer(),
    "call.cancel" to CallCancelEvent.serializer(),
    "dm.created" to DmCreatedEvent.serializer(),
    "timer.changed" to TimerChangedEvent.serializer(),
    "task.upsert" to TaskUpsertEvent.serializer(),
    "task.move" to TaskMoveEvent.serializer(),
    "comment.new" to CommentNewEvent.serializer(),
    "milestone.upsert" to MilestoneUpsertEvent.serializer(),
    "call.state" to CallStateEvent.serializer(),
    "recording.state" to RecordingStateEvent.serializer(),
)

/** A person chose another status or status text (#26). */
@Serializable
data class MemberStatusEvent(
    @SerialName("person_id") val personId: Id,
    @SerialName("status") val status: MemberStatus,
    @SerialName("status_text") val statusText: String?,
    @SerialName("changed_at") val changedAt: Time,
) : LiveEvent

/** An office has a new published layout (#102). */
@Serializable
data class OfficeLayoutPublishedEvent(
    @SerialName("office_id") val officeId: Id,
    @SerialName("layout_version") val layoutVersion: Int,
) : LiveEvent

/** A new message in the channel (#45). Fetch the whole message by id. */
@Serializable
data class MsgNewEvent(
    @SerialName("id") val id: Id,
    @SerialName("channel_id") val channelId: Id,
    /** The place in the channel; a gap means a missed message. */
    @SerialName("seq") val seq: Long,
    /** The first message of the thread, for a reply. */
    @SerialName("parent_id") val parentId: Id?,
    @SerialName("author_kind") val authorKind: AuthorKind,
    @SerialName("author_person_id") val authorPersonId: Id?,
    /** The id the sending app made, to match its own unsent copy. */
    @SerialName("client_id") val clientId: Id?,
    @SerialName("created_at") val createdAt: Time,
    /** The first 140 characters. */
    @SerialName("preview") val preview: String,
    @SerialName("attachment_count") val attachmentCount: Int,
) : LiveEvent

/** The text of a message changed (#45). */
@Serializable
data class MsgEditEvent(
    @SerialName("id") val id: Id,
    @SerialName("channel_id") val channelId: Id,
    @SerialName("seq") val seq: Long,
    @SerialName("edited_at") val editedAt: Time,
    /** The first 140 characters. */
    @SerialName("preview") val preview: String,
) : LiveEvent

/** A message was deleted (#45). */
@Serializable
data class MsgDeleteEvent(
    @SerialName("id") val id: Id,
    @SerialName("channel_id") val channelId: Id,
    @SerialName("seq") val seq: Long,
) : LiveEvent

/** A person added a reaction (#46). */
@Serializable
data class ReactAddEvent(
    @SerialName("message_id") val messageId: Id,
    @SerialName("channel_id") val channelId: Id,
    @SerialName("emoji") val emoji: String,
    @SerialName("person_id") val personId: Id,
) : LiveEvent

/** A person took a reaction away (#46). */
@Serializable
data class ReactRemoveEvent(
    @SerialName("message_id") val messageId: Id,
    @SerialName("channel_id") val channelId: Id,
    @SerialName("emoji") val emoji: String,
    @SerialName("person_id") val personId: Id,
) : LiveEvent

/** A person is typing (#45). Apps send it at most once in 3 seconds and show it for 5. */
@Serializable
data class TypingEvent(
    @SerialName("person_id") val personId: Id,
) : LiveEvent

/** The person read a channel on one of their devices (#46). */
@Serializable
data class ReadUpdateEvent(
    @SerialName("channel_id") val channelId: Id,
    @SerialName("last_read_seq") val lastReadSeq: Long,
) : LiveEvent

/** A new or grown notification (#48). */
@Serializable
data class NotifyNewEvent(
    @SerialName("id") val id: Id,
    @SerialName("type") val type: NotificationType,
    @SerialName("ref_type") val refType: NotificationRefType,
    @SerialName("ref_id") val refId: Id,
    @SerialName("channel_id") val channelId: Id?,
    /** How many things this one notification stands for. */
    @SerialName("count") val count: Int,
    @SerialName("created_at") val createdAt: Time,
) : LiveEvent

/** Someone calls the person (#54, #86). */
@Serializable
data class CallRingEvent(
    @SerialName("call_id") val callId: Id,
    @SerialName("kind") val kind: CallKind,
    @SerialName("caller") val caller: Caller,
    @SerialName("expires_at") val expiresAt: Time,
) : LiveEvent

/** The call no longer rings (#54, #86). */
@Serializable
data class CallCancelEvent(
    @SerialName("call_id") val callId: Id,
    @SerialName("reason") val reason: CallCancelReason,
) : LiveEvent

/** Someone started a direct chat with the person (#45). */
@Serializable
data class DmCreatedEvent(
    @SerialName("channel_id") val channelId: Id,
) : LiveEvent

/** The person's timer started, stopped or changed (#61). */
@Serializable
data class TimerChangedEvent(
    @SerialName("running") val running: Boolean,
    @SerialName("entry_id") val entryId: Id,
    @SerialName("task_id") val taskId: Id?,
    @SerialName("project_id") val projectId: Id?,
    @SerialName("started_at") val startedAt: Time,
) : LiveEvent

/** A task is new or changed (#63). An older revision than the one on screen is ignored. */
@Serializable
data class TaskUpsertEvent(
    @SerialName("id") val id: Id,
    /** Null for a personal task. */
    @SerialName("project_id") val projectId: Id?,
    @SerialName("stage_id") val stageId: Id?,
    @SerialName("state") val state: TaskState,
    @SerialName("assignee_kind") val assigneeKind: AssigneeKind?,
    @SerialName("assignee_id") val assigneeId: Id?,
    /** The order inside the stage. */
    @SerialName("position") val position: Double,
    @SerialName("revision") val revision: Int,
    @SerialName("archived") val archived: Boolean,
    @SerialName("updated_at") val updatedAt: Time,
) : LiveEvent

/** Only the stage or the order of a task changed (#63). */
@Serializable
data class TaskMoveEvent(
    @SerialName("id") val id: Id,
    /** Null for a personal task. */
    @SerialName("project_id") val projectId: Id?,
    @SerialName("stage_id") val stageId: Id?,
    @SerialName("state") val state: TaskState,
    @SerialName("assignee_kind") val assigneeKind: AssigneeKind?,
    @SerialName("assignee_id") val assigneeId: Id?,
    /** The order inside the stage. */
    @SerialName("position") val position: Double,
    @SerialName("revision") val revision: Int,
    @SerialName("archived") val archived: Boolean,
    @SerialName("updated_at") val updatedAt: Time,
) : LiveEvent

/** A new comment on a task (#63). */
@Serializable
data class CommentNewEvent(
    @SerialName("id") val id: Id,
    @SerialName("task_id") val taskId: Id,
    @SerialName("author_person_id") val authorPersonId: Id,
    @SerialName("created_at") val createdAt: Time,
) : LiveEvent

/** A milestone is new, changed or deleted (#105). */
@Serializable
data class MilestoneUpsertEvent(
    @SerialName("id") val id: Id,
    @SerialName("project_id") val projectId: Id,
    @SerialName("due_on") val dueOn: Day,
    @SerialName("reached") val reached: Boolean,
) : LiveEvent

/** The state of the call changed (#54, #86). */
@Serializable
data class CallStateEvent(
    @SerialName("status") val status: CallStatus,
) : LiveEvent

/** The state of a recording changed (#59). */
@Serializable
data class RecordingStateEvent(
    @SerialName("call_id") val callId: Id,
    @SerialName("recording_id") val recordingId: Id,
    @SerialName("state") val state: RecordingState,
    /** Null until it records. */
    @SerialName("started_at") val startedAt: Time?,
    @SerialName("started_by") val startedBy: Id?,
    /** Why it failed. */
    @SerialName("reason") val reason: String?,
) : LiveEvent

/** What the app broadcasts. */
fun TypingEvent.toMessage(): JsonObject = liveMessage("typing", TypingEvent.serializer(), this)

@Serializable
data class Caller(
    @SerialName("person_id") val personId: Id,
    @SerialName("name") val name: String,
    /** Null without a picture. */
    @SerialName("avatar_key") val avatarKey: String?,
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = MemberStatusSerializer::class)
enum class MemberStatus(val word: String) {
    AVAILABLE("available"),
    BUSY("busy"),
    FOCUSING("focusing"),
    AWAY("away"),
    UNKNOWN("unknown"),
}

internal object MemberStatusSerializer : KSerializer<MemberStatus> by textSerializer(
    name = "MemberStatus",
    read = { text -> MemberStatus.entries.find { it.word == text } ?: MemberStatus.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = AuthorKindSerializer::class)
enum class AuthorKind(val word: String) {
    PERSON("person"),
    DINA("dina"),
    SYSTEM("system"),
    AGENT("agent"),
    UNKNOWN("unknown"),
}

internal object AuthorKindSerializer : KSerializer<AuthorKind> by textSerializer(
    name = "AuthorKind",
    read = { text -> AuthorKind.entries.find { it.word == text } ?: AuthorKind.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = NotificationTypeSerializer::class)
enum class NotificationType(val word: String) {
    DM("dm"),
    MENTION("mention"),
    THREAD_REPLY("thread_reply"),
    CHANNEL_MESSAGE("channel_message"),
    TASK_ASSIGNED("task_assigned"),
    TASK_DUE("task_due"),
    REVIEW_REQUESTED("review_requested"),
    CALL_MISSED("call_missed"),
    DINA_ACTION("dina_action"),
    MONITORING_ON("monitoring_on"),
    UNKNOWN("unknown"),
}

internal object NotificationTypeSerializer : KSerializer<NotificationType> by textSerializer(
    name = "NotificationType",
    read = { text -> NotificationType.entries.find { it.word == text } ?: NotificationType.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = NotificationRefTypeSerializer::class)
enum class NotificationRefType(val word: String) {
    MESSAGE("message"),
    CHANNEL("channel"),
    TASK("task"),
    CALL("call"),
    DINA_ACTION("dina_action"),
    SETTINGS("settings"),
    UNKNOWN("unknown"),
}

internal object NotificationRefTypeSerializer : KSerializer<NotificationRefType> by textSerializer(
    name = "NotificationRefType",
    read = { text -> NotificationRefType.entries.find { it.word == text } ?: NotificationRefType.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = CallKindSerializer::class)
enum class CallKind(val word: String) {
    DIRECT("direct"),
    HUDDLE("huddle"),
    ROOM("room"),
    MEETING("meeting"),
    UNKNOWN("unknown"),
}

internal object CallKindSerializer : KSerializer<CallKind> by textSerializer(
    name = "CallKind",
    read = { text -> CallKind.entries.find { it.word == text } ?: CallKind.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = CallStatusSerializer::class)
enum class CallStatus(val word: String) {
    IDLE("idle"),
    RINGING("ringing"),
    LIVE("live"),
    MISSED("missed"),
    DECLINED("declined"),
    CANCELLED("cancelled"),
    ENDED("ended"),
    UNKNOWN("unknown"),
}

internal object CallStatusSerializer : KSerializer<CallStatus> by textSerializer(
    name = "CallStatus",
    read = { text -> CallStatus.entries.find { it.word == text } ?: CallStatus.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = CallCancelReasonSerializer::class)
enum class CallCancelReason(val word: String) {
    ANSWERED_ELSEWHERE("answered_elsewhere"),
    CANCELLED("cancelled"),
    MISSED("missed"),
    DECLINED("declined"),
    UNKNOWN("unknown"),
}

internal object CallCancelReasonSerializer : KSerializer<CallCancelReason> by textSerializer(
    name = "CallCancelReason",
    read = { text -> CallCancelReason.entries.find { it.word == text } ?: CallCancelReason.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = RecordingStateSerializer::class)
enum class RecordingState(val word: String) {
    PENDING("pending"),
    RECORDING("recording"),
    PROCESSING("processing"),
    READY("ready"),
    FAILED("failed"),
    DELETED("deleted"),
    UNKNOWN("unknown"),
}

internal object RecordingStateSerializer : KSerializer<RecordingState> by textSerializer(
    name = "RecordingState",
    read = { text -> RecordingState.entries.find { it.word == text } ?: RecordingState.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = TaskStateSerializer::class)
enum class TaskState(val word: String) {
    TODO("todo"),
    IN_PROGRESS("in_progress"),
    IN_REVIEW("in_review"),
    BLOCKED("blocked"),
    DONE("done"),
    CANCELLED("cancelled"),
    UNKNOWN("unknown"),
}

internal object TaskStateSerializer : KSerializer<TaskState> by textSerializer(
    name = "TaskState",
    read = { text -> TaskState.entries.find { it.word == text } ?: TaskState.UNKNOWN },
    write = { it.word },
)

/** `UNKNOWN` stands for a word of a newer server. */
@Serializable(with = AssigneeKindSerializer::class)
enum class AssigneeKind(val word: String) {
    PERSON("person"),
    AGENT("agent"),
    UNKNOWN("unknown"),
}

internal object AssigneeKindSerializer : KSerializer<AssigneeKind> by textSerializer(
    name = "AssigneeKind",
    read = { text -> AssigneeKind.entries.find { it.word == text } ?: AssigneeKind.UNKNOWN },
    write = { it.word },
)

object LiveTopic {
    /** Everyone in the company. */
    fun org(orgId: UUID): String = "wp:org:$orgId"

    /** The people in the channel. */
    fun channel(channelId: UUID): String = "wp:chan:$channelId"

    /** That person only. */
    fun person(personId: UUID): String = "wp:user:$personId"

    /** The people in the project. */
    fun project(projectId: UUID): String = "wp:proj:$projectId"

    /** The people in the call. */
    fun call(callId: UUID): String = "wp:call:$callId"
}
