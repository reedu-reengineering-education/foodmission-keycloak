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
} from "../components";

interface TemplateProps extends Omit<GetTemplateProps, "plainText"> {}

export const previewProps: TemplateProps = {
  locale: "en",
  themeName: "vanilla",
};

export const templateName = "Email Update Confirmation";

const { exp } = createVariablesHelper("email-update-confirmation.ftl");

export const Template = ({ locale }: TemplateProps) => (
  <EmailLayout
    preview={`Confirm your new email address for ${exp("realmName")}`}
    locale={locale}
  >
    <div className="py-8">
      <EmailHeading>Confirm Your New Email Address</EmailHeading>

      <EmailText>
        To update your{" "}
        <strong className="text-foreground">{exp("realmName")}</strong> account
        with the email address{" "}
        <strong className="text-foreground">{exp("newEmail")}</strong>, click
        the button below.
      </EmailText>

      <ActionButton href={exp("link")}>Confirm Email</ActionButton>

      <LinkExpiry expiration={exp("linkExpirationFormatter(linkExpiration)")} />

      <EmailFooter link={exp("link")}>
        If you don&apos;t want to proceed with this change, just ignore this
        message and nothing will be changed.
      </EmailFooter>
    </div>
  </EmailLayout>
);

export const getTemplate: GetTemplate = async (props) => {
  return await render(<Template {...props} />, { plainText: props.plainText });
};

export const getSubject: GetSubject = async (_props) => {
  return "[FOODMISSION] Confirm your new email address";
};
