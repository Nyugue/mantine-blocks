type Token = number | "+" | "-" | "*" | "/" | "(" | ")";

export type Calculation = { value: number } | { unknown: string } | { invalid: true };

const invalid: Calculation = { invalid: true };

const aliases: Record<string, Token> = { "×": "*", "÷": "/", "−": "-" };

export function calculate(expression: string, variables: ReadonlyMap<string, number>): Calculation {
	if (expression.length > 1000) {
		return invalid;
	}

	const pattern = /\s*(?:(\d*[.,]?\d+)|@([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)|([-+*/()×÷−]))\s*/y;
	const tokens: Token[] = [];

	while (pattern.lastIndex < expression.length) {
		const match = pattern.exec(expression);

		if (!match) {
			return invalid;
		}

		const [, number, name, operator] = match;

		if (name !== undefined) {
			const value = variables.get(name);

			if (value === undefined) {
				return { unknown: name };
			}

			tokens.push(value);
		} else if (number !== undefined) {
			tokens.push(Number(number.replace(",", ".")));
		} else if (operator !== undefined) {
			tokens.push(aliases[operator] ?? (operator as Token));
		}
	}

	let position = 0;

	const take = (token: Token) => tokens[position] === token && ++position > 0;

	const primary = (): number => {
		const token = tokens[position++];

		if (typeof token === "number") {
			return token;
		}

		if (token === "(") {
			const value = sum();

			if (take(")")) {
				return value;
			}
		}

		return Number.NaN;
	};

	const unary = (): number => {
		if (take("-")) {
			return -unary();
		}

		return take("+") ? unary() : primary();
	};

	const product = (): number => {
		let value = unary();

		while (true) {
			if (take("*")) {
				value *= unary();
			} else if (take("/")) {
				value /= unary();
			} else {
				return value;
			}
		}
	};

	const sum = (): number => {
		let value = product();

		while (true) {
			if (take("+")) {
				value += product();
			} else if (take("-")) {
				value -= product();
			} else {
				return value;
			}
		}
	};

	const value = sum();

	return position === tokens.length && Number.isFinite(value) ? { value: value + 0 } : invalid;
}
