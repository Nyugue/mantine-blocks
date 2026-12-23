import { countrySpecs, electronicFormatIBAN, friendlyFormatIBAN, isValidIBAN } from "ibantools";
import {
	AD,
	AT,
	BE,
	BG,
	CH,
	CY,
	CZ,
	DE,
	DK,
	EE,
	ES,
	FI,
	FR,
	GB,
	GR,
	HR,
	HU,
	IE,
	IT,
	LT,
	LU,
	LV,
	MT,
	NL,
	PL,
	PT,
	RO,
	SE,
	SI,
	SK,
	type Validator,
} from "stdnum";

const vatValidators: Record<string, Validator> = {
	AD: AD.nrt,
	AT: AT.uid,
	BE: BE.vat,
	BG: BG.vat,
	CH: CH.vat,
	CY: CY.vat,
	CZ: CZ.dic,
	DE: DE.vat,
	DK: DK.cvr,
	EE: EE.kmkr,
	EL: GR.vat,
	ES: ES.nif,
	FI: FI.alv,
	FR: FR.tva,
	GB: GB.vat,
	GR: GR.vat,
	HR: HR.oib,
	HU: HU.anum,
	IE: IE.vat,
	IT: IT.iva,
	LT: LT.pvm,
	LU: LU.tva,
	LV: LV.pvn,
	MT: MT.vat,
	NL: NL.btw,
	PL: PL.nip,
	PT: PT.nif,
	RO: RO.cif,
	SE: SE.vat,
	SI: SI.ddv,
	SK: SK.dph,
};

const compact = (value: string) => value.replace(/[\s.-]/g, "").toUpperCase();

export const ibanLength = (value: string) => countrySpecs[compact(value).slice(0, 2)]?.chars ?? 34;

export const isValidIban = (value: string) => isValidIBAN(electronicFormatIBAN(value) ?? "");

export const formatIban = (value: string) => friendlyFormatIBAN(value) ?? "";

export const isValidSiren = (value: string) => FR.siren.validate(value).isValid;

export const formatSiren = (value: string) => FR.siren.format(value);

export const isValidSiret = (value: string) => FR.siret.validate(value).isValid;

export const formatSiret = (value: string) => FR.siret.format(value);

function vatValidator(value: string) {
	const validator = vatValidators[compact(value).slice(0, 2)];

	return validator?.validate(value).isValid ? validator : undefined;
}

export const isValidVatNumber = (value: string) => vatValidator(value) !== undefined;

export function formatVatNumber(value: string) {
	const validator = vatValidator(value);

	return validator ? `${compact(value).slice(0, 2)} ${validator.format(value)}` : compact(value);
}
