import { Paper, type PaperProps } from "@mantine/core";
import type { ReactNode } from "react";
import classes from "./RowList.module.css";

interface RowListProps extends PaperProps {
	empty?: ReactNode;
	children?: ReactNode;
}

export function RowList({ empty, children, ...others }: RowListProps) {
	return empty ? (
		<Paper p="lg" {...others}>
			{empty}
		</Paper>
	) : (
		<Paper role="list" classNames={{ root: classes.list }} {...others}>
			{children}
		</Paper>
	);
}
