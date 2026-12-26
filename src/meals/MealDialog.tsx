import {
	ActionIcon,
	Alert,
	Button,
	Group,
	Modal,
	NumberInput,
	SegmentedControl,
	Select,
	Stack,
	Text,
	Textarea,
	TextInput,
	Title,
} from "@mantine/core";
import {
	MagnifyingGlass,
	PencilSimple,
	Sparkle,
	X,
} from "@phosphor-icons/react";
import { type FormEvent, useState } from "react";
import type { Idea } from "../dashboard/recommendations";
import {
	foodById,
	foods,
	type Ingredient,
	ingredientIron,
	normalizeFoodText,
	totalIron,
} from "../foods/catalog";
import {
	type RecognizedIngredient,
	recognizeMeal,
	validIngredient,
} from "../foods/recognition";
import { common, formatNumber } from "../shared";
import type { Meal } from "../state/storage";
import { mealStrings as s } from "./strings";

type DraftRow = RecognizedIngredient & { key: string; recognized?: boolean };
type Props = {
	meal?: Meal;
	idea?: Idea;
	onClose: () => void;
	onSave: (meal: Meal) => void;
};
const foodOptions = foods.map((food) => ({
	value: String(food.id),
	label: food.name,
}));
const searchTerms = new Map(
	foods.map((food) => [
		String(food.id),
		normalizeFoodText([food.name, ...food.aliases].join(" ")),
	]),
);
const makeRow = (item: RecognizedIngredient, recognized = false): DraftRow => ({
	...item,
	recognized,
	key: crypto.randomUUID(),
});

function IngredientLine({
	row,
	onChange,
	onRemove,
}: {
	row: DraftRow;
	onChange: (value: number | "") => void;
	onRemove: () => void;
}) {
	const food = foodById.get(row.foodId);
	if (!food) return null;
	return (
		<li className="ingredient-row">
			<div className="ingredient-name">
				<Text fw={650} size="sm">
					{food.name}
				</Text>
				<a
					href={`https://fdc.nal.usda.gov/food-details/${food.id}/nutrients`}
					target="_blank"
					rel="noreferrer"
					aria-label={s.sourceFor(food.name)}
				>
					{s.reference(formatNumber(food.iron))}
				</a>
			</div>
			<NumberInput
				min={0.1}
				max={10000}
				clampBehavior="none"
				hideControls
				decimalScale={2}
				size="sm"
				aria-label={s.gramsFor(food.name)}
				value={row.grams}
				onChange={(value) => onChange(typeof value === "number" ? value : "")}
			/>
			<Text size="sm" fw={650} className="ingredient-iron">
				{validIngredient(row) ? (
					<>
						<bdi>{formatNumber(ingredientIron(row))}</bdi> {common.mg}
					</>
				) : (
					"–"
				)}
			</Text>
			<ActionIcon
				variant="subtle"
				color="terra"
				size="lg"
				onClick={onRemove}
				aria-label={s.removeFor(food.name)}
			>
				<X size={16} />
			</ActionIcon>
		</li>
	);
}

