import { type BoxProps, extractStyleProps } from "@mantine/core";
import type { ReactNode } from "react";
import { CheckEmailCard, type CheckEmailCardProps } from "../components/CheckEmailCard/CheckEmailCard";

export const checkEmailDefaults = {
	resendCooldown: 30,
	sentTitle: "Check your email",
	resendLabel: "Resend the email",
	resendCountdownLabel: (_seconds: number, formattedSeconds: string) => `Resend in ${formattedSeconds}s`,
	resentMessage: "We sent the email again.",
	backLabel: "Use a different email",
};

interface CheckEmailStepCardProps extends BoxProps {
	resendCooldown: number;
	sentTitle: ReactNode;
	sentDescription: (email: string) => ReactNode;
	resendLabel?: string;
	resendCountdownLabel?: (seconds: number, formattedSeconds: string) => string;
	resentMessage?: ReactNode;
	backLabel?: string;
	errorMessage: ReactNode;
	classNames?: unknown;
	styles?: unknown;
	unstyled?: boolean;
	attributes?: unknown;
}

interface CheckEmailStepProps
	extends Pick<CheckEmailCardProps, "email" | "onResend" | "onBack" | "signInHref" | "signInLabel"> {
	selector: string;
	card: CheckEmailStepCardProps;
}

const focus = (node: HTMLElement | null) => node?.focus();

export function CheckEmailStep({ selector, card, ...others }: CheckEmailStepProps) {
	const { styleProps } = extractStyleProps(card);

	return (
		<CheckEmailCard
			__staticSelector={selector}
			ref={focus}
			tabIndex={-1}
			resendCooldown={card.resendCooldown}
			title={card.sentTitle}
			description={card.sentDescription}
			resendLabel={card.resendLabel}
			resendCountdownLabel={card.resendCountdownLabel}
			resentMessage={card.resentMessage}
			backLabel={card.backLabel}
			errorMessage={card.errorMessage}
			className={card.className}
			style={card.style}
			classNames={card.classNames as CheckEmailCardProps["classNames"]}
			styles={card.styles as CheckEmailCardProps["styles"]}
			unstyled={card.unstyled}
			attributes={card.attributes as CheckEmailCardProps["attributes"]}
			{...styleProps}
			{...others}
		/>
	);
}
