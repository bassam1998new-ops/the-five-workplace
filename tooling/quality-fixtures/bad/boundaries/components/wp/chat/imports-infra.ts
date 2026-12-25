import { loadMessage } from "../../../lib/wp/chat/infra/message-repo.ts";

export const shownMessage = (id: string): string => loadMessage(id);
