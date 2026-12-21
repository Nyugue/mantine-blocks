import { Badge, Stack, Tabs, type TabsProps } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useLocation, useNavigate, useParams, useSplatPathBase, useTranslate } from "ra-core";
import {
	Children,
	createContext,
	isValidElement,
	type ReactNode,
	use,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";

export interface RecordTabProps {
	/** Its name in the tab list, translated when a string, such as `"resources.products.tabs.details"` */
	label: ReactNode;
	/** Its URL under the page's, when the tabs follow the location @default its index, and the page's own URL for the first tab */
	path?: string;
	/** Shown after the label, such as a `ReferenceManyCountBase` */
	count?: ReactNode;
	/** Shown before the label */
	icon?: ReactNode;
	/** Its fields or inputs */
	children?: ReactNode;
}

export interface RecordTabsProps {
	/** Its tabs */
	children?: ReactNode;
	/** Keeps the open tab in the URL, so a reload or a shared link opens it @default true */
	syncWithLocation?: boolean;
}

// Each tab renders twice, as react-admin's do: its button in the list, then its panel
const TabPartContext = createContext<"tab" | "panel">("panel");
const TabValueContext = createContext("0");
const OpenTabContext = createContext<{ opened: string; open: (value: string) => void }>({
	opened: "0",
	open: () => undefined,
});

export const useTabPart = () => use(TabPartContext);
export const useTabValue = () => use(TabValueContext);
export const useOpenedTab = () => use(OpenTabContext);

function useOpenTab(paths: string[], syncWithLocation: boolean) {
	const [ownIndex, setOwnIndex] = useState(0);

	const location = useLocation();
	const navigate = useNavigate();
	const base = useSplatPathBase();
	const splat = useParams()["*"] ?? "";

	const index = syncWithLocation ? Math.max(paths.indexOf(splat), 0) : ownIndex;

	const open = (next: number) => {
		if (!syncWithLocation) {
			setOwnIndex(next);

			return;
		}

		if (next !== index) {
			navigate({ pathname: paths[next] ? `${base}/${paths[next]}` : base, search: location.search });
		}
	};

	return [index, open] as const;
}

/** Scrolls the tab list sideways to the open tab, which a link can open beyond a phone's screen */
function useOpenTabInView(index: number) {
	const listRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const list = listRef.current;
		const tab = list?.children[index];

		if (!list || !tab) {
			return;
		}

		const { left, right } = list.getBoundingClientRect();
		const box = tab.getBoundingClientRect();

		list.scrollLeft += Math.max(0, box.right - right) - Math.max(0, left - box.left);
	}, [index]);

	return listRef;
}

export function RecordTabs({
	children,
	syncWithLocation = true,
	...props
}: RecordTabsProps & Omit<TabsProps, "value" | "defaultValue" | "onChange" | "children">) {
	const tabs = Children.toArray(children).filter(isValidElement<RecordTabProps>);
	const paths = tabs.map(({ props: { path } }, index) => path ?? (index > 0 ? String(index) : ""));
	const [index, open] = useOpenTab(paths, syncWithLocation);

	const openTab = useMemo(
		() => ({ opened: String(index), open: (value: string) => open(Number(value)) }),
		[index, open],
	);

	const listRef = useOpenTabInView(index);

	return (
		<Tabs value={String(index)} onChange={(value) => open(Number(value))} {...props}>
			<Tabs.List ref={listRef}>
				<TabPartContext value="tab">
					{tabs.map((tab, position) => (
						<TabValueContext key={tab.key} value={String(position)}>
							{tab}
						</TabValueContext>
					))}
				</TabPartContext>
			</Tabs.List>
			<OpenTabContext value={openTab}>
				{tabs.map((tab, position) => (
					<TabValueContext key={tab.key} value={String(position)}>
						{tab}
					</TabValueContext>
				))}
			</OpenTabContext>
		</Tabs>
	);
}

export function RecordTabButton({ label, count, icon, invalid }: RecordTabProps & { invalid?: boolean }) {
	const translate = useTranslate();
	const value = useTabValue();

	return (
		<Tabs.Tab
			value={value}
			color={invalid ? "danger" : undefined}
			c={invalid ? "danger" : undefined}
			leftSection={
				invalid ? (
					<IconAlertCircle
						size="1em"
						role="img"
						aria-label={translate("mantine-admin-kit.validation.invalid_tab", { _: "Has errors" })}
					/>
				) : (
					icon
				)
			}
			rightSection={
				count !== undefined && (
					<Badge variant="default" size="sm">
						{count}
					</Badge>
				)
			}
		>
			{typeof label === "string" ? translate(label, { _: label }) : label}
		</Tabs.Tab>
	);
}

export function RecordTabPanel({ children }: { children?: ReactNode }) {
	const value = useTabValue();

	return (
		<Tabs.Panel value={value} pt="lg">
			<Stack>{children}</Stack>
		</Tabs.Panel>
	);
}
