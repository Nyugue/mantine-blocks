import classes from "./Dashboard.module.css";

interface Piece {
	node: Node;
	height: number;
	breakBefore: boolean;
}

function div(className?: string) {
	const element = document.createElement("div");

	if (className) {
		element.className = className;
	}

	return element;
}

const visible = (element: Element) => element.getClientRects().length > 0;

const heightOf = (element: Element) => element.getBoundingClientRect().height;

const rowGapOf = (element: Element) => Number.parseFloat(getComputedStyle(element).rowGap) || 0;

function rowsOf(container: Element) {
	const rows: { indexes: number[]; top: number; height: number }[] = [];

	[...container.children].forEach((child, index) => {
		if (!visible(child)) {
			return;
		}

		const { top, height } = child.getBoundingClientRect();
		const last = rows.at(-1);

		if (last && Math.abs(last.top - top) < 1) {
			last.indexes.push(index);
			last.height = Math.max(last.height, height);
		} else {
			rows.push({ indexes: [index], top, height });
		}
	});

	return rows;
}

function pathTo(ancestor: Element, target: Element) {
	const path: number[] = [];

	for (let node = target; node !== ancestor; node = node.parentElement as Element) {
		path.unshift([...(node.parentElement as Element).children].indexOf(node));
	}

	return path;
}

// A table gives up rows and a grid gives up rows of cards, each page keeping what surrounds them
const splitTargetOf = (block: Element) => block.querySelector("tbody") ?? (block.children.length > 1 ? block : null);

function piecesOf(block: Element, remaining: number, full: number): Piece[] {
	const height = heightOf(block);
	const target = splitTargetOf(block);

	if (height <= remaining) {
		return [{ node: block.cloneNode(true), height, breakBefore: false }];
	}

	if (height <= full || !target) {
		return [{ node: block.cloneNode(true), height, breakBefore: true }];
	}

	const gap = rowGapOf(target);
	const overhead = height - heightOf(target);
	const path = pathTo(block, target);
	const chunks: { indexes: Set<number>; height: number; breakBefore: boolean }[] = [];
	let budget = remaining;

	for (const row of rowsOf(target)) {
		const last = chunks.at(-1);

		if (last && last.height + gap + row.height <= budget) {
			for (const index of row.indexes) {
				last.indexes.add(index);
			}

			last.height += gap + row.height;
			continue;
		}

		const fits = !last && overhead + row.height <= budget;

		budget = fits ? budget : full;
		chunks.push({ indexes: new Set(row.indexes), height: overhead + row.height, breakBefore: !fits });
	}

	return chunks.map((chunk) => {
		const node = block.cloneNode(true) as Element;
		const kept = path.reduce<Element | undefined>((element, index) => element?.children[index], node);

		[...(kept?.children ?? [])].forEach((child, index) => {
			if (!chunk.indexes.has(index)) {
				child.remove();
			}
		});

		return { node, height: chunk.height, breakBefore: chunk.breakBefore };
	});
}

const frozen = "data-report-frozen";

// Paper has its own viewport: grids keep the columns they were measured with, and a chart wider than its card shrinks
function freeze(root: HTMLElement) {
	const rules = new Map<Element, string[]>();
	const add = (element: Element, ...declarations: string[]) =>
		rules.set(element, [...(rules.get(element) ?? []), ...declarations]);

	for (const element of root.querySelectorAll("div")) {
		const box = element.classList.contains("recharts-wrapper") && element.closest(".recharts-responsive-container");
		const scale = box ? box.clientWidth / element.offsetWidth : 1;
		const columns = getComputedStyle(element).display === "grid" && getComputedStyle(element).gridTemplateColumns;

		if (columns) {
			add(element, `grid-template-columns: ${columns}`);
		}

		if (scale < 1) {
			add(element, `transform: scale(${scale})`, "transform-origin: 0 0");
		}
	}

	for (const [element, declarations] of rules) {
		element.setAttribute(frozen, declarations.join("; "));
	}

	return () => {
		for (const element of rules.keys()) {
			element.removeAttribute(frozen);
		}
	};
}

export function paginate(root: HTMLElement, host: HTMLElement) {
	const gap = rowGapOf(root);
	const numbers: HTMLElement[] = [];

	const addPage = () => {
		const page = div(classes.page);
		const content = div(classes.content);
		const foot = div(classes.footer);
		const number = div();

		content.style.gap = `${gap}px`;
		foot.append(number);
		page.append(content, foot);
		host.append(page);
		numbers.push(number);

		return content;
	};

	const thaw = freeze(root);
	let content = addPage();
	let used = 0;
	const full = content.clientHeight;

	for (const block of root.children) {
		if (!visible(block)) {
			continue;
		}

		for (const piece of piecesOf(block, full - used - (used > 0 ? gap : 0), full)) {
			if (piece.breakBefore && used > 0) {
				content = addPage();
				used = 0;
			}

			content.append(piece.node);
			used += (used > 0 ? gap : 0) + piece.height;
		}
	}

	thaw();

	for (const element of host.querySelectorAll<HTMLElement>(`[${frozen}]`)) {
		element.style.cssText += `; ${element.getAttribute(frozen)}`;
		element.removeAttribute(frozen);
	}

	numbers.forEach((number, index) => {
		number.textContent = `${index + 1} / ${numbers.length}`;
	});

	return numbers.length;
}
