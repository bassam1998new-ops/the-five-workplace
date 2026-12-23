import { loadMessage } from "../infra/message-repo.ts";

export const messageTitle = (id: string): string => loadMessage(id).toUpperCase();
