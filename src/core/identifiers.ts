import { countrySpecs, electronicFormatIBAN, friendlyFormatIBAN, isValidIBAN } from "ibantools";
import { euVat, FR, GB } from "stdnum";

const compact = (value: string) => value.replace(/[\s.-]/g, "").toUpperCase();

export const ibanLength = (value: string) => countrySpecs[compact(value).slice(0, 2)]?.chars ?? 34;

export const isValidIban = (value: string) => isValidIBAN(electronicFormatIBAN(value) ?? "");

export const formatIban = (value: string) => friendlyFormatIBAN(value) ?? "";

export const isValidSiren = (value: string) => FR.siren.validate(value).isValid;

export const formatSiren = (value: string) => FR.siren.format(value);

export const isValidSiret = (value: string) => FR.siret.validate(value).isValid;

export const formatSiret = (value: string) => FR.siret.format(value);

function vatValidator(value: string) {
	const prefix = compact(value).slice(0, 2);

	const validators = prefix === "GB" ? [GB.vat] : (euVat[prefix === "EL" ? "GR" : prefix] ?? []);

	return validators.find((validator) => validator.validate(value).isValid);
}

export const isValidVatNumber = (value: string) => vatValidator(value) !== undefined;

export function formatVatNumber(value: string) {
	const validator = vatValidator(value);

	return validator ? `${compact(value).slice(0, 2)} ${validator.format(value)}` : compact(value);
}
