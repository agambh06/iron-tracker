import {
	ActionIcon,
	Button,
	Checkbox,
	Group,
	Paper,
	Progress,
	Stack,
	Text,
	Title,
} from "@mantine/core";
import {
	ArrowLeft,
	BowlFood,
	CalendarBlank,
	CaretDown,
	ChartLineUp,
	ForkKnife,
	Leaf,
	PencilSimple,
	Pill,
	Plus,
	Sparkle,
	Trash,
} from "@phosphor-icons/react";
import { foodById, foodSources, totalIron } from "../foods/catalog";
import { type Profile, recommendedIron } from "../profile/reference";
import { common, formatDay, formatNumber, formatTime } from "../shared";
import type { Day, Meal } from "../state/storage";
import { type Idea, mealIdeas } from "./recommendations";
import { dashboardStrings as s } from "./strings";

type Props = {
	day: Day;
	profile: Profile | null;
	onAdd: () => void;
	onEdit: (meal: Meal) => void;
	onDelete: (meal: Meal) => void;
	onProfile: () => void;
	onCheck: (checked: boolean) => void;
	onIdea: (idea: Idea) => void;
};

function DailyProgress({
	total,
	recommended,
	personalTarget,
	onProfile,
}: {
	total: number;
	recommended: number | null;
	personalTarget?: number;
	onProfile: () => void;
}) {
	const target = personalTarget ?? recommended;
	const percent = target ? Math.round((total / target) * 100) : 0;
	const remainder = target === null ? null : Math.max(0, target - total);
	return (
		<section className="progress-card" aria-labelledby="intake-heading">
			<div className="progress-art" aria-hidden="true" />
			<div className="progress-content">
				<Group gap="xs" className="intake-label">
					<span className="intake-icon">
						<ChartLineUp size={19} weight="bold" />
					</span>
					<Title order={2} id="intake-heading">
						{s.intake}
					</Title>
				</Group>
				<div className="intake-amount" aria-live="polite">
					<bdi>{formatNumber(total)}</bdi> <span>{common.mg}</span>
				</div>
				{target === null ? (
					<>
						<Progress
							aria-label={s.progress}
							className="intake-bar"
							value={0}
							size={9}
						/>
						<Text size="sm" className="target-copy">
							<strong>{s.recommended}</strong> · {s.unknownTarget}
						</Text>
						<Button
							className="configure-target"
							variant="subtle"
							onClick={onProfile}
							rightSection={<ArrowLeft size={16} />}
						>
							{s.configure}
						</Button>
					</>
				) : (
					<>
						<Group className="target-row" justify="space-between" gap={8}>
							<Text size="sm">
								{personalTarget ? s.personalTarget : s.recommended}{" "}
								<strong>
									<bdi>{formatNumber(target)}</bdi> {common.mg}
								</strong>
							</Text>
							<Text className="percentage" size="sm" dir="ltr">
								{percent}%
							</Text>
						</Group>
						<Progress
							aria-label={s.progress}
							className="intake-bar"
							value={Math.min(100, (total / target) * 100)}
							size={9}
						/>
						<Text size="sm" className="target-copy">
							{remainder === 0
								? s.reached
								: s.remaining(formatNumber(remainder ?? 0))}
							{personalTarget && recommended !== null ? (
								<span className="reference-inline">
									{" "}
									· {s.recommended} <bdi>{formatNumber(recommended)}</bdi>{" "}
									{common.mg}
								</span>
							) : null}
						</Text>
					</>
				)}
			</div>
		</section>
	);
}

function MealList({
	meals,
	onAdd,
	onEdit,
	onDelete,
}: Pick<Props, "onAdd" | "onEdit" | "onDelete"> & { meals: Meal[] }) {
	return (
		<Paper
			className="card meals-card"
			component="section"
			aria-labelledby="meals-heading"
		>
			<Group className="card-header" justify="space-between" wrap="nowrap">
				<Group gap="sm" wrap="nowrap">
					<span className="icon-tile">
						<ForkKnife size={21} />
					</span>
					<Title id="meals-heading" order={2}>
						{s.meals}
					</Title>
				</Group>
				<span className="meal-count">{s.mealCount(meals.length)}</span>
			</Group>
			{meals.length === 0 ? (
				<div className="empty-meals">
					<span className="empty-icon">
						<BowlFood size={32} weight="light" />
					</span>
					<Text fw={700} className="empty-title">
						{s.noMeals}
					</Text>
					<Text size="sm" className="muted">
						{s.emptyHelp}
					</Text>
					<Button
						variant="light"
						className="empty-action"
						leftSection={<Plus size={17} weight="bold" />}
						onClick={onAdd}
					>
						{s.firstMeal}
					</Button>
				</div>
			) : (
				<ul className="meal-list">
					{[...meals]
						.sort((a, b) => b.createdAt - a.createdAt)
						.map((meal) => (
							<li key={meal.id} className="meal-row">
								<span className="meal-row-icon">
									<BowlFood size={23} />
								</span>
								<div className="meal-row-info">
									<Text fw={700} dir="auto">
										{meal.name}
									</Text>
									<Text size="sm" className="muted">
										<bdi>{formatTime(meal.createdAt)}</bdi> ·{" "}
										{meal.ingredients
											.map((item) => foodById.get(item.foodId)?.name)
											.join(", ")}
									</Text>
								</div>
								<div className="meal-row-value">
									<Text fw={750}>
										<bdi>{formatNumber(totalIron(meal.ingredients))}</bdi>{" "}
										{common.mg}
									</Text>
									<Text size="xs" className="muted">
										{s.estimate}
									</Text>
								</div>
								<Group gap={4} wrap="nowrap" className="meal-actions">
									<ActionIcon
										aria-label={s.editMeal(meal.name)}
										title={s.editMeal(meal.name)}
										variant="subtle"
										size="lg"
										onClick={() => onEdit(meal)}
									>
										<PencilSimple size={19} />
									</ActionIcon>
									<ActionIcon
										aria-label={s.deleteMeal(meal.name)}
										title={s.deleteMeal(meal.name)}
										variant="subtle"
										size="lg"
										onClick={() => onDelete(meal)}
									>
										<Trash size={19} />
									</ActionIcon>
								</Group>
							</li>
						))}
				</ul>
			)}
		</Paper>
	);
}

