import { Plus, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactElement } from "react";
import { Button, Notice } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { NewCompany, type WantedCompany } from "../NewCompany";
import type { Company, Person } from "./company";
import { CompanyRow } from "./CompanyRow";

export type ChooseCompanyState =
  | { readonly kind: "loading" | "failed" }
  | {
      readonly kind: "choose";
      readonly person: Person;
      readonly turningOn?: string | undefined;
      readonly turnOnFailed?: boolean | undefined;
      readonly creating?: "busy" | "failed" | undefined;
    }
  | { readonly kind: "opening" | "closed"; readonly company: Company };

export interface ChooseCompanyProps {
  readonly state: ChooseCompanyState;
  readonly onOpen: (company: Company) => void;
  readonly onTurnOn: (company: Company) => void;
  readonly onCreate: (company: WantedCompany) => void;
  readonly onRetry: () => void;
  readonly onSignOut: () => void;
}

function Waiting({ label }: { readonly label: string }): ReactElement {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">{label}</span>
      {["w-full", "w-[86%]", "w-[94%]", "w-[70%]"].map((width) => (
        <span key={width} aria-hidden="true" className={`wp-shimmer block h-12 rounded-inner ${width}`} />
      ))}
    </div>
  );
}

function Opening({ line }: { readonly line: string }): ReactElement {
  return (
    <div role="status" className="grid justify-items-center gap-3 px-2 py-5 text-center">
      <span
        aria-hidden="true"
        className="wp-spin size-9 rounded-full border-4 border-surface3 border-t-head"
      />
      <p className="font-head text-title-m text-head">{line}</p>
    </div>
  );
}

function Closed({
  company,
  onRetry,
  onSignOut,
}: { readonly company: Company } & Pick<ChooseCompanyProps, "onRetry" | "onSignOut">): ReactElement {
  const t = useTranslations("chooseCompany");
  const access = useTranslations("access");
  const { name, ownerName: owner, workplaceOn } = company;
  const ask = workplaceOn ? "askForWorkplace" : "askToTurnOn";
  return (
    <AccountFrame
      title={workplaceOn ? t("noAccess", { company: name }) : t("off")}
      line={owner === null ? undefined : t(ask, { owner })}
    >
      <div className="grid gap-2">
        <Button variant="main" onClick={onRetry}>
          {t("another")}
        </Button>
        <Button onClick={onSignOut}>{access("signOut")}</Button>
      </div>
    </AccountFrame>
  );
}

type ListProps = ChooseCompanyProps & { readonly state: Extract<ChooseCompanyState, { kind: "choose" }> };

function CreateNew({
  state: { person, creating },
  onOpen,
  onCreate,
}: Pick<ListProps, "state" | "onOpen" | "onCreate">): ReactElement | null {
  const t = useTranslations("newCompany");
  const [asking, setAsking] = useState(false);
  const [first, ...others] = person.companies;
  if (first === undefined) return null;
  return (
    <>
      <Button
        className="flex-auto"
        onClick={() => {
          setAsking(true);
        }}
      >
        <Plus aria-hidden="true" className="size-4" />
        {t("create")}
      </Button>
      <NewCompany
        open={asking}
        companies={[first.name, ...others.map(({ name }) => name)]}
        creating={creating}
        onCreate={onCreate}
        onGoTo={() => {
          onOpen(first);
        }}
        onClose={() => {
          setAsking(false);
        }}
      />
    </>
  );
}

function List({ state, onOpen, onTurnOn, onCreate, onSignOut }: ListProps): ReactElement {
  const t = useTranslations("chooseCompany");
  const access = useTranslations("access");
  const { person, turningOn, turnOnFailed = false } = state;
  return (
    <AccountFrame
      hero={{ title: t("heroTitle"), line: t("heroLine") }}
      title={t("title")}
      line={person.name === null ? person.email : `${person.name} · ${person.email}`}
    >
      {turnOnFailed && (
        <Notice tone="bad" icon={<TriangleAlert />}>
          {t("turnOnFailed")}
        </Notice>
      )}
      <ul className="divide-y divide-line">
        {person.companies.map((company, place) => (
          <li key={company.id}>
            <CompanyRow
              company={company}
              place={place}
              disabled={turningOn !== undefined && turningOn !== company.id}
              turningOn={turningOn === company.id}
              onOpen={() => {
                onOpen(company);
              }}
              onTurnOn={() => {
                onTurnOn(company);
              }}
            />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <CreateNew state={state} onOpen={onOpen} onCreate={onCreate} />
        <Button className="flex-auto" onClick={onSignOut}>
          {access("signOut")}
        </Button>
      </div>
    </AccountFrame>
  );
}

/** 4.1 Choose company, in every state it has before the office. */
export function ChooseCompany({ state, ...actions }: ChooseCompanyProps): ReactElement {
  const t = useTranslations("chooseCompany");
  const access = useTranslations("access");
  switch (state.kind) {
    case "loading":
      return (
        <AccountFrame title={t("title")}>
          <Waiting label={t("loading")} />
        </AccountFrame>
      );
    case "failed":
      return (
        <AccountFrame title={t("loadFailed")}>
          <Button variant="main" onClick={actions.onRetry}>
            {access("tryAgain")}
          </Button>
        </AccountFrame>
      );
    case "opening":
      return (
        <AccountFrame title={t("opening", { company: state.company.name })}>
          <Opening line={t("openingLine")} />
        </AccountFrame>
      );
    case "closed":
      return <Closed company={state.company} onRetry={actions.onRetry} onSignOut={actions.onSignOut} />;
    case "choose":
      return <List state={state} {...actions} />;
  }
}
