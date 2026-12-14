export interface PasswordRule {
	/** Shown in the checklist */
	label: string;
	test: (password: string) => boolean;
}

export const passwordRules = {
	minLength: (length: number, label = `At least ${length} characters`): PasswordRule => ({
		label,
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
