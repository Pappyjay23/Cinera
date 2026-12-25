import {
	useCallback,
	useEffect,
	useId,
	useRef,
	useState,
	type KeyboardEvent,
	type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { IoCheckmark, IoChevronDown } from "react-icons/io5";

export interface SelectOption<T extends string> {
	value: T;
	label: string;
}

interface SelectDropdownProps<T extends string> {
	value: T;
	options: SelectOption<T>[];
	onChange: (value: T) => void;
	ariaLabel: string;
	menuLabel?: string;
	icon?: ReactNode;
	className?: string;
}

interface MenuPosition {
	top: number;
	left: number;
	width: number;
}

const VIEWPORT_PADDING = 8;
const MENU_GAP = 8;
const MENU_WIDTH = 216;
const OPTION_HEIGHT = 40;
const MENU_CHROME_HEIGHT = 56;

const SelectDropdown = <T extends string>({
	value,
	options,
	onChange,
	ariaLabel,
	menuLabel = "Options",
	icon,
	className,
}: SelectDropdownProps<T>) => {
	const [isOpen, setIsOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const [position, setPosition] = useState<MenuPosition | null>(null);

	const triggerRef = useRef<HTMLButtonElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const listboxId = useId();
	const optionIdPrefix = useId();

	const selectedIndex = Math.max(
		0,
		options.findIndex((option) => option.value === value),
	);
	const selectedOption = options[selectedIndex];
	const safeActiveIndex = Math.min(
		activeIndex,
		Math.max(options.length - 1, 0),
	);

	const computePosition = useCallback((): MenuPosition | null => {
		const trigger = triggerRef.current;
		if (!trigger) return null;

		const rect = trigger.getBoundingClientRect();
		const width = Math.max(rect.width, MENU_WIDTH);
		const menuHeight = MENU_CHROME_HEIGHT + options.length * OPTION_HEIGHT;
		const spaceBelow = window.innerHeight - rect.bottom - MENU_GAP;
		const openAbove =
			spaceBelow < menuHeight && rect.top - MENU_GAP > spaceBelow;

		const left = Math.min(
			Math.max(VIEWPORT_PADDING, rect.right - width),
			window.innerWidth - width - VIEWPORT_PADDING,
		);
		const top = openAbove
			? Math.max(VIEWPORT_PADDING, rect.top - menuHeight - MENU_GAP)
			: rect.bottom + MENU_GAP;

		return { top, left, width };
	}, [options.length]);

	const closeMenu = useCallback((restoreFocus = false) => {
		setIsOpen(false);
		setActiveIndex(0);
		if (restoreFocus) {
			triggerRef.current?.focus({ preventScroll: true });
		}
	}, []);

	const openMenu = () => {
		const nextPosition = computePosition();
		if (!nextPosition) return;
		setPosition(nextPosition);
		setActiveIndex(selectedIndex);
		setIsOpen(true);
	};

	const selectOption = (index: number) => {
		const option = options[Math.min(Math.max(index, 0), options.length - 1)];
		if (!option) return;
		onChange(option.value);
		closeMenu(true);
	};

	useEffect(() => {
		if (!isOpen) return;

		const handlePointerDown = (event: MouseEvent) => {
			const target = event.target as Node;
			if (
				!menuRef.current?.contains(target) &&
				!triggerRef.current?.contains(target)
			) {
				closeMenu();
			}
		};

		const handleViewportChange = () => closeMenu();

		document.addEventListener("mousedown", handlePointerDown);
		window.addEventListener("resize", handleViewportChange);
		window.addEventListener("scroll", handleViewportChange, true);

		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			window.removeEventListener("resize", handleViewportChange);
			window.removeEventListener("scroll", handleViewportChange, true);
		};
	}, [isOpen, closeMenu]);

	useEffect(() => {
		if (!isOpen) return;
		document
			.getElementById(`${optionIdPrefix}-${safeActiveIndex}`)
			?.scrollIntoView({ block: "nearest" });
	}, [isOpen, safeActiveIndex, optionIdPrefix]);

	const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			if (!isOpen) {
				openMenu();
				return;
			}
			if (options.length === 0) return;
			const delta = event.key === "ArrowDown" ? 1 : -1;
			setActiveIndex((previous) => {
				const start = Math.min(previous, options.length - 1);
				return (start + delta + options.length) % options.length;
			});
			return;
		}

		if (!isOpen) {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				openMenu();
			}
			return;
		}

		switch (event.key) {
			case "Home":
				event.preventDefault();
				setActiveIndex(0);
				break;
			case "End":
				event.preventDefault();
				setActiveIndex(Math.max(options.length - 1, 0));
				break;
			case "Enter":
			case " ":
				event.preventDefault();
				selectOption(safeActiveIndex);
				break;
			case "Escape":
				event.preventDefault();
				closeMenu(true);
				break;
			case "Tab":
				closeMenu();
				break;
			default:
				break;
		}
	};

	const menu =
		isOpen && position
			? createPortal(
					<div
						ref={menuRef}
						style={{
							top: position.top,
							left: position.left,
							width: position.width,
						}}
						className='fixed z-[10001] rounded-2xl border border-white/10 bg-[#04211f] p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-xl'>
						<p
							aria-hidden='true'
							className='px-3 pb-1.5 pt-1.5 text-[9px] font-bold uppercase tracking-[0.22em] text-white/35'>
							{menuLabel}
						</p>
						<div
							id={listboxId}
							role='listbox'
							aria-label={ariaLabel}
							className='flex flex-col gap-0.5'>
							{options.map((option, index) => {
								const isSelected = option.value === value;
								const isActive = index === safeActiveIndex;

								return (
									<button
										key={option.value}
										id={`${optionIdPrefix}-${index}`}
										type='button'
										role='option'
										tabIndex={-1}
										aria-selected={isSelected}
										onMouseEnter={() => setActiveIndex(index)}
										onClick={() => selectOption(index)}
										className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-400 ${
											isActive
												? "bg-white/10 text-white"
												: "text-white/60"
										} ${isSelected ? "text-teal-200" : ""}`}>
										<span className='truncate'>{option.label}</span>
										{isSelected && (
											<IoCheckmark
												aria-hidden='true'
												className='shrink-0 text-teal-300'
												size={15}
											/>
										)}
									</button>
								);
							})}
						</div>
					</div>,
					document.body,
				)
			: null;

	return (
		<>
			<button
				ref={triggerRef}
				type='button'
				aria-label={ariaLabel}
				aria-haspopup='listbox'
				aria-expanded={isOpen}
				aria-controls={isOpen ? listboxId : undefined}
				aria-activedescendant={
					isOpen ? `${optionIdPrefix}-${safeActiveIndex}` : undefined
				}
				onClick={() => (isOpen ? closeMenu() : openMenu())}
				onKeyDown={handleTriggerKeyDown}
				className={`flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 text-[11px] font-medium text-white/75 threed-effect transition-all duration-300 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 sm:text-xs ${
					isOpen ? "border-teal-400/40 bg-white/10 text-white" : ""
				} ${className ?? ""}`}>
				{icon && (
					<span aria-hidden='true' className='text-white/40'>
						{icon}
					</span>
				)}
				<span>{selectedOption?.label ?? "Select"}</span>
				<IoChevronDown
					aria-hidden='true'
					size={14}
					className={`text-white/45 transition-transform duration-300 ${
						isOpen ? "rotate-180 text-teal-300" : ""
					}`}
				/>
			</button>
			{menu}
		</>
	);
};

export default SelectDropdown;
