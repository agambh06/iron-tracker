export const foodSources = {
	usda: "https://fdc.nal.usda.gov/download-datasets/",
	nih: "https://ods.od.nih.gov/factsheets/iron-HealthProfessional/",
};

export type Food = {
	id: number;
	name: string;
	aliases: readonly string[];
	iron: number;
	serving: number;
	cup?: number;
	piece?: number;
};

// USDA FoodData Central SR Legacy, nutrient 1089 (mg per 100 g).
// Default servings are editable estimates. Cup and piece weights are for the specified preparation.
export const foods: readonly Food[] = [
	{
		id: 172421,
		name: "עדשים מבושלות",
		aliases: [
			"עדשים",
			"עדשים ירוקות",
			"עדשים שחורות",
			"lentils",
			"cooked lentils",
		],
		iron: 3.33,
		serving: 100,
		cup: 198,
	},
	{
		id: 173757,
		name: "גרגירי חומוס מבושלים",
		aliases: [
			"גרגרי חומוס",
			"גרגירי חומוס",
			"חומוס מבושל",
			"חומוס מבושל בגרגירים",
			"chickpeas",
		],
		iron: 2.89,
		serving: 100,
		cup: 164,
	},
	{
		id: 173800,
		name: "גרגירי חומוס משומרים",
		aliases: ["חומוס משומר", "חומוס מקופסה", "canned chickpeas"],
		iron: 1.07,
		serving: 100,
		cup: 164,
	},
	{
		id: 172454,
		name: "ממרח חומוס ביתי",
		aliases: ["חומוס", "ממרח חומוס", "חומוס ביתי", "hummus"],
		iron: 1.56,
		serving: 30,
		cup: 246,
	},
	{
		id: 174289,
		name: "ממרח חומוס קנוי",
		aliases: ["חומוס קנוי", "ממרח חומוס מסחרי"],
		iron: 2.54,
		serving: 30,
	},
	{
		id: 175194,
		name: "שעועית אדומה מבושלת",
		aliases: ["שעועית אדומה", "kidney beans"],
		iron: 2.94,
		serving: 100,
		cup: 177,
	},
	{
		id: 175203,
		name: "שעועית לבנה מבושלת",
		aliases: ["שעועית לבנה", "שעועית", "white beans"],
		iron: 3.7,
		serving: 100,
		cup: 179,
	},
	{
		id: 173735,
		name: "שעועית שחורה מבושלת",
		aliases: ["שעועית שחורה", "black beans"],
		iron: 2.1,
		serving: 100,
		cup: 172,
	},
	{
		id: 172475,
		name: "טופו קשה",
		aliases: ["טופו", "tofu", "firm tofu"],
		iron: 2.66,
		serving: 100,
	},
	{
		id: 168462,
		name: "תרד טרי",
		aliases: ["תרד", "עלי תרד", "spinach", "raw spinach"],
		iron: 2.71,
		serving: 30,
		cup: 30,
	},
	{
		id: 168463,
		name: "תרד מבושל",
		aliases: ["cooked spinach"],
		iron: 3.57,
		serving: 90,
		cup: 180,
	},
	{
		id: 170557,
		name: "גרעיני דלעת קלויים",
		aliases: ["זרעי דלעת", "גרעיני דלעת", "pumpkin seeds"],
		iron: 8.07,
		serving: 28,
		cup: 118,
	},
	{
		id: 170189,
		name: "טחינה גולמית משומשום קלוי",
		aliases: ["טחינה", "טחינה גולמית", "tahini"],
		iron: 8.95,
		serving: 15,
		cup: 240,
	},
	{
		id: 170150,
		name: "שומשום מלא",
		aliases: ["שומשום", "sesame seeds"],
		iron: 14.55,
		serving: 9,
		cup: 144,
	},
	{
		id: 170567,
		name: "שקדים",
		aliases: ["שקד", "almonds", "almond"],
		iron: 3.71,
		serving: 28,
		cup: 143,
		piece: 1.2,
	},
	{
		id: 170162,
		name: "קשיו",
		aliases: ["אגוזי קשיו", "cashews"],
		iron: 6.68,
		serving: 28,
		cup: 137,
	},
	{
		id: 168917,
		name: "קינואה מבושלת",
		aliases: ["קינואה", "quinoa"],
		iron: 1.49,
		serving: 90,
		cup: 185,
	},
	{
		id: 173904,
		name: "שיבולת שועל יבשה",
		aliases: ["שיבולת שועל", "קוואקר", "oats", "rolled oats"],
		iron: 4.25,
		serving: 40,
		cup: 81,
	},
	{
		id: 173905,
		name: "דייסת שיבולת שועל",
		aliases: ["דייסה", "שיבולת שועל מבושלת", "cooked oatmeal", "oatmeal"],
		iron: 0.9,
		serving: 120,
		cup: 234,
	},
	{
		id: 174916,
		name: "פיתה מחיטה מלאה",
		aliases: ["פיתה", "פיתה מלאה", "whole wheat pita", "pita"],
		iron: 3.06,
		serving: 64,
		piece: 64,
	},
	{
		id: 168935,
		name: "אורז לבן מבושל",
		aliases: ["אורז", "אורז לבן", "rice", "white rice"],
		iron: 0.2,
		serving: 150,
		cup: 158,
	},
	{
		id: 173424,
		name: "ביצה קשה",
		aliases: ["ביצה", "ביצים", "ביצים קשות", "boiled egg", "egg", "eggs"],
		iron: 1.19,
		serving: 50,
		piece: 50,
	},
	{
		id: 171477,
		name: "חזה עוף צלוי",
		aliases: ["חזה עוף", "עוף", "chicken", "chicken breast"],
		iron: 1.04,
		serving: 120,
	},
	{
		id: 174032,
		name: "בקר טחון צלוי",
		aliases: ["בקר טחון", "בשר טחון", "המבורגר", "ground beef", "beef patty"],
		iron: 2.6,
		serving: 100,
	},
	{
		id: 173709,
		name: "טונה במים",
		aliases: ["טונה", "טונה משומרת", "tuna", "canned tuna"],
		iron: 1.63,
		serving: 85,
		cup: 154,
	},
	{
		id: 175139,
		name: "סרדינים בשמן",
		aliases: ["סרדינים", "sardines"],
		iron: 2.92,
		serving: 85,
	},
	{
		id: 175168,
		name: "סלמון מבושל",
		aliases: ["סלמון", "salmon"],
		iron: 0.34,
		serving: 120,
	},
	{
		id: 170108,
		name: "פלפל אדום טרי",
		aliases: ["פלפל אדום", "גמבה", "פלפל", "red bell pepper", "red pepper"],
		iron: 0.43,
		serving: 75,
		cup: 149,
		piece: 119,
	},
	{
		id: 167747,
		name: "מיץ לימון",
		aliases: ["לימון", "lemon juice", "lemon"],
		iron: 0.08,
		serving: 15,
		cup: 244,
	},
	{
		id: 169097,
		name: "תפוז",
		aliases: ["תפוזים", "orange", "oranges"],
		iron: 0.1,
		serving: 131,
		piece: 131,
	},
	{
		id: 170457,
		name: "עגבנייה טרייה",
		aliases: ["עגבניה", "עגבנייה", "עגבניות", "tomato", "tomatoes"],
		iron: 0.27,
		serving: 123,
		cup: 180,
		piece: 123,
	},
	{
		id: 168409,
		name: "מלפפון עם קליפה",
		aliases: ["מלפפון", "מלפפונים", "cucumber"],
		iron: 0.28,
		serving: 100,
		cup: 104,
	},
	{
		id: 170379,
		name: "ברוקולי טרי",
		aliases: ["raw broccoli"],
		iron: 0.73,
		serving: 91,
		cup: 91,
	},
	{
		id: 169967,
		name: "ברוקולי מבושל",
		aliases: ["ברוקולי", "broccoli", "cooked broccoli"],
		iron: 0.67,
		serving: 80,
		cup: 156,
	},
	{
		id: 170393,
		name: "גזר טרי",
		aliases: ["גזר", "גזרים", "carrot", "carrots"],
		iron: 0.3,
		serving: 61,
		piece: 61,
	},
	{
		id: 170000,
		name: "בצל טרי",
		aliases: ["בצל", "בצל לבן", "onion"],
		iron: 0.21,
		serving: 50,
		cup: 160,
	},
	{
		id: 170438,
		name: "תפוח אדמה מבושל ללא קליפה",
		aliases: ["תפוח אדמה", "תפוחי אדמה", "potato", "boiled potato"],
		iron: 0.31,
		serving: 135,
	},
	{
		id: 171705,
		name: "אבוקדו",
		aliases: ["avocado"],
		iron: 0.55,
		serving: 75,
		cup: 150,
	},
	{
		id: 169247,
		name: "חסה רומית",
		aliases: ["חסה", "lettuce", "romaine lettuce"],
		iron: 0.97,
		serving: 45,
		cup: 47,
	},
	{
		id: 171688,
		name: "תפוח עם קליפה",
		aliases: ["תפוח", "תפוח עץ", "apple"],
		iron: 0.12,
		serving: 182,
		piece: 182,
	},
	{
		id: 173944,
		name: "בננה",
		aliases: ["בננות", "banana", "bananas"],
		iron: 0.26,
		serving: 118,
		piece: 118,
	},
	{
		id: 171284,
		name: "יוגורט טבעי מחלב מלא",
		aliases: ["יוגורט", "יוגורט טבעי", "yogurt"],
		iron: 0.05,
		serving: 150,
		cup: 245,
	},
	{
		id: 171413,
		name: "שמן זית",
		aliases: ["olive oil"],
		iron: 0.56,
		serving: 14,
		cup: 216,
	},
	{
		id: 170416,
		name: "פטרוזיליה טרייה",
		aliases: ["פטרוזיליה", "parsley"],
		iron: 6.2,
		serving: 4,
		cup: 60,
	},
];

export const foodById = new Map(foods.map((food) => [food.id, food]));

export type Ingredient = { foodId: number; grams: number };

export function ingredientIron({ foodId, grams }: Ingredient): number {
	return ((foodById.get(foodId)?.iron ?? 0) * grams) / 100;
}

export function totalIron(ingredients: readonly Ingredient[]): number {
	return ingredients.reduce((total, item) => total + ingredientIron(item), 0);
}

export function normalizeFoodText(text: string): string {
	return text
		.normalize("NFKC")
		.replace(/[\u0591-\u05bd\u05bf-\u05c7]/gu, "")
		.toLowerCase()
		.replace(/[’׳‘']/gu, "'")
		.replace(/[״“”]/gu, '"')
		.replace(/[־–—]/gu, "-")
		.replace(/(\d),(?=\d)/gu, "$1.")
		.replace(/⁄/gu, "/");
}
