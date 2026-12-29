import { observability, type HealthPart } from "../observability/infra/runtime";

interface Failure {
  readonly requestId: string;
  readonly operationId: string;
  readonly error: unknown;
}

export function reportFailure(failure: Failure): Promise<void> {
  return observability.apiError(failure);
}

export function telemetryHealthParts(): HealthPart[] {
  return observability.healthParts();
}
