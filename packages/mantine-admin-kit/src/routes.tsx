import {
	type CreatePathParams,
	type Identifier,
	type RedirectionSideEffect,
	Resource,
	ResourceContextProvider,
	type ResourceProps,
	RestoreScrollPosition,
	useCreatePath as useCoreCreatePath,
	useParams,
	useResourceContext,
	useRouterProvider,
} from "ra-core";
import { type ComponentType, createElement, isValidElement, useCallback } from "react";

/** ra-core's `useCreatePath`, at the kit's addresses: a record's page at `/<resource>/<id>`, its edit form at `/<resource>/<id>/edit` */
export function useCreatePath() {
	const createCorePath = useCoreCreatePath();

	return useCallback(
		({ type, ...params }: CreatePathParams) => {
			if (type === "show") {
				return createCorePath({ ...params, type: "edit" });
			}

			if (type === "edit" && params.id != null) {
				return `${createCorePath({ ...params, type: "edit" })}/edit`;
			}

			return createCorePath({ ...params, type });
		},
		[createCorePath],
	);
}

/** Where a save goes, as ra-core's `redirect` takes it: under the app's base path, to a record's page or its edit form */
export const toRecord =
	(page: "show" | "edit") =>
	(resource?: string, id?: Identifier): string => {
		const record = `/${resource}/${encodeURIComponent(id ?? "")}`;

		return page === "edit" ? `${record}/edit` : record;
	};

export function recordRedirect(redirect: RedirectionSideEffect | undefined) {
	if (redirect === "show") {
		return toRecord("show");
	}

	if (redirect === "edit") {
		return toRecord("edit");
	}

	return redirect;
}

/** Moves a link that ra-core made to a record, such as a reference's, to the kit's address for it */
export function useRecordLink() {
	const createCorePath = useCoreCreatePath();
	const createPath = useCreatePath();

	return useCallback(
		(link: string, resource: string, id: Identifier) => {
			if (link === createCorePath({ resource, id, type: "show" })) {
				return createPath({ resource, id, type: "show" });
			}

			if (link === createCorePath({ resource, id, type: "edit" })) {
				return createPath({ resource, id, type: "edit" });
			}

			return link;
		},
		[createCorePath, createPath],
	);
}

const elementOf = (page: ResourceProps["list"]) => {
	if (!page || isValidElement(page)) {
		return page;
	}

	return createElement(page as ComponentType);
};

/** ra-core's `Resource`, at the kit's addresses. ra-core's own `/<id>/show` links lead to the record's page. */
export function AdminResource({ name, list, show, edit, create }: ResourceProps) {
	const { Route, Routes } = useRouterProvider();

	return (
		<ResourceContextProvider value={name}>
			<Routes>
				{create && <Route path="create/*" element={elementOf(create)} />}
				{edit && <Route path=":id/edit/*" element={elementOf(edit)} />}
				{(show || edit) && <Route path=":id/show/*" element={<ToRecord page="show" />} />}
				{(show || edit) && <Route path=":id/*" element={show ? elementOf(show) : <ToRecord page="edit" />} />}
				{list && (
					<Route
						path="/*"
						element={
							<RestoreScrollPosition storeKey={`${name}.list.scrollPosition`}>{elementOf(list)}</RestoreScrollPosition>
						}
					/>
				)}
			</Routes>
		</ResourceContextProvider>
	);
}

AdminResource.raName = "Resource";
AdminResource.registerResource = Resource.registerResource;

function ToRecord({ page }: { page: "show" | "edit" }) {
	const { Navigate } = useRouterProvider();
	const { id } = useParams<{ id: string }>();
	const resource = useResourceContext();
	const createPath = useCreatePath();

	return <Navigate to={createPath({ resource, id, type: page })} replace />;
}
