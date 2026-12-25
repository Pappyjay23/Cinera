import SelectDropdown, {
	type SelectOption,
} from "@/components/ui/SelectDropdown";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

const options: SelectOption<"recent" | "title" | "rating">[] = [
	{ value: "recent", label: "Recently added" },
	{ value: "title", label: "Title A–Z" },
	{ value: "rating", label: "My rating" },
];

const setup = (onChange = vi.fn()) => {
	const Harness = () => {
		const [value, setValue] = useState<"recent" | "title" | "rating">("recent");
		return (
			<SelectDropdown
				value={value}
				options={options}
				onChange={(next) => {
					onChange(next);
					setValue(next);
				}}
				ariaLabel='Sort watchlist'
				menuLabel='Sort by'
			/>
		);
	};

	render(<Harness />);
	return { onChange, user: userEvent.setup() };
};

describe("SelectDropdown", () => {
	it("renders the current value and opens a labelled listbox", async () => {
		const { user } = setup();
		const trigger = screen.getByRole("button", { name: "Sort watchlist" });

		expect(trigger).toHaveTextContent("Recently added");
		expect(trigger).toHaveAttribute("aria-expanded", "false");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

		await user.click(trigger);

		expect(trigger).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByRole("listbox", { name: "Sort watchlist" })).toBeInTheDocument();
		expect(screen.getByText("Sort by")).toBeInTheDocument();
		expect(screen.getAllByRole("option")).toHaveLength(3);
		expect(
			screen.getByRole("option", { name: "Recently added" }),
		).toHaveAttribute("aria-selected", "true");
	});

	it("selects an option with the mouse and returns focus to the trigger", async () => {
		const { user, onChange } = setup();
		await user.click(screen.getByRole("button", { name: "Sort watchlist" }));
		await user.click(screen.getByRole("option", { name: "Title A–Z" }));

		expect(onChange).toHaveBeenCalledWith("title");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
		const trigger = screen.getByRole("button", { name: "Sort watchlist" });
		expect(trigger).toHaveTextContent("Title A–Z");
		expect(trigger).toHaveFocus();
	});

	it("supports keyboard navigation and selection", async () => {
		const { user, onChange } = setup();
		const trigger = screen.getByRole("button", { name: "Sort watchlist" });
		trigger.focus();

		await user.keyboard("{Enter}");
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		await user.keyboard("{ArrowDown}{Enter}");

		expect(onChange).toHaveBeenCalledWith("title");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
		expect(trigger).toHaveTextContent("Title A–Z");
	});

	it("closes on Escape and restores focus to the trigger", async () => {
		const { user, onChange } = setup();
		const trigger = screen.getByRole("button", { name: "Sort watchlist" });
		await user.click(trigger);
		await user.keyboard("{Escape}");

		expect(onChange).not.toHaveBeenCalled();
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it("closes when clicking outside", async () => {
		const { user } = setup();
		await user.click(screen.getByRole("button", { name: "Sort watchlist" }));
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		fireEvent.mouseDown(document.body);

		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});
});
