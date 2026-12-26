import assert from "node:assert/strict";
import test from "node:test";
import { mealIdeas } from "../src/dashboard/recommendations";
import { ingredientIron, totalIron } from "../src/foods/catalog";
import { recognizeMeal, validIngredient } from "../src/foods/recognition";
import { type Profile, recommendedIron } from "../src/profile/reference";
import {
	localDate,
	nextMidnight,
	readDay,
	readJson,
	readProfile,
} from "../src/state/storage";

const profile: Profile = {
	age: 30,
	sex: "female",
	stage: "standard",
	diet: "mixed",
	takesSupplement: false,
};

test("uses NIH age, sex, life-stage and vegetarian dietary references", () => {
	const cases: [Partial<Profile>, number][] = [
		[{ age: 1 }, 7],
		[{ age: 4 }, 10],
		[{ age: 9 }, 8],
		[{ age: 14, sex: "male" }, 11],
		[{ age: 18 }, 15],
		[{ age: 19 }, 18],
		[{}, 18],
		[{ sex: "male" }, 8],
		[{ age: 50 }, 18],
		[{ age: 51 }, 8],
		[{ stage: "pregnancy" }, 27],
		[{ age: 18, stage: "lactation" }, 10],
		[{ stage: "lactation" }, 9],
		[{ stage: "lactation", age: 51 }, 8],
		[{ diet: "vegetarian" }, 32.4],
		[{ diet: "vegan", sex: "male" }, 14.4],
		[{ diet: "pescatarian", personalTarget: 32 }, 18],
	];
	for (const [changes, expected] of cases) {
		assert.equal(
			recommendedIron({ ...profile, ...changes }),
			expected,
			JSON.stringify(changes),
		);
	}
});

test("recognizes cooking states, quantities, Hebrew connectors and aliases", () => {
	assert.deepEqual(
		recognizeMeal("אכלתי 150 גרם עדשים מבושלות, חצי כוס תרד וכף טחינה"),
		{
			ingredients: [
				{ foodId: 172421, grams: 150 },
				{ foodId: 168462, grams: 15 },
				{ foodId: 170189, grams: 15 },
			],
			unknown: [],
		},
	);
	assert.deepEqual(recognizeMeal("תרד מבושל (70 גרם) ו-20 גרם גרעיני דלעת"), {
		ingredients: [
			{ foodId: 168463, grams: 70 },
			{ foodId: 170557, grams: 20 },
		],
		unknown: [],
	});
	assert.deepEqual(recognizeMeal("1½ cups chickpeas with 2 eggs").ingredients, [
		{ foodId: 173757, grams: 246 },
		{ foodId: 173424, grams: 100 },
	]);
});

test("reports unsupported food and flags quantities that need manual entry", () => {
	const result = recognizeMeal("100 גרם עדשים, 2 כוסות עוף, רוטב סודי");
	assert.deepEqual(result.unknown, ["רוטב סודי"]);
	assert.deepEqual(result.ingredients, [
		{ foodId: 172421, grams: 100 },
		{ foodId: 171477, grams: "" },
	]);
	assert.equal(validIngredient(result.ingredients[1]), false);
	assert.deepEqual(recognizeMeal("עדשים (-40 גרם)").ingredients, [
		{ foodId: 172421, grams: "" },
	]);
	assert.equal(ingredientIron({ foodId: 172421, grams: 100 }), 3.33);
	assert.ok(
		Math.abs(
			totalIron([
				{ foodId: 172421, grams: 150 },
				{ foodId: 170189, grams: 15 },
			]) - 6.3375,
		) < 0.00001,
	);
});

test("changes recommendations with the gap and respects a vegan preference", () => {
	const smallGap = mealIdeas("vegan", 1);
	const largeGap = mealIdeas("vegan", 8);
	assert.notEqual(smallGap[0].name, largeGap[0].name);
	assert.ok(
		[...smallGap, ...largeGap].every((idea) => idea.diets.includes("vegan")),
	);
	assert.ok(
		totalIron(smallGap[0].ingredients) < totalIron(largeGap[0].ingredients),
	);
});

test("retains current-day meals and supplement status, then resets both at local midnight", () => {
	const before = new Date(2026, 11, 18, 23, 59, 59, 900);
	const after = new Date(2026, 11, 19);
	assert.equal(localDate(before), "2026-12-18");
	assert.equal(nextMidnight(before), 100);
	const day = {
		date: localDate(before),
		supplemented: true,
		meals: [
			{
				id: "a",
				createdAt: before.getTime(),
				name: "עדשים",
				ingredients: [{ foodId: 172421, grams: 100 }],
			},
		],
	};
	assert.deepEqual(
		readDay(readJson(JSON.stringify(day)), localDate(before)),
		day,
	);
	assert.deepEqual(readDay(day, localDate(after)), {
		date: "2026-12-19",
		meals: [],
		supplemented: false,
	});
	const storedProfile = readProfile(
		readJson(
			JSON.stringify({
				...profile,
				weight: 65,
				personalTarget: 15,
				takesSupplement: true,
			}),
		),
	);
	assert.equal(storedProfile?.personalTarget, 15);
	assert.equal(storedProfile?.takesSupplement, true);
	assert.equal(readProfile(readJson("{")), null);
});
