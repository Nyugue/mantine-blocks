import { Alert, Paper, type PaperProps, Stack, Text, Title } from "@mantine/core";
import type { CSSProperties, ReactNode } from "react";

interface AuthCardProps extends PaperProps {
	getStyles: (selector: "root" | "inner" | "header" | "title" | "description" | "error") => {
		className: string;
		style: CSSProperties;
	};
	title: ReactNode;
	description?: ReactNode;
	failure?: ReactNode;
	onSubmit?: (form: HTMLFormElement) => void;
	children: ReactNode;
}

export const pageCardProps = { withBorder: true, p: "xl", w: "100%", maw: "var(--blocks-card-width)" } as const;

interface AuthErrorProps {
	getStyles: (selector: "error") => { className: string; style: CSSProperties };
	failure?: ReactNode;
}

export function AuthError({ getStyles, failure }: AuthErrorProps) {
	return (
		failure && (
			<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
				{failure}
			</Alert>
		)
	);
}

export function AuthCard({ getStyles, title, description, failure, onSubmit, children, ...others }: AuthCardProps) {
	const content = (
		<Stack gap="md" {...getStyles("inner")}>
			<div {...getStyles("header")}>
				<Title order={1} size="display" {...getStyles("title")}>
					{title}
				</Title>
				{description && (
					<Text c="dimmed" mt="xs" {...getStyles("description")}>
						{description}
					</Text>
				)}
			</div>

			<AuthError getStyles={getStyles} failure={failure} />

			{children}
		</Stack>
	);

	if (!onSubmit) {
		return (
			<Paper {...pageCardProps} {...getStyles("root")} {...others}>
				{content}
			</Paper>
		);
	}

	return (
		<Paper
			component="form"
			{...pageCardProps}
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				onSubmit(event.currentTarget);
			}}
			{...getStyles("root")}
			{...others}
		>
			{content}
		</Paper>
	);
}
