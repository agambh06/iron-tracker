import { type Ingredient, totalIron } from "../foods/catalog";
import type { Diet } from "../profile/reference";

export type Idea = {
	name: string;
	detail: string;
	ingredients: Ingredient[];
	diets: readonly Diet[];
};

const allDiets = ["mixed", "pescatarian", "vegetarian", "vegan"] as const;
const ideas: Idea[] = [
	{
		name: "קערת עדשים ופלפל אדום",
		detail: "עדשים מבושלות, פלפל אדום ומיץ לימון.",
		ingredients: [
			{ foodId: 172421, grams: 150 },
			{ foodId: 170108, grams: 75 },
			{ foodId: 167747, grams: 15 },
		],
		diets: allDiets,
	},
	{
		name: "פיתה מלאה עם חומוס ופלפל",
		detail: "פיתה מחיטה מלאה, גרגירי חומוס, פלפל אדום וטחינה.",
		ingredients: [
			{ foodId: 174916, grams: 64 },
			{ foodId: 173757, grams: 120 },
			{ foodId: 170108, grams: 75 },
			{ foodId: 170189, grams: 15 },
		],
		diets: allDiets,
	},
	{
		name: "תפוז וגרעיני דלעת",
		detail: "תפוז טרי לצד חופן קטן של גרעיני דלעת.",
		ingredients: [
			{ foodId: 169097, grams: 131 },
			{ foodId: 170557, grams: 20 },
		],
		diets: allDiets,
	},
	{
		name: "קערת טופו וקינואה",
		detail: "טופו קשה, קינואה, פלפל אדום ומיץ לימון.",
		ingredients: [
			{ foodId: 172475, grams: 120 },
			{ foodId: 168917, grams: 90 },
			{ foodId: 170108, grams: 75 },
			{ foodId: 167747, grams: 15 },
		],
		diets: allDiets,
	},
	{
		name: "ביצה, תרד ועגבנייה",
		detail: "ביצה קשה עם עלי תרד ועגבנייה טרייה.",
		ingredients: [
			{ foodId: 173424, grams: 100 },
			{ foodId: 168462, grams: 30 },
			{ foodId: 170457, grams: 123 },
		],
		diets: ["vegetarian", "pescatarian", "mixed"],
	},
	{
		name: "סלט סרדינים ופלפל אדום",
		detail: "סרדינים, פלפל אדום, חסה ומיץ לימון.",
		ingredients: [
			{ foodId: 175139, grams: 85 },
			{ foodId: 170108, grams: 75 },
			{ foodId: 169247, grams: 45 },
			{ foodId: 167747, grams: 15 },
		],
		diets: ["pescatarian", "mixed"],
	},
	{
		name: "בקר צלוי עם קינואה ופלפל",
		detail: "קציצת בקר צלויה, קינואה ופלפל אדום טרי.",
		ingredients: [
			{ foodId: 174032, grams: 100 },
			{ foodId: 168917, grams: 120 },
			{ foodId: 170108, grams: 75 },
		],
		diets: ["mixed"],
	},
];

export function mealIdeas(
	diet: Diet | undefined,
	remaining: number | null,
): Idea[] {
	if (diet === undefined && remaining === null) return [ideas[0], ideas[2]];
	const eligible = ideas.filter((idea) => idea.diets.includes(diet ?? "mixed"));
	const targetServing =
		remaining === null ? 4 : Math.min(7, Math.max(1.5, remaining));
	const sorted = eligible.sort(
		(a, b) =>
			Math.abs(totalIron(a.ingredients) - targetServing) -
			Math.abs(totalIron(b.ingredients) - targetServing),
	);
	const preference = sorted.find((idea) => idea.diets.length < allDiets.length);
	return preference && diet !== "vegan" && targetServing >= 3
		? [sorted[0], preference === sorted[0] ? sorted[1] : preference]
		: sorted.slice(0, 2);
}
