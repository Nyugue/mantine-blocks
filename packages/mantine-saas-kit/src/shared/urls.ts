export const secure = (url: string) => URL.canParse(url) && new URL(url).protocol === "https:";
