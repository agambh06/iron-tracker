import "@mantine/core/styles.css";
import "@fontsource-variable/heebo";
import "./styles.css";
import { createTheme, DirectionProvider, MantineProvider } from "@mantine/core";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const theme = createTheme({
	colors: {
		terra: [
			"#fff4ed",
			"#f8e6d9",
			"#edc7b3",
			"#dda28a",
			"#cf8268",
			"#c46b50",
			"#ad4e37",
			"#a44731",
			"#8f3a29",
			"#763021",
		],
	},
	primaryColor: "terra",
	primaryShade: 7,
	fontFamily: '"Heebo Variable", Arial, sans-serif',
	headings: {
		fontFamily: '"Heebo Variable", Arial, sans-serif',
		fontWeight: "750",
	},
	defaultRadius: "md",
	components: { Button: { defaultProps: { fw: 650 } } },
});

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(
		<StrictMode>
			<DirectionProvider initialDirection="rtl">
				<MantineProvider theme={theme}>
					<App />
				</MantineProvider>
			</DirectionProvider>
		</StrictMode>,
	);
}
