import { readFileSync } from "node:fs";

const [subject = ""] = readFileSync(process.argv[2], "utf8").split("\n");

// Some emojis, such as 🗑️ and ⚡️, are typed with or without a variation selector
const written = /^(\p{RGI_Emoji}|\p{Extended_Pictographic})\uFE0F? \S/v.test(subject);

if (!written && !/^(Merge |Revert |fixup! |squash! |amend! )/.test(subject)) {
	console.error(`Start the commit message with a gitmoji and a space, such as "✨ Add a card".

In the release notes:
  💥 breaking change
  ✨ added
  🐛 🩹 🚑️ 🔒️ fixed
  ⚡️ faster
  💄 💅 ♿️ design
  🗑️ 🔥 removed

Any other stays out of them, such as 🔧 👷 📝 ♻️. The whole list: https://gitmoji.dev`);
	process.exit(1);
}
