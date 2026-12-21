import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import { PageHeader, type PageHeaderProps } from "../PageHeader/PageHeader";
import classes from "./DetailPage.module.css";

export type DetailPageStylesNames = "root" | "header" | "body" | "content" | "aside";

export interface DetailPageProps
	extends BoxProps,
		Pick<
			PageHeaderProps,
			| "title"
			| "back"
			| "status"
			| "description"
			| "actions"
			| "tabs"
			| "currentPath"
			| "recordPosition"
			| "previousHref"
			| "nextHref"
			| "order"
			| "moreLabel"
			| "tabsLabel"
			| "undoLabel"
			| "errorMessage"
			| "previousLabel"
			| "nextLabel"
			| "positionLabel"
		>,
		StylesApiProps<DetailPageFactory>,
		ElementProps<"div", "title" | "children"> {
	/** Before the header's main action, as `PageHeader`'s `children` */
	headerChildren?: ReactNode;
	/** The page, such as `Panel`s */
	children?: ReactNode;
	/** Beside the page, such as the record's `RecordDetails`, or under the header in a narrow container */
	aside?: ReactNode;
}

export type DetailPageFactory = Factory<{
	props: DetailPageProps;
	ref: HTMLDivElement;
	stylesNames: DetailPageStylesNames;
}>;

export const DetailPage = factory<DetailPageFactory>((_props) => {
	"use memo";

	const props = useProps("DetailPage", null, _props);
	const {
		title,
		back,
		status,
		description,
		actions,
		tabs,
		currentPath,
		recordPosition,
		previousHref,
		nextHref,
		order,
		moreLabel,
		tabsLabel,
		undoLabel,
		errorMessage,
		previousLabel,
		nextLabel,
		positionLabel,
		headerChildren,
		children,
		aside,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<DetailPageFactory>({
		name: "DetailPage",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	return (
		<Box {...getStyles("root")} {...others}>
			<PageHeader
				title={title}
				back={back}
				status={status}
				description={description}
				actions={actions}
				tabs={tabs}
				currentPath={currentPath}
				recordPosition={recordPosition}
				previousHref={previousHref}
				nextHref={nextHref}
				order={order}
				moreLabel={moreLabel}
				tabsLabel={tabsLabel}
				undoLabel={undoLabel}
				errorMessage={errorMessage}
				previousLabel={previousLabel}
				nextLabel={nextLabel}
				positionLabel={positionLabel}
				{...getStyles("header")}
			>
				{headerChildren}
			</PageHeader>

			<div {...getStyles("body")}>
				<div {...getStyles("content")}>{children}</div>
				{aside && <div {...getStyles("aside")}>{aside}</div>}
			</div>
		</Box>
	);
});

DetailPage.classes = classes;
DetailPage.displayName = "mantine-blocks/DetailPage";
