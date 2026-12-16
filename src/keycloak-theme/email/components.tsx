import { Button, Heading, Hr, Section, Text } from "jsx-email";
import type { PropsWithChildren } from "react";
import { fill, t } from "./translations";

export const EmailHeading = ({ children }: PropsWithChildren) => (
  <Heading className="text-2xl font-bold text-foreground mb-6">
    {children}
  </Heading>
);

export const EmailText = ({ children }: PropsWithChildren) => (
  <Text className="text-muted-foreground text-base leading-6 mb-4">
    {children}
  </Text>
);

export const Strong = ({ children }: PropsWithChildren) => (
  <strong className="text-foreground">{children}</strong>
);

export const ActionButton = ({
  href,
  children,
}: PropsWithChildren<{ href: string }>) => (
  <Section className="mb-[32px] mt-[32px] text-center">
    <Button
      href={href}
      className="bg-primary text-primary-foreground px-6 py-3 font-medium text-base mx-auto"
      height={24}
      width={240}
      borderRadius={4}
      align="center"
    >
      {children}
    </Button>
  </Section>
);

export const LinkExpiry = ({
  locale,
  expiration,
}: {
  locale: string;
  expiration: string;
}) => (
  <Text className="text-muted-foreground text-sm leading-5 mb-4">
    {fill(t(locale).common.linkExpiry, {
      expiration: (
        <span className="text-foreground font-medium">{expiration}</span>
      ),
    })}
  </Text>
);

export const EmailFooter = ({
  locale,
  link,
  children,
}: PropsWithChildren<{ locale: string; link: string }>) => (
  <>
    <Hr className="border-border my-6" />

    <Text className="text-muted-foreground text-sm leading-5">{children}</Text>

    <Text className="text-muted-foreground text-xs leading-4 mt-6">
      {t(locale).common.linkFallback}
      <br />
      <span className="text-primary break-all">{link}</span>
    </Text>
  </>
);
