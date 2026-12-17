import { createElement, Fragment, type ReactNode } from "react";
import de from "./locales/de.json";
import el from "./locales/el.json";
import en from "./locales/en.json";
import es from "./locales/es.json";
import fr from "./locales/fr.json";
import it from "./locales/it.json";
import nl from "./locales/nl.json";
import no from "./locales/no.json";
import pl from "./locales/pl.json";
import sl from "./locales/sl.json";

export type Messages = typeof en;

// One JSON file per language in ./locales, all with the same keys as en.json
// (enforced by `satisfies`). Keep this list in step with `emailLocales` in
// vite.config.ts: the email theme is built once per locale listed there.
const translations = {
  de,
  el,
  en,
  es,
  fr,
  it,
  nl,
  no,
  pl,
  sl,
} satisfies Record<string, Messages>;

export const t = (locale: string): Messages => {
  const messages = translations[locale as keyof typeof translations];
  if (!messages) {
    throw new Error(
      `No email translations for locale "${locale}": add src/keycloak-theme/email/locales/${locale}.json`
    );
  }
  return messages;
};

const placeholder = /\{(\w+)\}/;

/** Replaces `{name}` placeholders with React nodes, e.g. a bold FreeMarker expression. */
export const fill = (
  text: string,
  values: Record<string, ReactNode>
): ReactNode =>
  // Spread as children (not an array) so React needs no keys.
  createElement(
    Fragment,
    null,
    ...text
      .split(placeholder)
      .map((part, i) => (i % 2 === 0 ? part : values[part]))
  );

/** Replaces `{name}` placeholders with strings, for plain-text spots such as the preview line. */
export const fillText = (text: string, values: Record<string, string>) =>
  text.replace(new RegExp(placeholder, "g"), (_, name: string) => values[name]);

/**
 * Keycloak runs message-bundle values (subjects, requiredAction labels)
 * through java.text.MessageFormat, which drops single quotes unless doubled.
 */
export const escapeMessageFormat = (text: string) => text.replace(/'/g, "''");

export const subject = (text: string) =>
  escapeMessageFormat(`[FOODMISSION] ${text}`);
