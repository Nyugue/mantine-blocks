import { useEffect } from "react";

const attribute = "data-mantine-color-scheme";

let screenScheme: string | null | undefined;

function toLight() {
	if (screenScheme !== undefined) {
		return;
	}

	screenScheme = document.documentElement.getAttribute(attribute);
	document.documentElement.setAttribute(attribute, "light");
}

function toScreen() {
	if (screenScheme) {
		document.documentElement.setAttribute(attribute, screenScheme);
	}

	screenScheme = undefined;
}

export function usePrintScheme() {
	useEffect(() => {
		const before = () => toLight();
		const after = () => toScreen();

		window.addEventListener("beforeprint", before);
		window.addEventListener("afterprint", after);

		return () => {
			window.removeEventListener("beforeprint", before);
			window.removeEventListener("afterprint", after);
		};
	}, []);
}
