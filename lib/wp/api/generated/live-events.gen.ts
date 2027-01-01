// Generated from openapi/workplace-events.v1.json by "pnpm wp:openapi:gen". Do not edit.

import * as z from "zod";

/** `unknown` stands for a word of a newer server. */
export const zMemberStatus = z.string().pipe(z.enum(["available","busy","focusing","away","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zAuthorKind = z.string().pipe(z.enum(["person","dina","system","agent","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zNotificationType = z.string().pipe(z.enum(["dm","mention","thread_reply","channel_message","task_assigned","task_due","review_requested","call_missed","dina_action","monitoring_on","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zNotificationRefType = z.string().pipe(z.enum(["message","channel","task","call","dina_action","settings","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zCallKind = z.string().pipe(z.enum(["direct","huddle","room","meeting","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zCallStatus = z.string().pipe(z.enum(["idle","ringing","live","missed","declined","cancelled","ended","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zCallCancelReason = z.string().pipe(z.enum(["answered_elsewhere","cancelled","missed","declined","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zRecordingState = z.string().pipe(z.enum(["pending","recording","processing","ready","failed","deleted","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zTaskState = z.string().pipe(z.enum(["todo","in_progress","in_review","blocked","done","cancelled","unknown"]).catch("unknown"));

/** `unknown` stands for a word of a newer server. */
export const zAssigneeKind = z.string().pipe(z.enum(["person","agent","unknown"]).catch("unknown"));

export const zCaller = z.object({
  person_id: z.uuid(),
  name: z.string(),
  /** Null without a picture. */
  avatar_key: z.string().nullable(),
});

/** A person chose another status or status text (#26). */
export const zMemberStatusEvent = z.object({
  v: z.literal(1),
  type: z.literal("member.status"),
  data: z.object({
    person_id: z.uuid(),
    status: zMemberStatus,
    status_text: z.string().nullable(),
    changed_at: z.iso.datetime({ offset: true }),
  }),
});

/** An office has a new published layout (#102). */
export const zOfficeLayoutPublishedEvent = z.object({
  v: z.literal(1),
  type: z.literal("office.layout_published"),
  data: z.object({
    office_id: z.uuid(),
    layout_version: z.int(),
  }),
});

/** A new message in the channel (#45). Fetch the whole message by id. */
export const zMsgNewEvent = z.object({
  v: z.literal(1),
  type: z.literal("msg.new"),
  data: z.object({
    id: z.uuid(),
    channel_id: z.uuid(),
    /** The place in the channel; a gap means a missed message. */
    seq: z.int(),
    /** The first message of the thread, for a reply. */
    parent_id: z.uuid().nullable(),
    author_kind: zAuthorKind,
    author_person_id: z.uuid().nullable(),
    /** The id the sending app made, to match its own unsent copy. */
    client_id: z.uuid().nullable(),
    created_at: z.iso.datetime({ offset: true }),
    /** The first 140 characters. */
    preview: z.string(),
    attachment_count: z.int(),
  }),
});

/** The text of a message changed (#45). */
export const zMsgEditEvent = z.object({
  v: z.literal(1),
  type: z.literal("msg.edit"),
  data: z.object({
    id: z.uuid(),
    channel_id: z.uuid(),
    seq: z.int(),
    edited_at: z.iso.datetime({ offset: true }),
    /** The first 140 characters. */
    preview: z.string(),
  }),
});

/** A message was deleted (#45). */
export const zMsgDeleteEvent = z.object({
  v: z.literal(1),
  type: z.literal("msg.delete"),
  data: z.object({
    id: z.uuid(),
    channel_id: z.uuid(),
    seq: z.int(),
  }),
});

/** A person added a reaction (#46). */
export const zReactAddEvent = z.object({
  v: z.literal(1),
  type: z.literal("react.add"),
  data: z.object({
    message_id: z.uuid(),
    channel_id: z.uuid(),
    emoji: z.string(),
    person_id: z.uuid(),
  }),
});

/** A person took a reaction away (#46). */
export const zReactRemoveEvent = z.object({
  v: z.literal(1),
  type: z.literal("react.remove"),
  data: z.object({
    message_id: z.uuid(),
    channel_id: z.uuid(),
    emoji: z.string(),
    person_id: z.uuid(),
  }),
});

/** A person is typing (#45). Apps send it at most once in 3 seconds and show it for 5. */
export const zTypingEvent = z.object({
  v: z.literal(1),
  type: z.literal("typing"),
  data: z.object({
    person_id: z.uuid(),
  }),
});

/** The person read a channel on one of their devices (#46). */
export const zReadUpdateEvent = z.object({
  v: z.literal(1),
  type: z.literal("read.update"),
  data: z.object({
    channel_id: z.uuid(),
    last_seen_seq: z.int(),
  }),
});

/** A new or grown notification (#48). */
export const zNotifyNewEvent = z.object({
  v: z.literal(1),
  type: z.literal("notify.new"),
  data: z.object({
    id: z.uuid(),
    type: zNotificationType,
    ref_type: zNotificationRefType,
    ref_id: z.uuid(),
    channel_id: z.uuid().nullable(),
    /** How many things this one notification stands for. */
    count: z.int(),
    created_at: z.iso.datetime({ offset: true }),
  }),
});

/** Someone calls the person (#54, #86). */
export const zCallRingEvent = z.object({
  v: z.literal(1),
  type: z.literal("call.ring"),
  data: z.object({
    call_id: z.uuid(),
    kind: zCallKind,
    caller: zCaller,
    expires_at: z.iso.datetime({ offset: true }),
  }),
});

/** The call no longer rings (#54, #86). */
export const zCallCancelEvent = z.object({
  v: z.literal(1),
  type: z.literal("call.cancel"),
  data: z.object({
    call_id: z.uuid(),
    reason: zCallCancelReason,
  }),
});

/** Someone started a direct chat with the person (#45). */
export const zDmCreatedEvent = z.object({
  v: z.literal(1),
  type: z.literal("dm.created"),
  data: z.object({
    channel_id: z.uuid(),
  }),
});

/** The person's timer started, stopped or changed (#61). */
export const zTimerChangedEvent = z.object({
  v: z.literal(1),
  type: z.literal("timer.changed"),
  data: z.object({
    running: z.boolean(),
    entry_id: z.uuid(),
    task_id: z.uuid().nullable(),
    project_id: z.uuid().nullable(),
    started_at: z.iso.datetime({ offset: true }),
  }),
});

/** A task is new or changed (#63). An older revision than the one on screen is ignored. */
export const zTaskUpsertEvent = z.object({
  v: z.literal(1),
  type: z.literal("task.upsert"),
  data: z.object({
    id: z.uuid(),
    /** Null for a personal task. */
    project_id: z.uuid().nullable(),
    stage_id: z.uuid().nullable(),
    state: zTaskState,
    assignee_kind: zAssigneeKind.nullable(),
    assignee_id: z.uuid().nullable(),
    /** The order inside the stage. */
    position: z.number(),
    revision: z.int(),
    archived: z.boolean(),
    updated_at: z.iso.datetime({ offset: true }),
  }),
});

/** Only the stage or the order of a task changed (#63). */
export const zTaskMoveEvent = z.object({
  v: z.literal(1),
  type: z.literal("task.move"),
  data: z.object({
    id: z.uuid(),
    /** Null for a personal task. */
    project_id: z.uuid().nullable(),
    stage_id: z.uuid().nullable(),
    state: zTaskState,
    assignee_kind: zAssigneeKind.nullable(),
    assignee_id: z.uuid().nullable(),
    /** The order inside the stage. */
    position: z.number(),
    revision: z.int(),
    archived: z.boolean(),
    updated_at: z.iso.datetime({ offset: true }),
  }),
});

/** A new comment on a task (#63). */
export const zCommentNewEvent = z.object({
  v: z.literal(1),
  type: z.literal("comment.new"),
  data: z.object({
    id: z.uuid(),
    task_id: z.uuid(),
    author_person_id: z.uuid(),
    created_at: z.iso.datetime({ offset: true }),
  }),
});

/** A milestone is new, changed or deleted (#105). */
export const zMilestoneUpsertEvent = z.object({
  v: z.literal(1),
  type: z.literal("milestone.upsert"),
  data: z.object({
    id: z.uuid(),
    project_id: z.uuid(),
    due_on: z.iso.date(),
    reached: z.boolean(),
  }),
});

/** The state of the call changed (#54, #86). */
export const zCallStateEvent = z.object({
  v: z.literal(1),
  type: z.literal("call.state"),
  data: z.object({
    status: zCallStatus,
  }),
});

/** The state of a recording changed (#59). */
export const zRecordingStateEvent = z.object({
  v: z.literal(1),
  type: z.literal("recording.state"),
  data: z.object({
    call_id: z.uuid(),
    recording_id: z.uuid(),
    state: zRecordingState,
    /** Null until it records. */
    started_at: z.iso.datetime({ offset: true }).nullable(),
    started_by: z.uuid().nullable(),
    /** Why it failed. */
    reason: z.string().nullable(),
  }),
});

export const zLiveEvent = z.discriminatedUnion("type", [
  zMemberStatusEvent,
  zOfficeLayoutPublishedEvent,
  zMsgNewEvent,
  zMsgEditEvent,
  zMsgDeleteEvent,
  zReactAddEvent,
  zReactRemoveEvent,
  zTypingEvent,
  zReadUpdateEvent,
  zNotifyNewEvent,
  zCallRingEvent,
  zCallCancelEvent,
  zDmCreatedEvent,
  zTimerChangedEvent,
  zTaskUpsertEvent,
  zTaskMoveEvent,
  zCommentNewEvent,
  zMilestoneUpsertEvent,
  zCallStateEvent,
  zRecordingStateEvent,
]);

export type LiveEvent = z.infer<typeof zLiveEvent>;
export type LiveEventOf<Type extends LiveEvent["type"]> = Extract<LiveEvent, { type: Type }>;

/** The events of each topic. */
export interface TopicEvents {
  /** Everyone in the company. */
  org: LiveEventOf<"member.status" | "office.layout_published">;
  /** The people in the channel. */
  channel: LiveEventOf<"msg.new" | "msg.edit" | "msg.delete" | "react.add" | "react.remove" | "typing">;
  /** That person only. */
  person: LiveEventOf<"notify.new" | "read.update" | "call.ring" | "call.cancel" | "dm.created" | "timer.changed" | "task.upsert" | "task.move">;
  /** The people in the project. */
  project: LiveEventOf<"task.upsert" | "task.move" | "comment.new" | "milestone.upsert">;
  /** The people in the call. */
  call: LiveEventOf<"call.state" | "recording.state">;
}

export const liveTopics = {
  org: (orgId: string) => `wp:org:${orgId}`,
  channel: (channelId: string) => `wp:chan:${channelId}`,
  person: (personId: string) => `wp:user:${personId}`,
  project: (projectId: string) => `wp:proj:${projectId}`,
  call: (callId: string) => `wp:call:${callId}`,
} as const;

const zEnvelope = z.object({ v: z.int(), type: z.string() });
const eventTypes: ReadonlySet<string> = new Set(zLiveEvent.options.map((option) => option.shape.type.value));

/**
 * The event in a broadcast, or null for one that this version of the app does not know.
 * Throws when a known event breaks the contract.
 */
export function readLiveEvent(payload: unknown): LiveEvent | null {
  const { v, type } = zEnvelope.parse(payload);
  return v === 1 && eventTypes.has(type) ? zLiveEvent.parse(payload) : null;
}
