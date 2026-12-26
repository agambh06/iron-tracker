import {
	Alert,
	Button,
	Group,
	NumberInput,
	Paper,
	Select,
	SimpleGrid,
	Stack,
	Switch,
	Text,
	Title,
} from "@mantine/core";
import {
	ArrowRight,
	FloppyDisk,
	Target,
	UserCircle,
} from "@phosphor-icons/react";
import { type FormEvent, useState } from "react";
import { foodSources } from "../foods/catalog";
import { common, formatNumber } from "../shared";
import {
	dietOptions,
	type Profile,
	recommendedIron,
	type Sex,
	type Stage,
	supportsLifeStage,
} from "./reference";
import { profileStrings as s } from "./strings";

type Props = {
	profile: Profile | null;
	onSave: (profile: Profile) => void;
	onBack: () => void;
};
const minAge = 1;
const maxAge = 120;
const optionalNumber = (value: string | number, max: number) =>
	typeof value === "number" && value >= 0.1 && value <= max;

export function ProfileScreen({ profile, onSave, onBack }: Props) {
	const [age, setAge] = useState<string | number>(profile?.age ?? "");
	const [sex, setSex] = useState<Sex | null>(profile?.sex ?? null);
	const [stage, setStage] = useState<Stage>(profile?.stage ?? "standard");
	const [diet, setDiet] = useState(profile?.diet ?? "mixed");
	const [weight, setWeight] = useState<string | number>(profile?.weight ?? "");
	const [target, setTarget] = useState<string | number>(
		profile?.personalTarget ?? "",
	);
	const [supplement, setSupplement] = useState(
		profile?.takesSupplement ?? false,
	);
	const [attemptedSave, setAttemptedSave] = useState(false);
	const canSetStage =
		typeof age === "number" && sex !== null && supportsLifeStage(age, sex);
	const base =
		typeof age === "number" &&
		Number.isInteger(age) &&
		age >= minAge &&
		age <= maxAge &&
		sex
			? {
					age,
					sex,
					stage: canSetStage ? stage : ("standard" as const),
					diet,
					takesSupplement: supplement,
				}
			: null;
	const reference = base === null ? null : recommendedIron(base);
	const validOptionalFields =
		(weight === "" || optionalNumber(weight, 500)) &&
		(target === "" || optionalNumber(target, 1000));

	function save(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!base || !validOptionalFields) {
			setAttemptedSave(true);
			return;
		}
		onSave({
			...base,
			weight: typeof weight === "number" ? weight : undefined,
			personalTarget: typeof target === "number" ? target : undefined,
		});
	}

	return (
		<div className="profile-page">
			<Button
				variant="subtle"
				className="back-link"
				leftSection={<ArrowRight size={17} />}
				onClick={onBack}
			>
				{common.dashboard}
			</Button>
			<Title order={1} className="page-title">
				{s.title}
			</Title>
			<Text className="page-intro">{s.intro}</Text>
			<form onSubmit={save} noValidate>
				<Stack gap="lg">
					<Paper
						className="card profile-card"
						component="section"
						aria-labelledby="personal-heading"
					>
						<Group className="form-heading" gap="sm">
							<span className="icon-tile">
								<UserCircle size={22} />
							</span>
							<Title order={2} id="personal-heading">
								{s.personal}
							</Title>
						</Group>
						<SimpleGrid cols={{ base: 1, xs: 2 }} spacing="lg">
							<NumberInput
								label={s.age}
								placeholder={s.agePlaceholder}
								value={age}
								onChange={setAge}
								min={minAge}
								max={maxAge}
								allowDecimal={false}
								clampBehavior="none"
								hideControls
								required
							/>
							<Select
								label={s.sex}
								placeholder={s.sexPlaceholder}
								value={sex}
								onChange={(value) => {
									setSex(value === "female" || value === "male" ? value : null);
									setStage("standard");
								}}
								data={Object.entries(s.sexOptions).map(([value, label]) => ({
									value,
									label,
								}))}
								allowDeselect={false}
								required
							/>
							{canSetStage && (
								<Select
									label={s.stage}
									value={stage}
									onChange={(value) =>
										setStage(
											value === "pregnancy" || value === "lactation"
												? value
												: "standard",
										)
									}
									data={Object.entries(s.stages).map(([value, label]) => ({
										value,
										label,
									}))}
									allowDeselect={false}
								/>
							)}
							<Select
								label={s.diet}
								value={diet}
								onChange={(value) =>
									setDiet(
										dietOptions.find((option) => option === value) ?? "mixed",
									)
								}
								data={dietOptions.map((value) => ({
									value,
									label: s.diets[value],
								}))}
								allowDeselect={false}
							/>
							<NumberInput
								label={s.weight}
								description={s.weightNote}
								value={weight}
								onChange={setWeight}
								min={0.1}
								max={500}
								decimalScale={1}
								clampBehavior="none"
								hideControls
							/>
						</SimpleGrid>
					</Paper>
					<Paper
						className="card profile-card"
						component="section"
						aria-labelledby="target-heading"
					>
						<Group className="form-heading" gap="sm">
							<span className="icon-tile">
								<Target size={22} />
							</span>
							<Title order={2} id="target-heading">
								{s.targetTitle}
							</Title>
						</Group>
						<div className="reference-panel" aria-live="polite">
							<Text fw={650}>{s.reference}</Text>
							<Text>
								{reference === null ? (
									s.missingReference
								) : (
									<>
										<bdi>{formatNumber(reference)}</bdi> {common.mg}
									</>
								)}
							</Text>
							{(diet === "vegetarian" || diet === "vegan") &&
								reference !== null && (
									<Text size="sm">{s.vegetarianFactor}</Text>
								)}
							<a
								href={foodSources.nih}
								target="_blank"
								rel="noreferrer"
								lang="en"
								dir="ltr"
							>
								{common.nih}
							</a>
						</div>
						<Stack gap="lg">
							<NumberInput
								label={s.personalTarget}
								description={s.targetDescription}
								value={target}
								onChange={setTarget}
								min={0.1}
								max={1000}
								decimalScale={2}
								clampBehavior="none"
								hideControls
							/>
							<Switch
								label={s.supplement}
								size="md"
								checked={supplement}
								onChange={(event) => setSupplement(event.currentTarget.checked)}
							/>
						</Stack>
					</Paper>
					{attemptedSave && (!base || !validOptionalFields) && (
						<Alert color="red" role="alert">
							{s.invalid}
						</Alert>
					)}
					<Group>
						<Button
							type="submit"
							size="md"
							leftSection={<FloppyDisk size={19} />}
						>
							{s.save}
						</Button>
						<Button variant="subtle" type="button" size="md" onClick={onBack}>
							{common.cancel}
						</Button>
					</Group>
				</Stack>
			</form>
		</div>
	);
}
