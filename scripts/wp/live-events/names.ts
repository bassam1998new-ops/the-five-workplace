const capitalised = (word: string): string => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

/** `msg.new` and `layout_published` as `MsgNew` and `LayoutPublished`. */
const pascal = (name: string): string => name.split(/[._]/u).map(capitalised).join("");

/** `channel_id` as a property name: `channelId`. */
export const camel = (name: string): string => {
  const whole = pascal(name);
  return `${whole.charAt(0).toLowerCase()}${whole.slice(1)}`;
};

/** The type name of an event; the ending keeps `member.status` apart from the `MemberStatus` it carries. */
export const eventName = (type: string): string => `${pascal(type)}Event`;
