import { Hr, render, Text } from "jsx-email";
import * as Fm from "keycloakify-emails/jsx-email";
import { GetSubject, GetTemplate, GetTemplateProps } from "keycloakify-emails";
import { EmailLayout } from "../layout";
import { ActionButton, EmailHeading, EmailText, Strong } from "../components";
import { fill, subject, t } from "../translations";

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

export const Template = ({ locale }: TemplateProps) => {
  const m = t(locale).welcome;
  return (
    <EmailLayout preview={m.preview} locale={locale}>
      <div className="py-8">
        {/* No FreeMarker inside headings: the plain-text version upper-cases them. */}
        <EmailHeading>{m.heading}</EmailHeading>

        <EmailText>
          {fill(m.greeting, {
            // " Max" when the user has a first name, nothing otherwise.
            name: (
              <Fm.If condition="user.firstName?has_content">
                {" "}
                {exp("user.firstName")}
              </Fm.If>
            ),
          })}
        </EmailText>

        <EmailText>
          {fill(m.intro, { realmName: <Strong>{exp("realmName")}</Strong> })}
        </EmailText>

        <EmailText>
          {fill(m.signIn, { email: <Strong>{exp("user.email")}</Strong> })}
        </EmailText>

        <Fm.If condition="appUrl?has_content">
          <ActionButton href={exp("appUrl")}>{m.button}</ActionButton>
        </Fm.If>

        <Hr className="border-border my-6" />

        <Text className="text-muted-foreground text-sm leading-5">
          {m.footer}
        </Text>
      </div>
    </EmailLayout>
  );
};

export const getTemplate: GetTemplate = async (props) => {
  return await render(<Template {...props} />, { plainText: props.plainText });
};

export const getSubject: GetSubject = async ({ locale }) => {
  return subject(t(locale).welcome.subject);
};
