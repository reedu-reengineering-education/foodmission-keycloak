import { Hr, render, Text } from "jsx-email";
import * as Fm from "keycloakify-emails/jsx-email";
import { GetSubject, GetTemplate, GetTemplateProps } from "keycloakify-emails";
import { EmailLayout } from "../layout";
import { ActionButton, EmailHeading, EmailText } from "../components";

interface TemplateProps extends Omit<GetTemplateProps, "plainText"> {}

export const previewProps: TemplateProps = {
  locale: "en",
  themeName: "vanilla",
};

export const templateName = "Welcome";

// Not a built-in Keycloak email: sent on REGISTER by the "foodmission-welcome"
// event listener (see welcome-email-listener/). Variables available:
// user, realmName, locale, msg, properties, plus the optional `appUrl` set
// through the listener's SPI config.
const exp = (name: string) => Fm.exp(name);

export const Template = ({ locale }: TemplateProps) => (
  <EmailLayout preview="Welcome to FOODMISSION!" locale={locale}>
    <div className="py-8">
      {/* No FreeMarker inside headings: the plain-text version upper-cases them. */}
      <EmailHeading>Welcome to FOODMISSION!</EmailHeading>

      <EmailText>
        Hi
        <Fm.If condition="user.firstName?has_content">
          {" "}
          {exp("user.firstName")}
        </Fm.If>
        ,
      </EmailText>

      <EmailText>
        Thanks for signing up. Your{" "}
        <strong className="text-foreground">{exp("realmName")}</strong> account
        has been created, and you are now part of the FOODMISSION citizen
        science community.
      </EmailText>

      <EmailText>
        You can sign in at any time with{" "}
        <strong className="text-foreground">{exp("user.email")}</strong>.
      </EmailText>

      <Fm.If condition="appUrl?has_content">
        <ActionButton href={exp("appUrl")}>Get Started</ActionButton>
      </Fm.If>

      <Hr className="border-border my-6" />

      <Text className="text-muted-foreground text-sm leading-5">
        If you didn&apos;t sign up for FOODMISSION, you can ignore this
        message.
      </Text>
    </div>
  </EmailLayout>
);

export const getTemplate: GetTemplate = async (props) => {
  return await render(<Template {...props} />, { plainText: props.plainText });
};

export const getSubject: GetSubject = async (_props) => {
  return "[FOODMISSION] Welcome to FOODMISSION!";
};
