import {
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Grid,
	Stack,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { Children, type ReactNode } from "react";
import { PageHeader, type PageHeaderProps } from "../PageHeader/PageHeader";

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
	/** Beside the page, such as the record's `RecordDetails`, or under the header on a small screen */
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

	const withContent = Children.toArray(children).length > 0;

	return (
		<Stack gap="md" {...getStyles("root")} {...others}>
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

			{/* Beside the page once the page is the theme's sm breakpoint wide, and first under the header before */}
			<Grid type="container" {...getStyles("body")}>
				{withContent && (
					<Grid.Col span={{ base: 12, sm: "auto" }} miw={0} {...getStyles("content")}>
						<Stack gap="md">{children}</Stack>
					</Grid.Col>
				)}
				{aside && (
					<Grid.Col span={{ base: 12, sm: withContent ? 4 : 12 }} order={{ base: -1, sm: 0 }} {...getStyles("aside")}>
						<Stack gap="md">{aside}</Stack>
					</Grid.Col>
				)}
			</Grid>
		</Stack>
	);
});

DetailPage.displayName = "mantine-blocks/DetailPage";
