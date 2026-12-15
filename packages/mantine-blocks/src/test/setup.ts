import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());

Object.defineProperty(window, "matchMedia", {
	writable: true,
	value: (query: string) => ({
		// For mantine-datatable
		matches: query.trim() === "",
		media: query,
		onchange: null,
		addListener: () => {},
		removeListener: () => {},
		addEventListener: () => {},
		removeEventListener: () => {},
		dispatchEvent: () => false,
	}),
});

window.ResizeObserver = class {
	observe() {}
	unobserve() {}
	disconnect() {}
};

window.IntersectionObserver = class {
	root = null;
	rootMargin = "";
	scrollMargin = "";
	thresholds = [];
	observe() {}
	unobserve() {}
	disconnect() {}
	takeRecords() {
		return [];
	}
};

window.HTMLElement.prototype.scrollIntoView = () => {};

window.HTMLElement.prototype.scrollTo = () => {};

// Textarea's autosize listens to font loading
if (!("fonts" in document)) {
	Object.defineProperty(document, "fonts", {
		value: { addEventListener: () => {}, removeEventListener: () => {}, ready: Promise.resolve() },
	});
}
