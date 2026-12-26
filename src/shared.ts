export const common = {
	brand: "Iron Tracker",
	dashboard: "היום שלי",
	profile: "הגדרות פרופיל",
	mg: "מ״ג",
	grams: "גרם",
	cancel: "ביטול",
	save: "שמירה",
	remove: "מחיקה",
	close: "סגירה",
	loading: "בטעינה…",
	usda: "USDA FoodData Central",
	nih: "NIH Office of Dietary Supplements",
	storageError:
		"שמירה מקומית אינה זמינה בדפדפן זה. שינויים עשויים להימחק ברענון.",
	newDay: "התחיל יום חדש. אפשר להוסיף ארוחה ליומן של היום.",
	footer: "ערכי הברזל הם אומדנים. הנתונים נשמרים בדפדפן הזה.",
};

const numbers = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 });
export const formatNumber = (value: number) => numbers.format(value);

const dateLabel = new Intl.DateTimeFormat("he-IL", {
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
});
export function formatDay(date: string): string {
	const [year, month, day] = date.split("-").map(Number);
	return dateLabel.format(new Date(year, month - 1, day));
}

const timeLabel = new Intl.DateTimeFormat("he-IL", {
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
});
export const formatTime = (time: number) => timeLabel.format(time);
