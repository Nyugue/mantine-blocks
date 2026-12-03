import { Anchor, type AnchorProps, type ElementProps, type Factory, factory, Text, useProps } from "@mantine/core";
import {
	type BaseRecord,
	type DataProvider,
	type GetOneResponse,
	type MetaQuery,
	pickDataProvider,
	useDataProvider,
	useGetToPath,
	useMeta,
	useOne,
	useResourceParams,
} from "@refinedev/core";
import { useBlocksSettings } from "../../theme/BlocksProvider";

export interface ResourceLinkProps
	extends Omit<AnchorProps, "children">,
		ElementProps<"a", "id" | "color" | "children" | "href"> {
	/** A record's id, such as `"cus_42"`. The resource whose `meta.idPrefix` starts it gives the title, from its `meta.title` field, and the link, from its `show` route. */
	id: string;
}

export type ResourceLinkFactory = Factory<{
	props: ResourceLinkProps;
	ref: HTMLAnchorElement;
}>;

interface Batch {
	resource: string;
	meta: MetaQuery;
	waiting: Map<string, PromiseWithResolvers<GetOneResponse<BaseRecord>>>;
}

const batches = new WeakMap<DataProvider, Map<string, Batch>>();

async function flush(dataProvider: DataProvider, { resource, meta, waiting }: Batch) {
	try {
		const { data } = await (dataProvider.getMany as NonNullable<DataProvider["getMany"]>)({
			resource,
			ids: [...waiting.keys()],
			meta,
		});

		for (const [id, { resolve, reject }] of waiting) {
			const record = data.find((item) => String(item.id) === id);

			if (record) resolve({ data: record });
			else reject(Object.assign(new Error(`No ${resource} with id ${id}`), { statusCode: 404 }));
		}
	} catch (error) {
		for (const { reject } of waiting.values()) reject(error);
	}
}

function load(dataProvider: DataProvider, resource: string, meta: MetaQuery, id: string) {
	let pending = batches.get(dataProvider);

	if (!pending) {
		pending = new Map();
		batches.set(dataProvider, pending);
	}

	let batch = pending.get(resource);

	if (!batch) {
		const created: Batch = { resource, meta, waiting: new Map() };
		const byResource = pending;

		batch = created;
		byResource.set(resource, created);
		setTimeout(() => {
			byResource.delete(resource);
			void flush(dataProvider, created);
		});
	}

	let request = batch.waiting.get(id);

	if (!request) {
		request = Promise.withResolvers();
		batch.waiting.set(id, request);
	}

	return request.promise;
}

export const ResourceLink = factory<ResourceLinkFactory>((_props) => {
	"use memo";

	const { id, underline, ...others } = useProps("ResourceLink", null, _props);
	const { linkComponent: Link } = useBlocksSettings();
	const { resources } = useResourceParams();
	const dataProvider = useDataProvider();
	const getMeta = useMeta();
	const getToPath = useGetToPath();

	const resource = resources.find(({ meta }) => typeof meta?.idPrefix === "string" && id.startsWith(meta.idPrefix));
	const name = resource?.identifier ?? resource?.name;
	const provider = dataProvider(pickDataProvider(name, undefined, resources));

	const { result } = useOne({
		resource: name,
		id,
		errorNotification: false,
		queryOptions: {
			enabled: resource !== undefined,
			...(resource && provider.getMany && { queryFn: () => load(provider, resource.name, getMeta({ resource }), id) }),
		},
	});

	const title: unknown = resource?.meta?.title === undefined ? undefined : result?.[resource.meta.title];
	const label = (title != null && String(title)) || id;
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
