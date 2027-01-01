/** One company of the signed-in person, as Workplace sees it. */
interface AccountCompany {
  readonly orgId: string;
  readonly name: string;
  /** Null when the person may not enter Workplace there. */
  readonly role: "owner" | "admin" | "team_lead" | "member" | null;
  /** Owning the company, which needs no access to Workplace. */
  readonly isOwner: boolean;
  readonly ownerName: string | null;
  readonly workplaceOn: boolean;
  /** Names of the other The Five products the company uses. */
  readonly otherProducts: readonly string[];
}

/** The Five account behind a session: one login for every The Five app. */
export interface FiveAccount {
  readonly name: string | null;
  readonly email: string;
  readonly companies: readonly AccountCompany[];
}

interface Office extends AccountCompany {
  readonly role: NonNullable<AccountCompany["role"]>;
}

export function officesOf(account: FiveAccount): readonly Office[] {
  return account.companies.filter((company): company is Office => company.role !== null);
}

/** The company to open without asking. With two or more the person chooses, so nothing is picked. */
export function onlyOfficeOf(account: FiveAccount): Office | undefined {
  const offices = officesOf(account);
  return offices.length === 1 ? offices[0] : undefined;
}
