import { type Factory, factory, useProps } from "@mantine/core";
import { type DialogStateProps, useDialogState } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useTransition } from "react";
import { DialogFrame } from "../../shared/DialogFrame";
import { type RefundDetails, RefundForm, type RefundFormProps } from "../RefundForm/RefundForm";

type RefundProps = Pick<RefundFormProps, "amount" | "refunded" | "currency" | "reasons">;

export interface RefundModalProps extends DialogStateProps, RefundProps {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Refunds the payment. It may be async: the dialog stays open and pending, shows the error if it throws, and closes once it's done. */
	onSubmit: (details: RefundDetails) => unknown;
	/** Disables the trigger and shows why, such as once the payment is fully refunded */
	disabledReason?: ReactNode;
	/** Props of the `RefundForm` inside, such as its labels */
	refundFormProps?: Omit<Partial<RefundFormProps>, keyof RefundProps | "onSubmit" | "onCancel">;
	/** @default "Refund payment" */
	title?: ReactNode;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
}

export type RefundModalFactory = Factory<{
	props: RefundModalProps;
}>;

const defaultProps = {
	title: "Refund payment",
	closeLabel: "Close",
} satisfies Partial<RefundModalProps>;

const noStyles = () => ({ className: "", style: {} });

export const RefundModal = factory<RefundModalFactory>((_props) => {
	"use memo";

	const {
		children,
		amount,
		refunded,
		currency,
		reasons,
		onSubmit,
		disabledReason,
		refundFormProps,
		title,
		closeLabel,
		opened: openedProp,
		onOpen,
		onClose,
	} = useProps("RefundModal", defaultProps, _props);

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [pending, startTransition] = useTransition();

	const submit = (details: RefundDetails) =>
		new Promise<void>((resolve, reject) => {
			startTransition(async () => {
				try {
					await onSubmit(details);
					setOpened(false);
					resolve();
				} catch (error) {
					reject(error);
				}
			});
		});

	return (
		<DialogFrame
			trigger={children}
			disabledReason={disabledReason}
			opened={opened}
			onChange={setOpened}
			pending={pending}
			title={title}
			closeLabel={closeLabel}
			getStyles={noStyles}
		>
			<RefundForm
				{...refundFormProps}
				amount={amount}
				refunded={refunded}
				currency={currency}
				reasons={reasons}
				onSubmit={submit}
				onCancel={() => setOpened(false)}
			/>
		</DialogFrame>
	);
});

RefundModal.displayName = "mantine-saas-kit/RefundModal";
