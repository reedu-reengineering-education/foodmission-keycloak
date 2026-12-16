import { render } from "jsx-email";
import { GetSubject, GetTemplate, GetTemplateProps } from "keycloakify-emails";
import { createVariablesHelper } from "keycloakify-emails/variables";
import { EmailLayout } from "../layout";
import {
  ActionButton,
  EmailFooter,
  EmailHeading,
  EmailText,
  LinkExpiry,
  Strong,
} from "../components";
import { fill, fillText, subject, t } from "../translations";

interface TemplateProps extends Omit<GetTemplateProps, "plainText"> {}

export const previewProps: TemplateProps = {
  locale: "en",
  themeName: "vanilla",
};

export const templateName = "Email Update Confirmation";

const { exp } = createVariablesHelper("email-update-confirmation.ftl");

export const Template = ({ locale }: TemplateProps) => {
  const m = t(locale).emailUpdateConfirmation;
  return (
    <EmailLayout
      preview={fillText(m.preview, { realmName: exp("realmName") })}
      locale={locale}
    >
      <div className="py-8">
        <EmailHeading>{m.heading}</EmailHeading>

        <EmailText>
          {fill(m.intro, {
            realmName: <Strong>{exp("realmName")}</Strong>,
            newEmail: <Strong>{exp("newEmail")}</Strong>,
          })}
        </EmailText>

        <ActionButton href={exp("link")}>{m.button}</ActionButton>

        <LinkExpiry
          locale={locale}
          expiration={exp("linkExpirationFormatter(linkExpiration)")}
        />

        <EmailFooter locale={locale} link={exp("link")}>
          {m.footer}
        </EmailFooter>
      </div>
    </EmailLayout>
  );
};

export const getTemplate: GetTemplate = async (props) => {
  return await render(<Template {...props} />, { plainText: props.plainText });
};

export const getSubject: GetSubject = async ({ locale }) => {
  return subject(t(locale).emailUpdateConfirmation.subject);
};
