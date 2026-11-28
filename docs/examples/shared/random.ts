export function createRandom(seed: number) {
	let state = seed >>> 0;

	const next = () => {
		state = (state + 0x6d2b79f5) >>> 0;

		let value = state;

		value = Math.imul(value ^ (value >>> 15), value | 1);
		value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

		return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
	};

	const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));

	const pick = <T>(items: readonly T[]) => items[Math.floor(next() * items.length)] as T;

	const weighted = <T>(entries: readonly (readonly [T, number])[]) => {
		const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
		let target = next() * total;

		for (const [item, weight] of entries) {
			target -= weight;
			if (target < 0) return item;
		}

		return entries[entries.length - 1]?.[0] as T;
	};

	const sample = <T>(items: readonly T[], count: number) =>
		[...items]
			.map((item) => ({ item, order: next() }))
			.sort((a, b) => a.order - b.order)
			.slice(0, count)
			.map(({ item }) => item);

	return { next, int, pick, weighted, sample, chance: (probability: number) => next() < probability };
}
