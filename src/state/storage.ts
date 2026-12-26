import { foodById, type Ingredient } from "../foods/catalog";
import { type Diet, dietOptions, type Profile } from "../profile/reference";

export type Meal = {
	id: string;
	name: string;
	createdAt: number;
	ingredients: Ingredient[];
};
export type Day = { date: string; meals: Meal[]; supplemented: boolean };

export const profileKey = "iron-tracker.profile.v1";
export const dayKey = "iron-tracker.today.v1";

export function localDate(now = new Date()): string {
	return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
		.map((part) => String(part).padStart(2, "0"))
		.join("-");
}

export function nextMidnight(now = new Date()): number {
	return (
		new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() -
		now.getTime()
	);
}

const record = (value: unknown): value is Record<string, unknown> =>
	value !== null && typeof value === "object" && !Array.isArray(value);

const inRange = (value: unknown, min: number, max: number): value is number =>
	typeof value === "number" &&
	Number.isFinite(value) &&
	value >= min &&
	value <= max;

export function readJson(text: string | null): unknown {
	try {
		return text === null ? null : JSON.parse(text);
	} catch {
		return null;
	}
}

export function readProfile(raw: unknown): Profile | null {
	if (
		!record(raw) ||
		!inRange(raw.age, 1, 120) ||
		!Number.isInteger(raw.age) ||
		(raw.sex !== "female" && raw.sex !== "male") ||
		!dietOptions.includes(raw.diet as Diet)
	)
		return null;
	const { age, sex } = raw;
	const stage =
		raw.stage === "pregnancy" || raw.stage === "lactation"
			? raw.stage
			: "standard";
	return {
		age,
		sex,
		stage,
		diet: raw.diet as Diet,
		weight: inRange(raw.weight, 0.1, 500) ? raw.weight : undefined,
		personalTarget: inRange(raw.personalTarget, 0.1, 1000)
			? raw.personalTarget
			: undefined,
		takesSupplement: raw.takesSupplement === true,
	};
}

function readMeal(raw: unknown): Meal | null {
	if (
		!record(raw) ||
		typeof raw.id !== "string" ||
		typeof raw.name !== "string" ||
		!inRange(raw.createdAt, 0, 8.64e15) ||
		!Array.isArray(raw.ingredients)
	)
		return null;
	const ingredients = raw.ingredients.flatMap((item: unknown) => {
		if (
			!record(item) ||
			!inRange(item.grams, 0.1, 10000) ||
			typeof item.foodId !== "number" ||
			!foodById.has(item.foodId)
		)
			return [];
		return [{ foodId: item.foodId, grams: item.grams }];
	});
	return ingredients.length
		? { id: raw.id, name: raw.name, createdAt: raw.createdAt, ingredients }
		: null;
}

export function readDay(raw: unknown, date: string): Day {
	if (!record(raw) || raw.date !== date || !Array.isArray(raw.meals)) {
		return { date, meals: [], supplemented: false };
	}
	return {
		date,
		meals: raw.meals
			.map(readMeal)
			.filter((meal): meal is Meal => meal !== null),
		supplemented: raw.supplemented === true,
	};
}
