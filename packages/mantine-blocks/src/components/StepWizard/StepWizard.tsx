import {
	Button,
	type Factory,
	factory,
	Group,
	Stepper,
	type StepperFactory,
	type StepperProps,
	type StepperStepProps,
	Text,
	useProps,
	useResolvedStylesApi,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import clsx from "clsx";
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
import classes from "./StepWizard.module.css";

export interface StepWizardStepProps
	extends Omit<
		StepperStepProps,
		"step" | "state" | "loading" | "allowStepClick" | "allowStepSelect" | "orientation" | "label" | "children"
	> {
	/** Names the step in the header, and the step's content for screen readers */
	label?: ReactNode;
	/** Runs on Next or Enter. The step stays while it runs: returning `false` keeps it, such as when a field is invalid, which then takes the focus, and a throw keeps it with the message. */
	onNext?: () => unknown;
	/** The step's fields */
	children?: ReactNode;
}

function StepWizardStep(_props: StepWizardStepProps) {
	return null;
}

StepWizardStep.displayName = "mantine-blocks/StepWizardStep";

export interface StepWizardProps
	extends Omit<StepperProps, "active" | "onStepClick" | "children" | "allowNextStepsSelect"> {
	/** `StepWizard.Step` elements, each with a `label`, its fields and an `onNext` that returns `false` to keep it, then an optional `StepWizard.Completed` */
	children: ReactNode;
	/** Index of the current step, which reaches the number of steps once finished */
	active?: number;
	/** @default 0 */
	defaultActive?: number;
	onActiveChange?: (active: number) => void;
	/** Runs on Finish, after the last step's `onNext`. The flow stays pending while it runs, shows the error if it throws, then moves to `StepWizard.Completed`. */
	onFinish: () => unknown;
	/** @default "Back" */
	backLabel?: string;
	/** @default "Next" */
	nextLabel?: string;
	/** @default "Finish" */
	finishLabel?: string;
	/** Shown when a step or the finish throws something other than an `Error` @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	/** Wraps the steps onto more rows, where by default they scroll in one @default false */
	wrap?: boolean;
}

export type StepWizardFactory = Factory<{
	props: StepWizardProps;
	ref: HTMLFormElement;
	staticComponents: { Step: typeof StepWizardStep; Completed: typeof Stepper.Completed };
}>;

const defaultProps = {
	backLabel: "Back",
	nextLabel: "Next",
	finishLabel: "Finish",
	errorMessage: "That didn't work. Try again.",
	wrap: false,
} satisfies Partial<StepWizardProps>;

export const StepWizard = factory<StepWizardFactory>((_props) => {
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
	} = useProps("StepWizard", defaultProps, _props);

	const { resolvedClassNames } = useResolvedStylesApi<StepperFactory>({
		classNames: others.classNames,
		styles: others.styles,
		props: others,
	});

	const elements = Children.toArray(children).filter(isValidElement);
	const steps = elements.filter((child): child is ReactElement<StepWizardStepProps> => child.type === StepWizardStep);
	const completed = elements.find(
		(child): child is ReactElement<{ children?: ReactNode }> => child.type === Stepper.Completed,
	);

	const [active, setActive] = useUncontrolled({
		value: activeProp,
		defaultValue: defaultActive,
		finalValue: 0,
		onChange: onActiveChange,
	});
	const [failure, setFailure] = useState<ReactNode>(null);
	const [pending, startTransition] = useTransition();

	const id = useId();
	const contentRef = useRef<HTMLFieldSetElement>(null);
	const submitter = useRef<HTMLElement | null>(null);
	const shownStep = useRef(active);
	const finished = active >= steps.length;
	const last = active === steps.length - 1;

	// Many steps scroll in their row: the current one comes into view
	useEffect(() => {
		const step = document.getElementById(`${id}-label-${active}`)?.closest<HTMLElement>("[role=listitem] > *");
		const row = step?.closest<HTMLElement>("[role=list]");

		if (!step || !row || row.scrollWidth <= row.clientWidth) {
			return;
		}

		const stepBox = step.getBoundingClientRect();
		const rowBox = row.getBoundingClientRect();

		row.scrollBy({ left: stepBox.left - rowBox.left - (rowBox.width - stepBox.width) / 2 });
	}, [id, active]);
	useEffect(() => {
		if (shownStep.current === active) {
			return;
		}

		shownStep.current = active;
		contentRef.current?.focus();
	}, [active]);
	useEffect(() => {
		const element = submitter.current;

		if (pending || !element) {
			return;
		}

		submitter.current = null;
		const invalid = contentRef.current?.querySelector<HTMLElement>("[aria-invalid=true]");

		if (invalid) {
			invalid.focus();
		} else if (element.isConnected && document.activeElement === document.body) {
			element.focus();
		}
	}, [pending]);

	const go = (step: number) => {
		setFailure(null);
		setActive(step);
	};

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (pending || finished) {
			return;
		}

		const onNext = steps[active]?.props.onNext ?? (() => undefined);

		submitter.current = (event.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
		setFailure(null);

		startTransition(async () => {
			try {
				const result = await onNext();

				if (result === false) {
					return;
				}

				if (last) {
					await onFinish();
				}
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
			className={clsx(classes.root, others.className)}
			classNames={{
				...resolvedClassNames,
				steps: clsx(classes.steps, resolvedClassNames?.steps),
				step: clsx(classes.step, resolvedClassNames?.step),
				separator: clsx(classes.separator, resolvedClassNames?.separator),
			}}
			renderRoot={({ children: stepper, ...root }) => (
				<form {...root} noValidate onSubmit={submit}>
					{stepper}

					{!finished && (
						<Group justify="flex-end" gap="sm" mt="xl">
							{failure && (
								<Text c="danger" role="alert" mr="auto">
									{failure}
								</Text>
							)}
							{active > 0 && (
								<Button disabled={pending} onClick={() => go(active - 1)}>
									{backLabel}
								</Button>
							)}
							<Button variant="filled" type="submit" loading={pending}>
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

StepWizard.displayName = "mantine-blocks/StepWizard";
StepWizard.Step = StepWizardStep;
StepWizard.Completed = Stepper.Completed;
