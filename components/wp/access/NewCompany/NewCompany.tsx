import { TriangleAlert, User, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type ReactElement } from "react";
import { LONGEST_OFFICE_NAME } from "../../../../lib/wp/shared/office-name";
import { Button, ChoiceCards, Dialog, Field, Input, Notice } from "../../ui";

export interface WantedCompany {
  readonly name: string;
  readonly accountType: "company" | "freelancer";
}

export interface NewCompanyProps {
  readonly open: boolean;
  /** The companies the person is in already. */
  readonly companies: readonly string[];
  readonly creating?: "busy" | "failed" | undefined;
  readonly onCreate: (company: WantedCompany) => void;
  /** Goes to their company. Left out when there is a choice. */
  readonly onGoTo?: (() => void) | undefined;
  readonly onClose: () => void;
}

interface QuestionsProps {
  readonly formId: string;
  readonly onCreate: (company: WantedCompany) => void;
}

function Questions({ formId, onCreate }: QuestionsProps): ReactElement {
  const t = useTranslations("newCompany");
  const [name, setName] = useState("");
  const [isFreelancer, setFreelancer] = useState(false);
  const [nameMissing, setNameMissing] = useState(false);
  return (
    <form
      id={formId}
      noValidate
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setNameMissing(name.trim() === "");
        if (name.trim() !== "") onCreate({ name, accountType: isFreelancer ? "freelancer" : "company" });
      }}
    >
      <Field label={t("name")} error={nameMissing ? t("nameMissing") : undefined}>
        {(control) => (
          <Input
            {...control}
            value={name}
            maxLength={LONGEST_OFFICE_NAME}
            autoComplete="organization"
            onChange={(event) => {
              setName(event.target.value);
              setNameMissing(false);
            }}
          />
        )}
      </Field>
      <ChoiceCards
        label={t("kind")}
        value={isFreelancer ? "freelancer" : "company"}
        onValueChange={(kind) => {
          setFreelancer(kind === "freelancer");
        }}
        choices={[
          { value: "company", title: t("company"), detail: t("forTeam"), icon: <Users /> },
          {
            value: "freelancer",
            title: t("freelancer"),
            detail: t("forClients"),
            icon: <User />,
            tint: "butter",
          },
        ]}
      />
    </form>
  );
}

/** 4.2 Create a new company with the same account. */
export function NewCompany({
  open,
  companies: [first, ...others],
  creating,
  onCreate,
  onGoTo,
  onClose,
}: NewCompanyProps): ReactElement {
  const t = useTranslations("newCompany");
  const access = useTranslations("access");
  const choose = useTranslations("chooseCompany");
  const formId = useId();
  const isBusy = creating === "busy";
  const lineFor = (): string | undefined => {
    if (first === undefined) return undefined;
    return others.length === 0
      ? t("alreadyInOne", { company: first })
      : t("alreadyInMany", { company: first, others: others.length });
  };
  return (
    <Dialog
      open={open}
      // The company is on its way already: closing would only hide that.
      onOpenChange={(next) => {
        if (!next && !isBusy) onClose();
      }}
      title={t("title")}
      line={lineFor()}
      closeLabel={access("close")}
      footer={
        isBusy ? (
          <Button variant="main" loading>
            {t("creating")}
          </Button>
        ) : (
          <>
            {first !== undefined && (
              <Button className="px-4!" onClick={onGoTo ?? onClose}>
                {onGoTo ? t("goTo", { company: first }) : choose("title")}
              </Button>
            )}
            <Button variant="main" type="submit" form={formId} className="px-4!">
              {t("create")}
            </Button>
          </>
        )
      }
    >
      <div className="grid gap-4">
        {creating === "failed" && (
          <Notice tone="bad" icon={<TriangleAlert />}>
            {t("failed")}
          </Notice>
        )}
        <Questions formId={formId} onCreate={onCreate} />
      </div>
    </Dialog>
  );
}
