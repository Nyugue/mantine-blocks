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

export function AuthCard({ getStyles, title, description, failure, onSubmit, children, ...others }: AuthCardProps) {
	const content = (
		<Stack gap="md" {...getStyles("inner")}>
			<div {...getStyles("header")}>
				<Title order={1} size="h3" {...getStyles("title")}>
					{title}
				</Title>
				{description && (
					<Text size="sm" c="dimmed" mt={4} {...getStyles("description")}>
						{description}
					</Text>
				)}
			</div>

			{failure && (
				<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
					{failure}
				</Alert>
			)}

			{children}
		</Stack>
	);

	if (!onSubmit) {
		return (
			<Paper withBorder p="xl" {...getStyles("root")} {...others}>
				{content}
			</Paper>
		);
	}

	return (
		<Paper
			component="form"
			withBorder
			p="xl"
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
