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

export const templateName = "Password Reset";

const { exp } = createVariablesHelper("password-reset.ftl");

export const Template = ({ locale }: TemplateProps) => (
  <EmailLayout
    preview={`Reset your password for ${exp("realmName")}`}
    locale={locale}
  >
    <div className="py-8">
      <EmailHeading>Reset Your Password</EmailHeading>

      <EmailText>
        Someone just requested to change your{" "}
        <strong className="text-foreground">{exp("realmName")}</strong>{" "}
        account&apos;s credentials. If this was you, click on the button below
        to reset them.
      </EmailText>

      <ActionButton href={exp("link")}>Reset Password</ActionButton>

      <LinkExpiry expiration={exp("linkExpirationFormatter(linkExpiration)")} />

      <EmailFooter link={exp("link")}>
        If you don&apos;t want to reset your credentials, just ignore this
        message and nothing will be changed.
      </EmailFooter>
    </div>
  </EmailLayout>
);

export const getTemplate: GetTemplate = async (props) => {
  return await render(<Template {...props} />, { plainText: props.plainText });
};

export const getSubject: GetSubject = async (_props) => {
  return "[FOODMISSION] Password Reset";
};
