export function validEmail(value: string): boolean {
  return /^\S+@\S+\.\S{2,}$/u.test(value.trim());
}

export function contactTopic(hash: string): string {
  switch (hash) {
    case "#finance":
      return "Tell me when The Five Finance is ready.";
    case "#sales":
      return "Tell me when The Five Sales is ready.";
    default:
      return "";
  }
}

export interface FormProblem<Field extends string> {
  readonly field: Field;
  readonly message: string;
}
export function contactProblem(
  name: string,
  email: string,
  message: string,
): FormProblem<"name" | "email" | "message"> | undefined {
  if (!name.trim()) return { field: "name", message: "Tell us your name." };
  if (!validEmail(email)) return { field: "email", message: "Check the email address." };
  if (!message.trim()) return { field: "message", message: "Write a short message." };
  return undefined;
}
export function officeProblem(company: string, email: string): FormProblem<"company" | "email"> | undefined {
  if (!company.trim()) return { field: "company", message: "Type your company name." };
  if (!validEmail(email)) return { field: "email", message: "Check the email address." };
  return undefined;
}
