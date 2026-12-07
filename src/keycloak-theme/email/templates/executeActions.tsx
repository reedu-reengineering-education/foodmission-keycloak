import { Raw, render } from "jsx-email";
import * as Fm from "keycloakify-emails/jsx-email";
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

export const templateName = "Execute Actions";

const { exp } = createVariablesHelper("executeActions.ftl");

// Sent by the admin API (`execute-actions-email`, `reset-password-email`),
// e.g. when a service account triggers a password reset for a user.
// `requiredActions` is a list of action ids such as UPDATE_PASSWORD.
const onlyPasswordUpdate =
  'requiredActions?? && requiredActions?size == 1 && requiredActions?seq_contains("UPDATE_PASSWORD")';

export const Template = ({ locale }: TemplateProps) => (
  <EmailLayout
    preview={`Action required for your ${exp("realmName")} account`}
    locale={locale}
  >
    <div className="py-8">
      <Fm.If condition={onlyPasswordUpdate}>
        <Fm.Then>
          <EmailHeading>Set a New Password</EmailHeading>

          <EmailText>
            Your administrator has requested that you set a new password for
            your <strong className="text-foreground">{exp("realmName")}</strong>{" "}
            account. Click the button below to choose a new password.
          </EmailText>

          <ActionButton href={exp("link")}>Set New Password</ActionButton>
        </Fm.Then>
        <Fm.Else>
          <EmailHeading>Update Your Account</EmailHeading>

          <EmailText>
            Your administrator has requested that you update your{" "}
            <strong className="text-foreground">{exp("realmName")}</strong>{" "}
            account by performing the following action(s):
          </EmailText>

          <Fm.If condition="requiredActions??">
            <ul className="text-foreground text-base leading-6 mb-4 pl-6">
              <Fm.Tag name="list" attributes="requiredActions as reqActionItem">
                <li>
                  <Raw content={'${msg("requiredAction.${reqActionItem}")}'} />
                </li>
              </Fm.Tag>
            </ul>
          </Fm.If>

          <ActionButton href={exp("link")}>Update Account</ActionButton>
        </Fm.Else>
      </Fm.If>

      <LinkExpiry expiration={exp("linkExpirationFormatter(linkExpiration)")} />

      <EmailFooter link={exp("link")}>
        If you are unaware that your administrator has requested this, just
        ignore this message and nothing will be changed.
      </EmailFooter>
    </div>
  </EmailLayout>
);

export const getTemplate: GetTemplate = async (props) => {
  return await render(<Template {...props} />, { plainText: props.plainText });
};

export const getSubject: GetSubject = async (_props) => {
  return "[FOODMISSION] Action required for your account";
};
