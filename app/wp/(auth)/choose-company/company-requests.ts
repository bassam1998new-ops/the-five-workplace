import type { Company, Person } from "../../../../components/wp/access/ChooseCompany";
import type { WantedCompany } from "../../../../components/wp/access/NewCompany";
import { createWorkplaceClient } from "../../../../lib/wp/api/client";

const client = () =>
  createWorkplaceClient({ baseUrl: new URL("/api/workplace/v1", window.location.origin).href });

interface Reply {
  readonly response: Response;
}

/** Null when no answer came back, such as without a connection. */
async function answerOf<Answer extends Reply>(request: Promise<Answer>): Promise<Answer | null> {
  try {
    return await request;
  } catch (error: unknown) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

export type Done = "done" | "signed-out" | "refused" | "failed";

async function outcomeOf(request: Promise<Reply>): Promise<Done> {
  const answer = await answerOf(request);
  if (answer?.response.ok) return "done";
  if (answer?.response.status === 401) return "signed-out";
  return answer?.response.status === 403 ? "refused" : "failed";
}

export async function loadPerson(): Promise<Person | "signed-out" | "failed"> {
  const answer = await answerOf(client().GET("/me"));
  if (answer?.data) return answer.data;
  return answer?.response.status === 401 ? "signed-out" : "failed";
}

export function openCompany({ id }: Company): Promise<Done> {
  return outcomeOf(client().PUT("/me/workspace", { body: { id } }));
}

export function turnOnWorkplace({ id }: Company): Promise<Done> {
  return outcomeOf(client().PUT("/companies/{companyId}/workplace", { params: { path: { companyId: id } } }));
}

/** Safe to send twice: a company the person already owns under this name is opened instead. */
export function createCompany(company: WantedCompany): Promise<Done> {
  const params = { header: { "Idempotency-Key": crypto.randomUUID() } };
  return outcomeOf(client().POST("/workspaces", { params, body: company }));
}

export function signOut(): Promise<Done> {
  return outcomeOf(client().DELETE("/auth/session"));
}
