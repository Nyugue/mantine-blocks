import { formatNumber } from "mantine-blocks";

export interface PasswordRule {
	/** Shown in the checklist, or written from the app's locale */
	label: string | ((locale: string | undefined) => string);
	test: (password: string) => boolean;
}

export const passwordRules = {
	minLength: (
		length: number,
		label: string | ((length: number, formatted: string) => string) = (_length, formatted) =>
			`At least ${formatted} characters`,
	): PasswordRule => ({
		label: typeof label === "string" ? label : (locale) => label(length, formatNumber(length, { locale })),
		test: (password) => password.length >= length,
	}),

	number: (label = "One number"): PasswordRule => ({ label, test: (password) => /\p{N}/u.test(password) }),

	uppercase: (label = "One capital letter"): PasswordRule => ({ label, test: (password) => /\p{Lu}/u.test(password) }),

	lowercase: (label = "One lowercase letter"): PasswordRule => ({
		label,
		test: (password) => /\p{Ll}/u.test(password),
	}),

	symbol: (label = "One symbol"): PasswordRule => ({ label, test: (password) => /[^\p{L}\p{N}\s]/u.test(password) }),

	notContaining: (text: string, label = `Doesn't contain "${text}"`): PasswordRule => ({
		label,
		test: (password) => text.length < 3 || !password.toLowerCase().includes(text.toLowerCase()),
	}),
};
