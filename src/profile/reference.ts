export type Sex = "female" | "male";
export type Stage = "standard" | "pregnancy" | "lactation";
export type Diet = "mixed" | "pescatarian" | "vegetarian" | "vegan";

export type Profile = {
	age: number;
	sex: Sex;
	stage: Stage;
	diet: Diet;
	weight?: number;
	personalTarget?: number;
	takesSupplement: boolean;
};

export const dietOptions: readonly Diet[] = [
	"mixed",
	"pescatarian",
	"vegetarian",
	"vegan",
];

export function supportsLifeStage(age: number, sex: Sex): boolean {
	return sex === "female" && age >= 14 && age <= 50;
}

// National Academies DRI, as published in NIH ODS Iron, Table 1.
export function recommendedIron(profile: Profile): number {
	const { age, sex, diet, stage } = profile;
	let reference = 8;
	if (age <= 3) reference = 7;
	else if (age <= 8) reference = 10;
	else if (supportsLifeStage(age, sex) && stage === "pregnancy") reference = 27;
	else if (supportsLifeStage(age, sex) && stage === "lactation")
		reference = age <= 18 ? 10 : 9;
	else if (age >= 14 && age <= 18) reference = sex === "female" ? 15 : 11;
	else if (age >= 19 && age <= 50 && sex === "female") reference = 18;
	const plantOnlyIron = diet === "vegetarian" || diet === "vegan";
	return plantOnlyIron ? Math.round(reference * 18) / 10 : reference;
}
