/** A company as the API gives it. */
export interface Company {
  readonly id: string;
  readonly name: string;
  readonly role: "owner" | "admin" | "team_lead" | "member" | null;
  readonly isOwner: boolean;
  readonly ownerName: string | null;
  readonly workplaceOn: boolean;
  readonly otherProducts: readonly string[];
}

export interface Person {
  readonly name: string | null;
  readonly email: string;
  readonly companies: readonly Company[];
}
