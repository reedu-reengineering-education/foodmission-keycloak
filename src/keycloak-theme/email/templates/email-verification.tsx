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

export const templateName = "Email Verification";

const { exp } = createVariablesHelper("email-verification.ftl");

export const Template = ({ locale }: TemplateProps) => (
  <EmailLayout
    preview={`Verify your email address for ${exp("realmName")}`}
    locale={locale}
  >
    <div className="py-8">
      <EmailHeading>Verify Your Email Address</EmailHeading>

      <EmailText>
        Someone has created a{" "}
        <strong className="text-foreground">{exp("realmName")}</strong> account
        with this email address. If this was you, click the button below to
        verify your email address.
      </EmailText>

      <ActionButton href={exp("link")}>Verify Email</ActionButton>

      <LinkExpiry expiration={exp("linkExpirationFormatter(linkExpiration)")} />

      <EmailFooter link={exp("link")}>
        If you didn&apos;t create this account, just ignore this message.
      </EmailFooter>
    </div>
  </EmailLayout>
);

export const getTemplate: GetTemplate = async (props) => {
  return await render(<Template {...props} />, { plainText: props.plainText });
};

export const getSubject: GetSubject = async (_props) => {
  return "[FOODMISSION] Verify your email address";
};
