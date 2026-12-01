import {
	Button,
	type Factory,
	factory,
	Group,
	Stepper,
	type StepperProps,
	type StepperStepProps,
	Text,
	useProps,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import {
	Children,
	type FormEvent,
	isValidElement,
	type ReactElement,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
	useTransition,
} from "react";
import classes from "./StepFlow.module.css";

export interface StepFlowStepProps
	extends Omit<
		StepperStepProps,
		"step" | "state" | "loading" | "allowStepClick" | "allowStepSelect" | "orientation" | "label" | "children"
	> {
	/** Names the step in the header, and the step's content for screen readers */
	label?: ReactNode;
	/** Runs on Next or Enter. The step stays while it runs: returning `false` keeps it, such as when a field is invalid, and a throw keeps it with the message. */
	onNext?: () => unknown;
	/** The step's fields */
	children?: ReactNode;
}

function StepFlowStep(_props: StepFlowStepProps) {
	return null;
}

StepFlowStep.displayName = "mantine-blocks/StepFlowStep";

export interface StepFlowProps
	extends Omit<StepperProps, "active" | "onStepClick" | "children" | "allowNextStepsSelect"> {
	/** `StepFlow.Step` elements, each with a `label`, its fields and an `onNext` that returns `false` to keep it, then an optional `StepFlow.Completed` */
	children: ReactNode;
	/** Index of the current step, which reaches the number of steps once finished */
	active?: number;
	/** @default 0 */
	defaultActive?: number;
	onActiveChange?: (active: number) => void;
	/** Runs on Finish, after the last step's `onNext`. The flow stays pending while it runs, shows the error if it throws, then moves to `StepFlow.Completed`. */
	onFinish: () => unknown;
	/** @default "Back" */
	backLabel?: ReactNode;
	/** @default "Next" */
	nextLabel?: ReactNode;
	/** @default "Finish" */
	finishLabel?: ReactNode;
	/** Shown when a step or the finish throws something other than an `Error` @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type StepFlowFactory = Factory<{
	props: StepFlowProps;
	ref: HTMLFormElement;
	staticComponents: { Step: typeof StepFlowStep; Completed: typeof Stepper.Completed };
}>;

const defaultProps = {
	backLabel: "Back",
	nextLabel: "Next",
	finishLabel: "Finish",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<StepFlowProps>;

export const StepFlow = factory<StepFlowFactory>((_props) => {
	"use memo";

	const {
		children,
		active: activeProp,
		defaultActive,
		onActiveChange,
		onFinish,
		backLabel,
		nextLabel,
		finishLabel,
		errorMessage,
		...others
	} = useProps("StepFlow", defaultProps, _props);

	const elements = Children.toArray(children).filter(isValidElement);
	const steps = elements.filter((child): child is ReactElement<StepFlowStepProps> => child.type === StepFlowStep);
	const completed = elements.find(
		(child): child is ReactElement<{ children?: ReactNode }> => child.type === Stepper.Completed,
	);

	const [active, setActive] = useUncontrolled({
		value: activeProp,
		defaultValue: defaultActive,
		finalValue: 0,
		onChange: onActiveChange,
	});

	const id = useId();
	const [failure, setFailure] = useState<ReactNode>(null);
	const [pending, startTransition] = useTransition();
	const finished = active >= steps.length;
	const last = active === steps.length - 1;

	const contentRef = useRef<HTMLFieldSetElement>(null);
	const shownStep = useRef(active);

	useEffect(() => {
		if (shownStep.current === active) return;
		shownStep.current = active;
		contentRef.current?.focus();
	}, [active]);

	const submitter = useRef<HTMLElement | null>(null);

	useEffect(() => {
		const element = submitter.current;
		if (pending || !element) return;

		submitter.current = null;
		if (element.isConnected && document.activeElement === document.body) element.focus();
	}, [pending]);

	const go = (step: number) => {
		setFailure(null);
		setActive(step);
	};

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (pending || finished) return;

		const onNext = steps[active]?.props.onNext ?? (() => undefined);
		submitter.current = (event.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
		setFailure(null);

		startTransition(async () => {
			try {
				const result = await onNext();
				if (result === false) return;
				if (last) await onFinish();
			} catch (error) {
				const message = error instanceof Error ? error.message : errorMessage;

				startTransition(() => setFailure(message));
				return;
			}

			startTransition(() => setActive(active + 1));
		});
	};

	const content = (index: number, body: ReactNode, label?: ReactNode) => (
		<fieldset
			ref={index === active ? contentRef : undefined}
			tabIndex={-1}
			className={classes.content}
			aria-labelledby={label ? `${id}-label-${index}` : undefined}
		>
			{body}
		</fieldset>
	);

	return (
		<Stepper
			active={active}
			onStepClick={finished ? undefined : (step) => !pending && go(step)}
			allowNextStepsSelect={false}
			{...others}
			renderRoot={({ children: stepper, ...root }) => (
				<form {...root} noValidate onSubmit={submit}>
					{stepper}

					{!finished && (
						<Group justify="flex-end" gap="sm" mt="xl">
							{failure && (
								<Text size="sm" c="danger" role="alert" mr="auto">
									{failure}
								</Text>
							)}
							{active > 0 && (
								<Button variant="default" disabled={pending} onClick={() => go(active - 1)}>
									{backLabel}
								</Button>
							)}
							<Button type="submit" loading={pending}>
								{last ? finishLabel : nextLabel}
							</Button>
						</Group>
					)}
				</form>
			)}
		>
			{steps.map(({ key, props: { onNext, label, children: body, ...step } }, index) => (
				<Stepper.Step
					key={key}
					{...step}
					label={label && <span id={`${id}-label-${index}`}>{label}</span>}
					loading={pending && index === active}
					aria-current={index === active ? "step" : undefined}
				>
					{content(index, body, label)}
				</Stepper.Step>
			))}

			{completed && <Stepper.Completed>{content(steps.length, completed.props.children)}</Stepper.Completed>}
		</Stepper>
	);
});

StepFlow.displayName = "mantine-blocks/StepFlow";
StepFlow.Step = StepFlowStep;
StepFlow.Completed = Stepper.Completed;
