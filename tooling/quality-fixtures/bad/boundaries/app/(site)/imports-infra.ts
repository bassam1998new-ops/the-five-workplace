import { loadMessage } from "../../lib/wp/chat/infra/message-repo.ts";

export const readMessage = (id: string): string => loadMessage(id);
