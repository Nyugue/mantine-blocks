import { Anchor, type AnchorProps, type ElementProps, type Factory, factory, Text, useProps } from "@mantine/core";
import type { RecordId } from "../../shared/resources";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import { useRecordTitle } from "../resourceRecord";

export interface ResourceLinkProps
	extends Omit<AnchorProps, "children">,
		ElementProps<"a", "id" | "color" | "children" | "href" | "resource"> {
	/** A record's id, such as `"cus_42"`. The first registered resource whose `idPattern` matches it gives the title, from its `title` field, and the link, from its `show` page. */
	id: RecordId;
	/** The record's resource, by the name it's registered under, for ids that no `idPattern` matches or that several match */
	resource?: string;
}

export type ResourceLinkFactory = Factory<{
	props: ResourceLinkProps;
	ref: HTMLAnchorElement;
}>;

export const ResourceLink = factory<ResourceLinkFactory>((_props) => {
	"use memo";

	const { id, resource: name, underline, ...others } = useProps("ResourceLink", null, _props);
	const { linkComponent: Link } = useBlocksSettings();
	const { resource, record, label } = useRecordTitle(name, id);

	const href = resource?.show?.(String(id), record);

	if (href === undefined)
		return (
			<Text component="span" inherit {...others}>
				{label}
			</Text>
		);

	return (
		<Anchor inherit underline={underline} renderRoot={(root) => <Link {...root} href={href} />} {...others}>
			{label}
		</Anchor>
	);
});

ResourceLink.displayName = "mantine-blocks/ResourceLink";
