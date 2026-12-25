import Logo from "@/components/ui/Logo";
import { UserAuth } from "@/context/AuthContext";
import { useDemoLogin } from "@/hooks/useDemoLogin";
import { clearReturnTo, getReturnTo } from "@/utils/authRedirect";
import { useEffect, useState } from "react";
import { FaGoogle } from "react-icons/fa";
import {
	IoEyeOffOutline,
	IoEyeOutline,
	IoLockClosedOutline,
	IoMailOutline,
	IoPersonOutline,
} from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import z from "zod";

const AuthScreen = () => {
	const { signInWithEmail, signUpWithEmail, signInWithGoogle } = UserAuth();
	const { startDemo, isStartingDemo } = useDemoLogin();

	const pathname = window.location.pathname;

	const [isLogin, setIsLogin] = useState(pathname === "/login");
	const [showPassword, setShowPassword] = useState(false);

	const [form, setForm] = useState({
		email: "",
		password: "",
		fullName: "",
	});

	const [errors, setErrors] = useState<{
		email?: string;
		password?: string;
		fullName?: string;
	}>({});

	const [isSubmitting, setIsSubmitting] = useState(false);

	const navigate = useNavigate();

	const baseAuthSchema = {
		email: z.email("Please enter a valid email"),
		password: z.string().min(6, "Password must be at least 6 characters"),
	};

	const loginSchema = z.object(baseAuthSchema);

	const signupSchema = z.object({
		...baseAuthSchema,
		fullName: z
			.string()
			.min(2, "Please enter your full name")
			.refine((name) => name.trim().includes(" "), {
				message: "Please enter both first and last name",
			}),
	});

	const authFormSchema = isLogin ? loginSchema : signupSchema;

	const updateField = (key: string, value: string) => {
		setForm((prev) => ({ ...prev, [key]: value }));
	};

	const validateField = (field: keyof typeof errors, value: string) => {
		const result = authFormSchema.safeParse({
			email: field === "email" ? value : form.email,
			password: field === "password" ? value : form.password,
			fullName: field === "fullName" ? value : form.fullName,
		});

		if (result.success) {
			setErrors((e) => ({ ...e, [field]: undefined }));
		} else {
			const issue = result.error.issues.find((i) => i.path[0] === field);
			setErrors((e) => ({ ...e, [field]: issue?.message }));
		}
	};

	const mapZodErrors = (issues: z.ZodIssue[]) => {
		const fieldErrors: Partial<typeof errors> = {};

		issues.forEach((issue) => {
			const field = issue.path[0] as keyof typeof errors;
			if (field) {
				fieldErrors[field] = issue.message;
			}
		});

		return fieldErrors;
	};

	const handleSubmit = async () => {
		const result = authFormSchema.safeParse(form);

		if (!result.success) {
			const fieldErrors = mapZodErrors(result.error.issues);
			setErrors(fieldErrors);
			return;
		}

		const destination = getReturnTo("/");
		setIsSubmitting(true);

		try {
			if (isLogin) {
				const res = await signInWithEmail({
					email: form.email,
					password: form.password,
				});

				if (!res.success) {
					toast.error(String(res.error));
					return;
				}

				navigate(destination, { replace: true });
				clearReturnTo();
			} else {
				const [firstName, ...rest] = form.fullName.trim().split(" ");
				const lastName = rest.join(" ");

				const res = await signUpWithEmail({
					email: form.email,
					password: form.password,
					metadata: {
						first_name: firstName,
						last_name: lastName,
					},
				});

				if (!res.success) {
					toast.error(String(res.error));
					return;
				}

				navigate(destination, { replace: true });
				clearReturnTo();
			}
		} finally {
			setIsSubmitting(false);
		}
	};

	useEffect(() => {
		setForm({
			email: "",
			password: "",
			fullName: "",
		});
		setErrors({});
	}, [isLogin]);

	return (
		<div className='relative min-h-screen w-full flex items-center justify-center bg-background overflow-hidden py-4 px-2 md:px-4 font-plus-jakarta'>
			<div className='absolute inset-0 z-0'>
				<img
					src='/app-bg.jpg'
					className='w-full h-full object-cover opacity-20 scale-110 blur-sm'
					alt=''
					aria-hidden='true'
					decoding='async'
				/>
				<div className='absolute inset-0 bg-radial-at-t from-teal-500/10 via-black/80 to-black' />
			</div>

			<div className='relative z-10 w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 p-6 md:p-10 rounded-[2.5rem] shadow-2xl'>
				<div className='flex justify-center w-full mb-4'>
					<Logo />
				</div>

				<div className='text-center mb-5'>
					<h1 className='text-2xl md:text-3xl font-bold tracking-tight text-white mb-1 drop-shadow-[0_2px_1px_rgba(0,0,0,0.8)] [text-shadow:0px_1px_0px_rgba(255,255,255,0.4)]'>
						{isLogin ? "Welcome Back" : "Create Account"}
					</h1>
					<p className='text-white/40 text-xs md:text-sm'>
						{isLogin
							? "Ready for your next series?"
							: "Join the premium experience."}
					</p>
				</div>

				{/* Form */}
				<form
					className='space-y-5'
					onSubmit={(e) => {
						e.preventDefault();
						handleSubmit();
					}}>
					{!isLogin && (
						<div>
							<label htmlFor='auth-full-name' className='sr-only'>
								Full Name
							</label>
							<div className='relative group'>
								<input
									id='auth-full-name'
									name='name'
									type='text'
									autoComplete='name'
									placeholder='Full Name'
									value={form.fullName}
									aria-invalid={Boolean(errors.fullName)}
									aria-describedby={
										errors.fullName ? "auth-full-name-error" : undefined
									}
									onChange={(e) => {
										updateField("fullName", e.target.value);
										validateField("fullName", e.target.value);
									}}
									className='w-full bg-white/5 border border-white/10 rounded-full py-4 px-12 text-xs md:text-sm text-white outline-none focus:border-teal-500/50 focus:bg-white/10 transition-all duration-300 placeholder:text-white/40'
								/>
								<IoPersonOutline
									aria-hidden='true'
									className='absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-base md:text-lg group-focus-within:text-teal-400 transition-colors'
								/>
							</div>
							{errors.fullName && (
								<p
									id='auth-full-name-error'
									role='alert'
									className='mt-2 text-[11px] text-red-300 px-4'>
									{errors.fullName}
								</p>
							)}
						</div>
					)}

					<div>
						<label htmlFor='auth-email' className='sr-only'>
							Email Address
						</label>
						<div className='relative group'>
							<input
								id='auth-email'
								name='email'
								type='email'
								inputMode='email'
								autoComplete='email'
								placeholder='Email Address'
								value={form.email}
								aria-invalid={Boolean(errors.email)}
								aria-describedby={errors.email ? "auth-email-error" : undefined}
								onChange={(e) => {
									updateField("email", e.target.value);
									validateField("email", e.target.value);
								}}
								className='w-full bg-white/5 border border-white/10 rounded-full py-4 px-12 text-xs md:text-sm text-white outline-none focus:border-teal-500/50 focus:bg-white/10 transition-all duration-300 placeholder:text-white/40'
							/>
							<IoMailOutline
								aria-hidden='true'
								className='absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-base md:text-lg group-focus-within:text-teal-400 transition-colors'
							/>
						</div>
						{errors.email && (
							<p
								id='auth-email-error'
								role='alert'
								className='mt-2 text-[11px] text-red-300 px-4'>
								{errors.email}
							</p>
						)}
					</div>

					<div>
						<label htmlFor='auth-password' className='sr-only'>
							Password
						</label>
						<div className='relative group'>
							<input
								id='auth-password'
								name='password'
								type={showPassword ? "text" : "password"}
								autoComplete={isLogin ? "current-password" : "new-password"}
								placeholder='Password'
								value={form.password}
								aria-invalid={Boolean(errors.password)}
								aria-describedby={
									errors.password ? "auth-password-error" : undefined
								}
								onChange={(e) => {
									updateField("password", e.target.value);
									validateField("password", e.target.value);
								}}
								className='w-full bg-white/5 border border-white/10 rounded-full py-4 px-12 text-xs md:text-sm text-white outline-none focus:border-teal-500/50 focus:bg-white/10 transition-all duration-300 placeholder:text-white/40'
							/>
							<IoLockClosedOutline
								aria-hidden='true'
								className='absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-base md:text-lg group-focus-within:text-teal-400 transition-colors'
							/>
							<button
								type='button'
								onClick={() => setShowPassword(!showPassword)}
								aria-label={showPassword ? "Hide password" : "Show password"}
								aria-pressed={showPassword}
								className='absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
								{showPassword ? (
									<IoEyeOffOutline aria-hidden='true' />
								) : (
									<IoEyeOutline aria-hidden='true' />
								)}
							</button>
						</div>
						{errors.password && (
							<p
								id='auth-password-error'
								role='alert'
								className='mt-2 text-[11px] text-red-300 px-4'>
								{errors.password}
							</p>
						)}
					</div>

					<button
						disabled={isSubmitting}
						className='w-full py-4 threed-effect bg-teal-700 hover:bg-teal-600 text-white rounded-full font-medium text-xs md:text-sm shadow-lg shadow-teal-500/20 active:scale-95 transition-all duration-500 ease-in-out cursor-pointer disabled:opacity-50'>
						{isSubmitting
							? "Please wait..."
							: isLogin
								? "Sign In"
								: "Get Started"}
					</button>
				</form>

				<div className='flex items-center my-6 md:my-8 gap-4'>
					<div className='h-px bg-white/10 flex-1' />
					<span className='text-[10px] text-white/45 uppercase tracking-widest'>
						Or continue with
					</span>
					<div className='h-px bg-white/10 flex-1' />
				</div>

				{/* Social Logins */}
				<div className='flex gap-4'>
					<button
						type='button'
						onClick={async () => {
							const res = await signInWithGoogle();
							if (!res.success) toast.error(String(res.error));
						}}
						className='flex-1 flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-full threed-effect hover:bg-teal-500/30 transition-all duration-500 ease-in-out cursor-pointer active:scale-95 text-sm md:text-base'>
						<FaGoogle aria-hidden='true' className='text-white' />
						<span className='text-xs md:text-sm font-medium'>Google</span>
					</button>
				</div>

				<button
					type='button'
					onClick={() => void startDemo()}
					disabled={isStartingDemo}
					className='mt-4 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-teal-300/50 bg-teal-500/[0.06] px-4 py-3 text-xs font-semibold text-teal-100 transition-all duration-300 hover:bg-teal-500/15 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 md:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'>
					{isStartingDemo && (
						<span className='h-3.5 w-3.5 animate-spin rounded-full border-2 border-teal-100/30 border-t-teal-100' />
					)}
					{isStartingDemo ? "Opening demo…" : "Try the demo — no account needed"}
				</button>
				<p className='mt-2 text-center text-[11px] text-white/55'>
					Pre-loaded with a curated watchlist. No signup required.
				</p>

				<p className='text-center mt-7 text-white/60 text-[11px] md:text-xs'>
					{isLogin ? "Don't have an account?" : "Already a member?"}
					<button
						type='button'
						onClick={() => {
							if (isLogin) {
								navigate("/signup");
								setIsLogin(false);
							} else {
								navigate("/login");
								setIsLogin(true);
							}
						}}
						className='ml-2 text-white font-semibold hover:text-teal-400 transition-colors cursor-pointer'>
						{isLogin ? "Sign Up" : "Log In"}
					</button>
				</p>
			</div>
		</div>
	);
};

export default AuthScreen;
