import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/ui/Logo";
import { Link } from "react-router-dom";
import { IoBookmark, IoRefreshOutline } from "react-icons/io5";
import { LuLogOut } from "react-icons/lu";
import { UserAuth } from "@/context/AuthContext";
import { useDemoLogin } from "@/hooks/useDemoLogin";
import { useResetDemoWatchlist } from "@/hooks/useWatchlist";
import { isDemoUser } from "@/utils/demo";
import { toast } from "sonner";

const Navbar = () => {
	const { session, signOut, user } = UserAuth();
	const { startDemo, isStartingDemo } = useDemoLogin();
	const resetDemoMutation = useResetDemoWatchlist();

	const isLoggedIn = !!session;
	const isDemo = isDemoUser(session?.user.email);

	const [showDropdown, setShowDropdown] = useState(false);
	const dropDownRef = useRef<HTMLDivElement>(null);
	const profileRef = useRef<HTMLDivElement>(null);

	const tl = useRef<gsap.core.Timeline | null>(null);

	useGSAP(() => {
		if (!dropDownRef.current) return;

		tl.current = gsap.timeline({ paused: true }).fromTo(
			dropDownRef.current,
			{
				opacity: 0,
				y: -10,
				scale: 0.95,
				filter: "blur(10px)",
			},
			{
				opacity: 1,
				y: 0,
				scale: 1,
				filter: "blur(0px)",
				duration: 0.4,
				ease: "power3.out",
			},
		);
	}, [isLoggedIn]);

	useEffect(() => {
		if (!tl.current) return;

		if (showDropdown) {
			tl.current?.play();
		} else {
			tl.current?.reverse();
		}
	}, [showDropdown]);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				showDropdown &&
				dropDownRef.current &&
				!dropDownRef.current.contains(event.target as Node) &&
				!profileRef.current?.contains(event.target as Node)
			) {
				setShowDropdown(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [showDropdown]);

	const avatarUrl = user?.avatar_url;
	const picture = user?.picture;
	const avatarSrc =
		(typeof avatarUrl === "string" && avatarUrl) ||
		(typeof picture === "string" && picture) ||
		`https://api.dicebear.com/7.x/avataaars/svg?seed=${
			user?.full_name || user?.email || "Cinera"
		}`;

	const handleResetDemo = async () => {
		if (resetDemoMutation.isPending) return;

		try {
			await resetDemoMutation.mutateAsync();
			toast.success("Demo watchlist reset", {
				description: "The curated showcase titles are back.",
			});
			setShowDropdown(false);
		} catch (error) {
			console.error("Failed to reset demo watchlist:", error);
			toast.error("Couldn't reset the demo watchlist", {
				description: "Please try again in a moment.",
			});
		}
	};

	return (
		<div className='flex items-center justify-between gap-2 absolute top-0 left-0 w-full p-4 backdrop-blur-sm z-100 rounded-t-3xl'>
			<Logo />

			<div className='relative'>
				{!isLoggedIn ? (
					/* LOGGED OUT STATE: Sign in + one-click demo */
					<div className='flex items-center gap-1 md:gap-2 p-1 bg-white/5 border border-white/10 rounded-full shadow-[inset_0px_1px_2px_rgba(255,255,255,0.15),0px_2px_8px_rgba(0,0,0,0.15)]'>
						<Link
							to='/login'
							className='px-3 md:px-4 py-1.5 text-[10px] rounded-full border border-white/5 hover:bg-white/10 threed-effect cursor-pointer transition-all duration-300 ease-in-out active:scale-95'>
							Sign in
						</Link>
						<button
							type='button'
							onClick={() => void startDemo()}
							disabled={isStartingDemo}
							className='flex min-h-7 items-center gap-1.5 px-3 md:px-4 py-1.5 text-[10px] font-medium bg-teal-600 rounded-full shadow-lg shadow-teal-900/20 threed-effect cursor-pointer transition-all duration-300 ease-in-out hover:bg-teal-500 active:scale-95 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
							{isStartingDemo && (
								<span className='h-2.5 w-2.5 animate-spin rounded-full border-2 border-white/30 border-t-white' />
							)}
							{isStartingDemo ? "Opening…" : "Try demo"}
						</button>
					</div>
				) : (
					/* LOGGED IN STATE: The Orbit */
					<div className='flex items-center gap-3'>
						{isDemo && (
							<span className='rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-200'>
								Demo
							</span>
						)}
						<div
							ref={profileRef}
							onClick={(e) => {
								e.stopPropagation();
								setShowDropdown(!showDropdown);
							}}
							className={`w-9 h-9 rounded-full border-2 transition-all duration-300 cursor-pointer p-0.5
                                ${
																	showDropdown
																		? "border-teal-500 scale-110"
																		: "border-white/20 hover:border-white/40"
																}`}>
							<img
								src={avatarSrc}
								alt='User'
								className='w-full h-full rounded-full bg-teal-900'
							/>
						</div>

						{/* DROPDOWN MENU */}
						<div
							ref={dropDownRef}
							className={`absolute top-12 right-0 w-52 bg-[#053330] threed-effect border border-white/10 backdrop-blur-3xl rounded-2xl p-2 shadow-2xl z-50 opacity-0 ${
								showDropdown ? "visible" : "invisible"
							}`}>
							<div className='px-3 py-2 mb-1 border-bottom border-white/5'>
								<p className='text-[10px] text-white/50 uppercase tracking-widest'>
									{isDemo ? "Demo account" : "Account"}
								</p>
								<p className='text-xs font-medium text-white truncate'>
									{user?.full_name || user?.first_name || "New User"}
								</p>
								<p className='text-[10px] font-medium text-white truncate mt-1'>
									{user?.email}
								</p>
							</div>

							<Link
								to='/watchlist'
								onClick={() => {
									setShowDropdown(false);
								}}
								className='w-full flex items-center gap-2 px-3 py-2 text-xs text-white/80 hover:bg-white/10 rounded-lg transition-colors'>
								<IoBookmark size={14} /> My Watchlist
							</Link>

							{isDemo && (
								<button
									type='button'
									onClick={() => void handleResetDemo()}
									disabled={resetDemoMutation.isPending}
									className='flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-amber-200 transition-colors hover:bg-amber-400/10 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300'>
									<IoRefreshOutline
										aria-hidden='true'
										size={14}
										className={resetDemoMutation.isPending ? "animate-spin" : ""}
									/>
									{resetDemoMutation.isPending
										? "Resetting…"
										: "Reset demo watchlist"}
								</button>
							)}

							<div className='h-px bg-white/10 my-1' />

							<button
								type='button'
								onClick={() => {
									signOut();
									setShowDropdown(false);
								}}
								className='w-full flex items-center gap-2 px-3 py-2 text-xs text-white bg-red-500/80 hover:bg-red-500 rounded-lg transition-colors duration-300 ease-in-out cursor-pointer'>
								<LuLogOut size={14} /> Logout
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default Navbar;
