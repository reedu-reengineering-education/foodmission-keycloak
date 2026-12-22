# FOODMISSION Keycloak Theme

A custom Keycloak theme for the FOODMISSION project built with Keycloakify, React 18, TypeScript, and shadcn/ui components.

## Overview

This project provides a modern, branded authentication interface for the FOODMISSION citizen science project, ensuring visual consistency with the main application ecosystem.

## Development Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Java 11+ (for Keycloak testing)

### Installation

```bash
# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# Start Keycloak testing environment (optional)
npm run dev:keycloak
```

### Available Scripts

- `npm run dev` - Start Vite development server with hot reload
- `npm run build` - Build the project for production
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

Note: Keycloak-specific build scripts will be added in later tasks.

## Releasing

Releases are tagged `<keycloak-version>-r<revision>`, e.g. `26.8.4-r1`:

- `<keycloak-version>` is the Keycloak base image in the [Dockerfile](Dockerfile).
- `r<revision>` starts at `r1` for every Keycloak version and counts up with each release of that version, e.g. for theme-only changes.

To release, create a GitHub release with a new tag in that format. Check the Dockerfile for the Keycloak version and the existing tags for the next revision. The tag triggers the image build, which pushes these tags to `ghcr.io`:

| Tag         | Points to                                      |
| ----------- | ---------------------------------------------- |
| `26.8.4-r1` | This release. Never changes; pin to it.        |
| `26.8.4`    | Latest release for Keycloak 26.8.4             |
| `26.8`      | Latest release for Keycloak 26.8.x             |
| `latest`    | Latest release                                 |
| `main`      | Latest commit on `main` (not a release)        |

The build fails if the tag does not match the Keycloak version in the Dockerfile.

## Project Structure

```
src/
├── keycloak-theme/          # Keycloak theme implementation
│   ├── KcApp.tsx           # Main theme application
│   ├── KcPage.tsx          # Page router
│   ├── KcPageStory.tsx     # Page implementations
│   ├── kcContext.ts        # Keycloak context configuration
│   └── i18n.ts             # Internationalization setup
└── main.tsx                # Application entry point
```

## Features

- 🎨 Modern UI with shadcn/ui components (to be implemented)
- 🌍 Multi-language support
- 📱 Responsive design
- ♿ Accessibility compliant
- 🔧 Hot reload development
- 📦 Keycloak JAR packaging

## Emails

Email templates live in `src/keycloak-theme/email/templates/` (built with
[keycloakify-emails](https://github.com/timofei-iatsenko/keycloakify-emails)).
Preview them with `npm run email`. Any Keycloak email without a template here
falls back to Keycloak's plain base template.

| Template                        | Sent when                                                                 |
| ------------------------------- | ------------------------------------------------------------------------- |
| `password-reset.tsx`            | User clicks "Forgot password?" on the login page                          |
| `executeActions.tsx`            | Admin API `execute-actions-email` / `reset-password-email` (e.g. service account resets a password) |
| `email-verification.tsx`        | Email verification (only if "Verify email" is enabled)                    |
| `email-update-confirmation.tsx` | User changes their email address                                          |
| `welcome.tsx`                   | User registers or is created (sent by the welcome email listener, see below) |

Realm setup: set **Realm settings → Themes → Email theme** to
`keycloakify-foodmission-ui` and configure SMTP under **Realm settings → Email**.

### Email translations

All email text, subjects included, lives in
`src/keycloak-theme/email/locales/<locale>.json`, one file per language
(de, el, en, es, fr, it, nl, no, pl, sl). To fix a wording, edit the JSON file.
Every file must have the same keys as `en.json`, or the type check fails.
`{realmName}`-style placeholders are filled in by the templates, so keep them
as they are, but move them wherever the language needs them.

To add a language, add `<locale>.json`, register it in
`src/keycloak-theme/email/translations.ts` and add it to `emailLocales` in
`vite.config.ts`. Users whose language has no file get the English email.

### Welcome email listener

Keycloak has no built-in welcome email. `welcome-email-listener/` is a small
event listener provider that sends `welcome.ftl` when a user is created: on the
`REGISTER` event (self-registration and first login through an identity
provider) and on the admin `CREATE` event for a user (Admin REST API, e.g. a
service account, or the admin console). The Docker
image builds it and installs it into `/opt/keycloak/providers/`.

1. Enable it per realm: **Realm settings → Events → Event listeners**, add
   `foodmission-welcome`.
2. Optional: show a "Get Started" button by setting the app URL:
   `KC_SPI_EVENTS_LISTENER__FOODMISSION_WELCOME__APP_URL=https://app.example.org`

`npm run dev:keycloak` builds it and loads it into the local Keycloak too
(needs Maven). Build it on its own with
`mvn -f welcome-email-listener/pom.xml package`. Keep
`keycloak.version` in its `pom.xml` in step with the Keycloak base image.

## Next Steps

1. Set up shadcn/ui integration
2. Create theme configuration system
3. Implement custom authentication components
4. Add FOODMISSION branding and styling

## License

MIT License - FOODMISSION Project