function DietaryIdeas({
	ideas,
	remaining,
	onIdea,
}: {
	ideas: Idea[];
	remaining: number | null;
	onIdea: (idea: Idea) => void;
}) {
	return (
		<Paper
			className="card ideas-card"
			component="section"
			aria-labelledby="ideas-heading"
		>
			<Group gap="sm" wrap="nowrap">
				<span className="icon-tile sage">
					<Sparkle size={22} />
				</span>
				<Title order={2} id="ideas-heading">
					{s.recommendations}
				</Title>
			</Group>
			<Text size="sm" className="muted ideas-intro">
				{remaining === null
					? s.noTargetIdeas
					: remaining === 0
						? s.enough
						: s.targetIdeas}
			</Text>
			<ul className="idea-list">
				{ideas.map((idea) => (
					<li key={idea.name}>
						<button
							className="idea-button"
							type="button"
							onClick={() => onIdea(idea)}
							title={s.useIdea}
						>
							<span className="idea-info">
								<strong>{idea.name}</strong>
								<span>{idea.detail}</span>
							</span>
							<span className="idea-iron">
								<bdi>{formatNumber(totalIron(idea.ingredients))}</bdi>{" "}
								{common.mg}
							</span>
							<ArrowLeft size={17} className="idea-arrow" aria-hidden="true" />
						</button>
					</li>
				))}
			</ul>
		</Paper>
	);
}

function Absorption() {
	return (
		<Paper
			className="card absorption-card"
			component="section"
			aria-labelledby="absorption-heading"
		>
			<span className="icon-tile sage">
				<Leaf size={22} />
			</span>
			<div>
				<Title order={2} id="absorption-heading">
					{s.absorption}
				</Title>
				<Text size="sm" className="muted">
					{s.quickTip}
				</Text>
				<details>
					<summary>
						{s.readMore}
						<CaretDown size={14} weight="bold" />
					</summary>
					<ul>
						{s.absorptionNotes.map((note) => (
							<li key={note}>{note}</li>
						))}
					</ul>
					<a
						href={foodSources.nih}
						target="_blank"
						rel="noreferrer"
						lang="en"
						dir="ltr"
					>
						{common.nih}
					</a>
				</details>
			</div>
		</Paper>
	);
}

export function Dashboard(props: Props) {
	const { day, profile, onAdd, onEdit, onDelete, onProfile, onCheck, onIdea } =
		props;
	const recommended = profile ? recommendedIron(profile) : null;
	const target = profile?.personalTarget ?? recommended;
	const total = day.meals.reduce(
		(sum, meal) => sum + totalIron(meal.ingredients),
		0,
	);
	const remaining = target === null ? null : Math.max(0, target - total);
	return (
		<>
			<div className="dashboard-intro">
				<div>
					<div className="date-label">
						<CalendarBlank size={18} aria-hidden="true" />
						<time dateTime={day.date}>{formatDay(day.date)}</time>
					</div>
					<Title order={1} className="page-title">
						{s.title}
					</Title>
					<Text className="page-intro">{s.intro}</Text>
				</div>
				<Button
					size="md"
					className="primary-add"
					leftSection={<Plus size={19} weight="bold" />}
					onClick={onAdd}
				>
					{s.addMeal}
				</Button>
			</div>
			<DailyProgress
				total={total}
				recommended={recommended}
				personalTarget={profile?.personalTarget}
				onProfile={onProfile}
			/>
			<div className="dashboard-grid">
				<Stack gap="lg">
					<MealList
						meals={day.meals}
						onAdd={onAdd}
						onEdit={onEdit}
						onDelete={onDelete}
					/>
					<Paper
						className="card supplement-card"
						component="section"
						aria-labelledby="supplement-heading"
					>
						<Group gap="sm" wrap="nowrap">
							<span className="icon-tile">
								<Pill size={23} />
							</span>
							<div>
								<Title order={2} id="supplement-heading">
									{s.supplement}
								</Title>
								<Text size="sm" className="muted">
									{s.supplementNote}
								</Text>
							</div>
						</Group>
						{profile?.takesSupplement ? (
							<Checkbox
								className="supplement-check"
								label={s.taken}
								checked={day.supplemented}
								onChange={(event) => onCheck(event.currentTarget.checked)}
							/>
						) : (
							<Button
								size="compact-sm"
								variant="subtle"
								onClick={onProfile}
								rightSection={<ArrowLeft size={15} />}
							>
								{s.configureSupplement}
							</Button>
						)}
					</Paper>
				</Stack>
				<Stack gap="lg">
					<DietaryIdeas
						ideas={mealIdeas(profile?.diet, remaining)}
						remaining={remaining}
						onIdea={onIdea}
					/>
					<Absorption />
				</Stack>
			</div>
		</>
	);
}