export function MealDialog({ meal, idea, onClose, onSave }: Props) {
	const [mode, setMode] = useState(meal || idea ? "manual" : "natural");
	const [name, setName] = useState(meal?.name ?? idea?.name ?? "");
	const [description, setDescription] = useState("");
	const [search, setSearch] = useState("");
	const [lastParsed, setLastParsed] = useState("");
	const [recognition, setRecognition] = useState<ReturnType<
		typeof recognizeMeal
	> | null>(null);
	const [rows, setRows] = useState<DraftRow[]>(() =>
		(meal?.ingredients ?? idea?.ingredients ?? []).map((item) => makeRow(item)),
	);
	const [error, setError] = useState("");
	const validItems = rows.filter(validIngredient);

	function identify() {
		const result = recognizeMeal(description);
		setRows((previous) => [
			...result.ingredients.map((item) => makeRow(item, true)),
			...previous.filter((row) => !row.recognized),
		]);
		setRecognition(result);
		setLastParsed(description.trim());
		setError("");
	}

	function addFood(value: string | null) {
		const food = foodById.get(Number(value));
		if (!food) return;
		const row = makeRow({ foodId: food.id, grams: food.serving });
		setRows((previous) => [...previous, row]);
		setSearch("");
		setError("");
	}

	function save(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (
			mode === "natural" &&
			description.trim() &&
			description.trim() !== lastParsed
		) {
			setError(s.needsRecognition);
			return;
		}
		if (rows.length === 0 || validItems.length !== rows.length) {
			setError(rows.length === 0 ? s.empty : s.quantityMissing);
			return;
		}
		const ingredients: Ingredient[] = validItems.map(({ foodId, grams }) => ({
			foodId,
			grams,
		}));
		const generatedName = ingredients
			.slice(0, 2)
			.map((item) => foodById.get(item.foodId)?.name)
			.join(" + ");
		onSave({
			id: meal?.id ?? crypto.randomUUID(),
			name: name.trim() || generatedName,
			createdAt: meal?.createdAt ?? Date.now(),
			ingredients,
		});
	}

	return (
		<Modal
			opened
			onClose={onClose}
			title={meal ? s.edit : s.add}
			size="lg"
			radius="lg"
			centered
			closeButtonProps={{ "aria-label": common.close }}
			classNames={{ title: "dialog-title", body: "dialog-body" }}
		>
			<form onSubmit={save} noValidate>
				<Stack gap="md">
					<TextInput
						label={s.name}
						placeholder={s.namePlaceholder}
						value={name}
						maxLength={100}
						onChange={(event) => setName(event.currentTarget.value)}
					/>
					<SegmentedControl
						fullWidth
						aria-label={s.mode}
						color="terra"
						className="meal-tabs"
						value={mode}
						onChange={(value) => {
							setMode(value);
							setError("");
						}}
						data={[
							{
								value: "natural",
								label: (
									<Group gap={6} justify="center">
										<Sparkle size={17} />
										{s.describe}
									</Group>
								),
							},
							{
								value: "manual",
								label: (
									<Group gap={6} justify="center">
										<PencilSimple size={17} />
										{s.manual}
									</Group>
								),
							},
						]}
					/>
					{mode === "natural" && (
						<Stack gap="xs">
							<Textarea
								label={s.description}
								description={s.descriptionHelp}
								placeholder={s.descriptionPlaceholder}
								value={description}
								maxLength={700}
								minRows={2}
								onChange={(event) => setDescription(event.currentTarget.value)}
							/>
							<Button
								variant="light"
								className="identify-button"
								leftSection={<Sparkle size={16} />}
								disabled={!description.trim()}
								onClick={identify}
							>
								{s.identify}
							</Button>
						</Stack>
					)}
					{recognition &&
						(!recognition.ingredients.length ||
							recognition.unknown.length > 0) && (
							<Alert color="yellow" role="status">
								{recognition.ingredients.length ? s.unknown : s.noRecognition}
								{recognition.unknown.length > 0 && (
									<Text mt={5} size="sm" fw={600} dir="auto">
										{recognition.unknown.join(" · ")}
									</Text>
								)}
							</Alert>
						)}
					<Select
						searchable
						value={null}
						searchValue={search}
						onSearchChange={setSearch}
						onChange={addFood}
						data={foodOptions}
						label={s.manualSearch}
						placeholder={s.searchPlaceholder}
						nothingFoundMessage={s.noResult}
						leftSection={<MagnifyingGlass size={17} />}
						limit={12}
						filter={({ options, search: query, limit }) => {
							const terms = normalizeFoodText(query.trim()).split(/\s+/u);
							return options
								.filter(
									(option) =>
										"value" in option &&
										terms.every((term) =>
											searchTerms.get(option.value)?.includes(term),
										),
								)
								.slice(0, limit);
						}}
					/>
					{rows.length > 0 && (
						<section aria-labelledby="ingredient-heading">
							<Title
								order={3}
								id="ingredient-heading"
								className="ingredients-title"
							>
								{s.ingredients}
							</Title>
							<Text size="sm" className="muted">
								{s.verify}
							</Text>
							<ul className="ingredients">
								{rows.map((row) => (
									<IngredientLine
										key={row.key}
										row={row}
										onChange={(grams) => {
											setError("");
											setRows((previous) =>
												previous.map((item) =>
													item.key === row.key ? { ...item, grams } : item,
												),
											);
										}}
										onRemove={() =>
											setRows((previous) =>
												previous.filter((item) => item.key !== row.key),
											)
										}
									/>
								))}
							</ul>
						</section>
					)}
					{error && (
						<Alert color="red" role="alert">
							{error}
						</Alert>
					)}
					<Group
						className="dialog-total"
						justify="space-between"
						aria-live="polite"
					>
						<Text fw={650}>{s.total}</Text>
						<Text fw={750}>
							<bdi>{formatNumber(totalIron(validItems))}</bdi> {common.mg}
						</Text>
					</Group>
					<Group justify="flex-end">
						<Button variant="subtle" onClick={onClose}>
							{common.cancel}
						</Button>
						<Button type="submit">{s.save}</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	);
}
