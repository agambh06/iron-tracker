import { Alert, Button, Group, Modal, Text } from "@mantine/core";
import { ChartBar, Drop, UserCircle } from "@phosphor-icons/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { Dashboard } from "./dashboard/Dashboard";
import type { Idea } from "./dashboard/recommendations";
import { dashboardStrings } from "./dashboard/strings";
import { foodSources } from "./foods/catalog";
import { profileStrings } from "./profile/strings";
import { common } from "./shared";
import type { Meal } from "./state/storage";
import { useTracker } from "./state/useTracker";

type Overlay = { date: string; meal?: Meal; idea?: Idea; remove?: Meal };
const ProfileScreen = lazy(() =>
	import("./profile/ProfileScreen").then((module) => ({
		default: module.ProfileScreen,
	})),
);
const MealDialog = lazy(() =>
	import("./meals/MealDialog").then((module) => ({
		default: module.MealDialog,
	})),
);
const screenFromHash = () =>
	window.location.hash === "#profile" ? "profile" : "dashboard";

export function App() {
	const { day, profile, unavailable, saveProfile, changeDay } = useTracker();
	const [screen, setScreen] = useState(screenFromHash);
	const [overlay, setOverlay] = useState<Overlay | null>(null);
	const [notice, setNotice] = useState("");
	const activeOverlay = overlay?.date === day.date ? overlay : null;

	useEffect(() => {
		function navigate() {
			setScreen(screenFromHash());
			setOverlay(null);
			window.scrollTo({ top: 0 });
		}
		window.addEventListener("hashchange", navigate);
		return () => window.removeEventListener("hashchange", navigate);
	}, []);

	useEffect(() => {
		if (!notice) return;
		const timeout = window.setTimeout(() => setNotice(""), 4000);
		return () => window.clearTimeout(timeout);
	}, [notice]);

	function storeMeal(meal: Meal) {
		if (!activeOverlay) return;
		const existing = activeOverlay.meal;
		const changed = changeDay(activeOverlay.date, (current) => ({
			...current,
			meals: existing
				? current.meals.map((item) => (item.id === meal.id ? meal : item))
				: [...current.meals, meal],
		}));
		setOverlay(null);
		setNotice(changed ? dashboardStrings.mealSaved : common.newDay);
	}

	function removeMeal(meal: Meal) {
		if (!activeOverlay) return;
		const changed = changeDay(activeOverlay.date, (current) => ({
			...current,
			meals: current.meals.filter((item) => item.id !== meal.id),
		}));
		setOverlay(null);
		setNotice(changed ? dashboardStrings.mealDeleted : common.newDay);
	}

	function showScreen(next: "dashboard" | "profile") {
		window.location.hash = next === "profile" ? "profile" : "today";
	}

	return (
		<>
			<header className="site-header">
				<div className="shell header-content">
					<a href="#today" className="brand" aria-label={common.brand}>
						<span className="brand-mark">
							<Drop size={24} weight="regular" />
						</span>
						<span lang="en" dir="ltr">
							{common.brand}
						</span>
					</a>
					<nav className="site-nav" aria-label={common.brand}>
						<a
							href="#today"
							aria-current={screen === "dashboard" ? "page" : undefined}
						>
							<ChartBar
								size={20}
								weight={screen === "dashboard" ? "fill" : "regular"}
							/>
							{common.dashboard}
						</a>
						<a
							href="#profile"
							aria-current={screen === "profile" ? "page" : undefined}
						>
							<UserCircle size={21} />
							{common.profile}
						</a>
					</nav>
				</div>
			</header>
			<main className="shell main-content">
				{unavailable && (
					<Alert mb="md" color="red" role="alert">
						{common.storageError}
					</Alert>
				)}
				{screen === "dashboard" ? (
					<Dashboard
						day={day}
						profile={profile}
						onAdd={() => setOverlay({ date: day.date })}
						onEdit={(meal) => setOverlay({ date: day.date, meal })}
						onDelete={(remove) => setOverlay({ date: day.date, remove })}
						onIdea={(idea) => setOverlay({ date: day.date, idea })}
						onProfile={() => showScreen("profile")}
						onCheck={(supplemented) => {
							if (
								!changeDay(day.date, (current) => ({
									...current,
									supplemented,
								}))
							)
								setNotice(common.newDay);
						}}
					/>
				) : (
					<Suspense fallback={<Text role="status">{common.loading}</Text>}>
						<ProfileScreen
							profile={profile}
							onBack={() => showScreen("dashboard")}
							onSave={(next) => {
								saveProfile(next);
								setNotice(profileStrings.saved);
								showScreen("dashboard");
							}}
						/>
					</Suspense>
				)}
				<footer className="site-footer">
					<Text size="sm">{common.footer}</Text>
					<Group gap="sm">
						<a
							href={foodSources.usda}
							target="_blank"
							rel="noreferrer"
							lang="en"
							dir="ltr"
						>
							{common.usda}
						</a>
						<span aria-hidden="true">·</span>
						<a
							href={foodSources.nih}
							target="_blank"
							rel="noreferrer"
							lang="en"
							dir="ltr"
						>
							{common.nih}
						</a>
					</Group>
				</footer>
			</main>
			{activeOverlay && !activeOverlay.remove && (
				<Suspense fallback={null}>
					<MealDialog
						meal={activeOverlay.meal}
						idea={activeOverlay.idea}
						onClose={() => setOverlay(null)}
						onSave={storeMeal}
					/>
				</Suspense>
			)}
			{activeOverlay?.remove && (
				<Modal
					opened
					onClose={() => setOverlay(null)}
					radius="lg"
					centered
					size="sm"
					title={dashboardStrings.deleteTitle}
					closeButtonProps={{ "aria-label": common.close }}
					classNames={{ title: "dialog-title" }}
				>
					<Text>
						{dashboardStrings.deleteMessage(activeOverlay.remove.name)}
					</Text>
					<Group justify="flex-end" mt="lg">
						<Button
							variant="subtle"
							onClick={() => setOverlay(null)}
							data-autofocus
						>
							{common.cancel}
						</Button>
						<Button
							onClick={() => {
								if (activeOverlay.remove) removeMeal(activeOverlay.remove);
							}}
						>
							{common.remove}
						</Button>
					</Group>
				</Modal>
			)}
			<div className="notice-region" role="status">
				{notice && <div className="notice">{notice}</div>}
			</div>
		</>
	);
}
