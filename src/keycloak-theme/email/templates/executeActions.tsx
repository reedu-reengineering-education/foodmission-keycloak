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
  Strong,
} from "../components";
import { fill, fillText, subject, t } from "../translations";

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

export const Template = ({ locale }: TemplateProps) => {
  const m = t(locale).executeActions;
  const realmName = <Strong>{exp("realmName")}</Strong>;
  return (
    <EmailLayout
      preview={fillText(m.preview, { realmName: exp("realmName") })}
      locale={locale}
    >
      <div className="py-8">
        <Fm.If condition={onlyPasswordUpdate}>
          <Fm.Then>
            <EmailHeading>{m.passwordHeading}</EmailHeading>

            <EmailText>{fill(m.passwordIntro, { realmName })}</EmailText>

            <ActionButton href={exp("link")}>{m.passwordButton}</ActionButton>
          </Fm.Then>
          <Fm.Else>
            <EmailHeading>{m.heading}</EmailHeading>

            <EmailText>{fill(m.intro, { realmName })}</EmailText>

            <Fm.If condition="requiredActions??">
              <ul className="text-foreground text-base leading-6 mb-4 pl-6">
                <Fm.Tag
                  name="list"
                  attributes="requiredActions as reqActionItem"
                >
                  <li>
                    {/* Labels come from messages_<locale>.properties, see ../i18n.ts */}
                    <Raw
                      content={'${msg("requiredAction.${reqActionItem}")}'}
                    />
                  </li>
                </Fm.Tag>
              </ul>
            </Fm.If>

            <ActionButton href={exp("link")}>{m.button}</ActionButton>
          </Fm.Else>
        </Fm.If>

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
  return subject(t(locale).executeActions.subject);
};
