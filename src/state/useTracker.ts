import { useEffect, useState } from "react";
import type { Profile } from "../profile/reference";
import {
	type Day,
	dayKey,
	localDate,
	nextMidnight,
	profileKey,
	readDay,
	readJson,
	readProfile,
} from "./storage";

function load() {
	const date = localDate();
	try {
		return {
			profile: readProfile(readJson(localStorage.getItem(profileKey))),
			day: readDay(readJson(localStorage.getItem(dayKey)), date),
			unavailable: false,
		};
	} catch {
		return { profile: null, day: readDay(null, date), unavailable: true };
	}
}

export function useTracker() {
	const [initial] = useState(load);
	const [profile, setProfile] = useState(initial.profile);
	const [day, setDay] = useState(initial.day);
	const [unavailable, setUnavailable] = useState(initial.unavailable);

	function saveProfile(next: Profile) {
		try {
			localStorage.setItem(profileKey, JSON.stringify(next));
		} catch {
			setUnavailable(true);
		}
		setProfile(next);
	}

	function changeDay(expectedDate: string, update: (current: Day) => Day) {
		const date = localDate();
		if (expectedDate !== date) return false;
		let next = update(day.date === date ? day : readDay(null, date));
		try {
			if (!unavailable)
				next = update(readDay(readJson(localStorage.getItem(dayKey)), date));
			localStorage.setItem(dayKey, JSON.stringify(next));
		} catch {
			setUnavailable(true);
		}
		setDay(next);
		return true;
	}

	useEffect(() => {
		let midnight: number;
		function syncDate() {
			const date = localDate();
			try {
				const raw = readJson(localStorage.getItem(dayKey));
				const current = readDay(raw, date);
				if (
					raw !== null &&
					typeof raw === "object" &&
					(!("date" in raw) || raw.date !== date)
				) {
					localStorage.removeItem(dayKey);
				}
				setDay((previous) => (previous.date === date ? previous : current));
			} catch {
				setUnavailable(true);
				setDay((previous) =>
					previous.date === date ? previous : readDay(null, date),
				);
			}
		}
		function schedule() {
			syncDate();
			window.clearTimeout(midnight);
			midnight = window.setTimeout(schedule, nextMidnight() + 25);
		}
		function onStorage(event: StorageEvent) {
			if (event.storageArea !== window.localStorage) return;
			if (event.key === profileKey || event.key === null)
				setProfile(readProfile(readJson(event.newValue)));
			if (event.key === dayKey || event.key === null)
				setDay(readDay(readJson(event.newValue), localDate()));
		}
		schedule();
		const checkClock = window.setInterval(syncDate, 30_000);
		window.addEventListener("focus", schedule);
		document.addEventListener("visibilitychange", schedule);
		window.addEventListener("storage", onStorage);
		return () => {
			window.clearTimeout(midnight);
			window.clearInterval(checkClock);
			window.removeEventListener("focus", schedule);
			document.removeEventListener("visibilitychange", schedule);
			window.removeEventListener("storage", onStorage);
		};
	}, []);

	return { profile, day, unavailable, saveProfile, changeDay };
}
