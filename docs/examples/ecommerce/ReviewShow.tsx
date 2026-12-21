import type { Review } from "data-generator-retail";
import { ResourceDetailPage, useCreatePath } from "mantine-admin-kit";
import { useGetList } from "ra-core";

export function ReviewShow() {
	const createPath = useCreatePath();
	const { data: oldest = [] } = useGetList<Review>("reviews", {
		filter: { status: "pending" },
		sort: { field: "date", order: "ASC" },
		pagination: { page: 1, perPage: 2 },
	});

	return (
		<ResourceDetailPage
			actions={(review: Review, actions) => {
				const next = oldest.find(({ id }) => id !== review.id);

				if (review.status === "pending" || !next) {
					return actions;
				}

				return [
					...actions,
					{
						id: "reviews.next",
						label: "Next pending review",
						href: createPath({ resource: "reviews", id: next.id, type: "show" }),
					},
				];
			}}
		/>
	);
}
