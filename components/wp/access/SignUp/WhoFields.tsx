import { Building2, User } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { LONGEST_OFFICE_NAME } from "../../../../lib/wp/shared/office-name";
import { ChoiceCards, Field, Input } from "../../ui";
import type { FieldsProps } from "./SignUp";

const LONGEST_NAME = 40;

interface NameFieldProps {
  readonly label: string;
  readonly value: string;
  readonly error: string | undefined;
  readonly autoComplete: "given-name" | "family-name" | "organization";
  readonly maxLength: number;
  readonly onType: (typed: string) => void;
}

function NameField({ label, error, onType, ...input }: NameFieldProps): ReactElement {
  return (
    <Field label={label} error={error}>
      {(control) => (
        <Input
          {...control}
          {...input}
          placeholder={label}
          onChange={({ target }) => {
            onType(target.value);
          }}
        />
      )}
    </Field>
  );
}

function AccountType({ form, onType }: Omit<FieldsProps, "wordsOf">): ReactElement {
  const t = useTranslations("signUp");
  const newCompany = useTranslations("newCompany");
  return (
    <div>
      <p aria-hidden="true" className="mb-2 font-semibold text-head">
        {t("accountType")}
      </p>
      <ChoiceCards
        label={t("accountType")}
        value={form.accountType}
        onValueChange={(kind) => {
          onType({ accountType: kind === "freelancer" ? "freelancer" : "company" });
        }}
        choices={[
          { value: "company", title: newCompany("company"), detail: t("forTeam"), icon: <Building2 /> },
          {
            value: "freelancer",
            title: newCompany("freelancer"),
            detail: t("forClients"),
            icon: <User />,
            tint: "butter",
          },
        ]}
      />
    </div>
  );
}

/** Company or freelancer, the person's name, and the company's. */
export function WhoFields({ form, wordsOf, onType }: FieldsProps): ReactElement {
  const t = useTranslations("signUp");
  const newCompany = useTranslations("newCompany");
  return (
    <>
      <AccountType form={form} onType={onType} />
      <div className="grid grid-cols-2 items-start gap-2.5">
        <NameField
          label={t("firstName")}
          value={form.firstName}
          error={wordsOf("firstName")}
          autoComplete="given-name"
          maxLength={LONGEST_NAME}
          onType={(firstName) => {
            onType({ firstName });
          }}
        />
        <NameField
          label={t("lastName")}
          value={form.lastName}
          error={wordsOf("lastName")}
          autoComplete="family-name"
          maxLength={LONGEST_NAME}
          onType={(lastName) => {
            onType({ lastName });
          }}
        />
      </div>
      {form.accountType === "company" && (
        <NameField
          label={newCompany("name")}
          value={form.company}
          error={wordsOf("company")}
          autoComplete="organization"
          maxLength={LONGEST_OFFICE_NAME}
          onType={(company) => {
            onType({ company });
          }}
        />
      )}
    </>
  );
}
