import {
	Alert,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Select,
	Stack,
	type StylesApiProps,
	Text,
	Textarea,
	useProps,
	useStyles,
} from "@mantine/core";
import { currencyFractionDigits, formatMoney, MoneyInput, useAsyncAction, useFormatSettings } from "mantine-blocks";
import { type ReactNode, useState } from "react";
import { SegmentedField } from "../../shared/SegmentedField";

export type RefundFormStylesNames = "root" | "refunded" | "mode" | "amount" | "reason" | "note" | "error" | "actions";

export interface RefundReason {
	value: string;
	label: string;
	/** Makes the note required, such as for "Other" */
	noteRequired?: boolean;
}

export interface RefundDetails {
	/** In the currency's smallest unit, such as cents */
	amount: number;
	reason: string;
	note: string;
}

export interface RefundFormProps extends BoxProps, StylesApiProps<RefundFormFactory>, ElementProps<"form", "onSubmit"> {
	/** What the customer paid, in the currency's smallest unit, such as cents */
	amount: number;
	/** What earlier refunds gave back, in the same unit. The rest is the most the form refunds. @default 0 */
	refunded?: number;
	/** ISO 4217 code of the payment @default the provider's currency */
	currency?: string;
	/** Why staff refund, one they pick */
	reasons: RefundReason[];
	/** Refunds the payment. It may be async: the form stays pending, shows the error if it throws, and clears once it's done. */
	onSubmit: (details: RefundDetails) => unknown;
	/** Adds a cancel button, which calls this */
	onCancel?: () => void;
	/** Over the fields once part of the payment is refunded, from both amounts, formatted @default (refunded, paid) => `${refunded} of ${paid} already refunded.` */
	refundedLabel?: (refunded: string, paid: string) => ReactNode;
	/** Names the choice between a full and a partial refund @default "Refund" */
	modeLabel?: string;
	/** The full refund, from what is left to refund, formatted @default (amount) => `Full, ${amount}` */
	fullLabel?: (amount: string) => string;
	/** @default "Partial" */
	partialLabel?: string;
	/** The field of a partial refund @default "Amount" */
	amountLabel?: string;
	/** Under the amount, from what is left to refund, formatted @default (amount) => `Up to ${amount}` */
	maxLabel?: (amount: string) => ReactNode;
	/** @default "Reason" */
	reasonLabel?: string;
	/** @default "Choose a reason" */
	reasonPlaceholder?: string;
	/** @default "Note" */
	noteLabel?: string;
	/** The submit button, from the amount it refunds, formatted, when there is one @default (amount) => amount ? `Refund ${amount}` : "Refund" */
	submitLabel?: (amount: string | undefined) => ReactNode;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type RefundFormFactory = Factory<{
	props: RefundFormProps;
	ref: HTMLFormElement;
	stylesNames: RefundFormStylesNames;
}>;

type Mode = "full" | "partial";

const defaultProps = {
	refunded: 0,
	refundedLabel: (refunded: string, paid: string) => `${refunded} of ${paid} already refunded.`,
	modeLabel: "Refund",
	fullLabel: (amount: string) => `Full, ${amount}`,
	partialLabel: "Partial",
	amountLabel: "Amount",
	maxLabel: (amount: string) => `Up to ${amount}`,
	reasonLabel: "Reason",
	reasonPlaceholder: "Choose a reason",
	noteLabel: "Note",
	submitLabel: (amount: string | undefined) => (amount ? `Refund ${amount}` : "Refund"),
	cancelLabel: "Cancel",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<RefundFormProps>;

export const RefundForm = factory<RefundFormFactory>((_props) => {
	"use memo";

	const props = useProps("RefundForm", defaultProps, _props);
	const {
		amount: paid,
		refunded,
		currency,
		reasons,
		onSubmit,
		onCancel,
		refundedLabel,
		modeLabel,
		fullLabel,
		partialLabel,
		amountLabel,
		maxLabel,
		reasonLabel,
		reasonPlaceholder,
		noteLabel,
		submitLabel,
		cancelLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<RefundFormFactory>({
		name: "RefundForm",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [mode, setMode] = useState<Mode>("full");
	const [partial, setPartial] = useState<number | null>(null);
	const [reason, setReason] = useState<string | null>(null);
	const [note, setNote] = useState("");

	const [settings] = useFormatSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const code = currency ?? settings.currency;
	const money = (value: number) => formatMoney(value, code, settings.locale);
	const refundable = Math.max(paid - refunded, 0);
	const amount = mode === "full" ? refundable : (partial ?? 0);
	const picked = reasons.find((candidate) => candidate.value === reason);
	const noteRequired = picked?.noteRequired ?? false;
	const details: RefundDetails = { amount, reason: reason ?? "", note: note.trim() };
	const amountValid = amount > 0 && amount <= refundable;
	const valid = amountValid && picked !== undefined && (!noteRequired || details.note !== "");

	const submit = () => {
		if (!valid) {
			return;
		}

		run(async () => {
			await onSubmit(details);
			setMode("full");
			setPartial(null);
			setReason(null);
			setNote("");
		});
	};

	return (
		<Box
			component="form"
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				submit();
			}}
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="md">
				{refunded > 0 && (
					<Text size="sm" c="dimmed" {...getStyles("refunded")}>
						{refundedLabel(money(refunded), money(paid))}
					</Text>
				)}

				<SegmentedField<Mode>
					label={modeLabel}
					data={[
						{ value: "full", label: fullLabel(money(refundable)) },
						{ value: "partial", label: partialLabel },
					]}
					value={mode}
					readOnly={pending}
					onChange={setMode}
					{...getStyles("mode")}
				/>

				{mode === "partial" && (
					<MoneyInput
						label={amountLabel}
						description={maxLabel(money(refundable))}
						value={partial}
						onChange={setPartial}
						currency={code}
						allowNegative={false}
						max={refundable / 10 ** currencyFractionDigits(code, settings.locale)}
						clampBehavior="strict"
						readOnly={pending}
						{...getStyles("amount")}
					/>
				)}

				<Select
					label={reasonLabel}
					placeholder={reasonPlaceholder}
					data={reasons}
					value={reason}
					onChange={setReason}
					allowDeselect={false}
					readOnly={pending}
					{...getStyles("reason")}
				/>

				<Textarea
					label={noteLabel}
					value={note}
					onChange={(event) => setNote(event.currentTarget.value)}
					required={noteRequired}
					autosize
					minRows={2}
					maxRows={6}
					readOnly={pending}
					{...getStyles("note")}
				/>

				{failure && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
						{failure}
					</Alert>
				)}

				<Group justify="flex-end" gap="sm" {...getStyles("actions")}>
					{onCancel && (
						<Button variant="default" disabled={pending} onClick={onCancel}>
							{cancelLabel}
						</Button>
					)}
					<Button type="submit" disabled={!valid} loading={pending}>
						{submitLabel(amountValid ? money(amount) : undefined)}
					</Button>
				</Group>
			</Stack>
		</Box>
	);
});

RefundForm.displayName = "mantine-saas-kit/RefundForm";
