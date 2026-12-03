import { Anchor, type AnchorProps, type ElementProps, type Factory, factory, Text, useProps } from "@mantine/core";
import { useGetToPath } from "@refinedev/core";
import { useResourceRecord } from "../../refine/resourceRecord";
import { useBlocksSettings } from "../../theme/BlocksProvider";

export interface ResourceLinkProps
	extends Omit<AnchorProps, "children">,
		ElementProps<"a", "id" | "color" | "children" | "href"> {
	/** A record's id, such as `"cus_42"`. The resource whose `meta.idPrefix` starts it gives the title, from its `meta.title` field, and the link, from its `show` route. */
	id: string;
	/** The resource of `id`, for ids that no `meta.idPrefix` starts */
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
	const getToPath = useGetToPath();
	const { resource, label } = useResourceRecord(name, id);

	const href = resource?.show ? getToPath({ resource, action: "show", meta: { id } }) : undefined;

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
