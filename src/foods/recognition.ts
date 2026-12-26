import {
	type Food,
	foods,
	type Ingredient,
	normalizeFoodText,
} from "./catalog";

const escapePattern = (value: string) =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const terms = new Map(
	foods.flatMap((food) =>
		[food.name, ...food.aliases].map(
			(name) => [normalizeFoodText(name), food] as const,
		),
	),
);
const names = [...terms.keys()]
	.sort((a, b) => b.length - a.length)
	.map(escapePattern)
	.join("|");
const prefix = "(?<![\\p{L}\\d])(?:[ובלמהכ]-?)?";
const foodPattern = new RegExp(
	`${prefix}(?<name>${names})(?![\\p{L}\\d])`,
	"gu",
);
const count = String.raw`(?<count>-?\d+(?:\.\d+)?(?:\s+\d+\/\d+|\/\d+)?|שלוש|שתי|שני|חצי|רבע|אחת|אחד|three|two|one|half|quarter)`;
const unit = `(?<unit>גרמים?|גרם|ג['"]?|קילוגרם|ק["']?ג|kg|grams?|g|כפות|כף|כפיות|כפית|tbsp|tsp|tablespoons?|teaspoons?|כוסות|כוס|cups?|יחידות|יחידה|pieces?|מנות|מנה|servings?)`;
const leading = new RegExp(
	`(?<![\\p{L}\\d])(?:ו-?\\s*)?(?:כ-?)?(?:${count}\\s*)?(?:${unit})?(?:\\s+(?:של|of))?\\s*$`,
	"u",
);
const trailing = new RegExp(
	`^\\s*(?:\\(\\s*)?${count}\\s*${unit}(?![\\p{L}])\\s*\\)?`,
	"u",
);
const namedCounts = new Map(
	Object.entries({
		שלוש: 3,
		שתי: 2,
		שני: 2,
		חצי: 0.5,
		רבע: 0.25,
		אחת: 1,
		אחד: 1,
		three: 3,
		two: 2,
		one: 1,
		half: 0.5,
		quarter: 0.25,
	}),
);
const skipWords =
	/(?<!\p{L})(?:אכלתי|ואכלתי|היום|לארוחת|ארוחת|ארוחה|סלט|של|עם|קצת|מעט|בבוקר|בצהריים|בערב|בוקר|צהריים|ערב|וגם|גם|and|with|of|i|ate|salad|for|breakfast|lunch|dinner|some|ו)(?!\p{L})/gu;
const separator = /[,;\n+]|(?:\s+)(?:עם|וגם|and|with)\s+/u;

function parseCount(text = ""): number {
	if (!text) return 1;
	const named = namedCounts.get(text);
	if (named !== undefined) return named;
	return text.split(/\s+/u).reduce((total, part) => {
		const [value, divisor] = part.split("/");
		return (
			total + Number(value) / (divisor === undefined ? 1 : Number(divisor))
		);
	}, 0);
}

function estimateGrams(
	food: Food,
	groups: Record<string, string | undefined>,
): number | undefined {
	const amount = parseCount(groups.count);
	const label = groups.unit ?? "";
	let multiplier = food.piece ?? food.serving;
	if (/^(?:ק|kg)/u.test(label)) multiplier = 1000;
	else if (/^(?:ג|g)/u.test(label)) multiplier = 1;
	else if (/^(?:כוס|cup)/u.test(label)) multiplier = food.cup ?? NaN;
	else if (/^(?:כפית|כפיות|tsp|teaspoon)/u.test(label))
		multiplier = (food.cup ?? NaN) / 48;
	else if (/^(?:כף|כפות|tbsp|tablespoon)/u.test(label))
		multiplier = (food.cup ?? NaN) / 16;
	else if (/^(?:מנ|serving)/u.test(label)) multiplier = food.serving;
	else if (!label && !groups.count) multiplier = food.serving;
	const grams = amount * multiplier;
	return grams > 0 && grams <= 10000
		? Math.max(0.1, Math.round(grams * 10) / 10)
		: undefined;
}

export type RecognizedIngredient = { foodId: number; grams: number | "" };

export function recognizeMeal(input: string): {
	ingredients: RecognizedIngredient[];
	unknown: string[];
} {
	const normalized = normalizeFoodText(
		input
			.replace(/½/gu, " 1/2 ")
			.replace(/¼/gu, " 1/4 ")
			.replace(/¾/gu, " 3/4 "),
	);
	const ingredients: RecognizedIngredient[] = [];
	const unknown: string[] = [];
	for (const clause of normalized.split(separator)) {
		const matches = [...clause.matchAll(foodPattern)];
		const gaps: string[] = [];
		let cursor = 0;
		for (const [index, match] of matches.entries()) {
			const food = terms.get(match.groups?.name ?? "");
			if (!food) continue;
			const gap = clause.slice(cursor, match.index);
			const before = gap.match(leading);
			const end = match.index + match[0].length;
			const afterGap = clause.slice(end, matches[index + 1]?.index);
			// Between two foods, a quantity without parentheses belongs to the next food.
			const after =
				index === matches.length - 1 || /^\s*\(/u.test(afterGap)
					? afterGap.match(trailing)
					: null;
			const usedBefore = Boolean(before?.groups?.count || before?.groups?.unit);
			const amount = usedBefore ? before?.groups : after?.groups;
			cursor = end + (usedBefore ? 0 : (after?.[0].length ?? 0));
			gaps.push(usedBefore ? gap.slice(0, before?.index) : gap);
			ingredients.push({
				foodId: food.id,
				grams: estimateGrams(food, amount ?? {}) ?? "",
			});
		}
		gaps.push(clause.slice(cursor));
		for (const gap of gaps) {
			const residual = gap
				.replace(skipWords, " ")
				.replace(/^[\s.()!?–-]+|[\s.()!?–-]+$/gu, "")
				.trim();
			if (residual) unknown.push(residual);
		}
	}
	return { ingredients, unknown };
}

export function validIngredient<T extends RecognizedIngredient>(
	item: T,
): item is T & Ingredient {
	return (
		item.grams !== "" &&
		Number.isFinite(item.grams) &&
		item.grams >= 0.1 &&
		item.grams <= 10000
	);
}
