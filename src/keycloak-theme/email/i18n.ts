import { GetMessages } from "keycloakify-emails";
import { escapeMessageFormat, t } from "./translations";

/**
 * Writes messages_<locale>.properties for the email theme. Template subjects
 * are added by keycloakify-emails itself; this adds the requiredAction labels
 * listed in executeActions. Keys left out here fall back to Keycloak's base
 * email theme, which already translates them for each locale.
 */
export const getMessages: GetMessages = ({ locale }) => {
  const messages: Record<string, string> = {};

  for (const [action, label] of Object.entries(t(locale).requiredActions)) {
    messages[`requiredAction.${action}`] = escapeMessageFormat(label);
  }

  if (locale === "en") {
    // # units for link expiration timeout formatting
    // # https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/text/ChoiceFormat.html
    Object.assign(messages, {
      "linkExpirationFormatter.timePeriodUnit.seconds":
        "{0,choice,0#seconds|1#second|1<seconds}",
      "linkExpirationFormatter.timePeriodUnit.minutes":
        "{0,choice,0#minutes|1#minute|1<minutes}",
      "linkExpirationFormatter.timePeriodUnit.hours":
        "{0,choice,0#hours|1#hour|1<hours}",
      "linkExpirationFormatter.timePeriodUnit.days":
        "{0,choice,0#days|1#day|1<days}",
    });
  }

  return messages;
};
