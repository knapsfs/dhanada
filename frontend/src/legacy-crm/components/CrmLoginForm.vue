<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faEnvelope,
	faLock,
	faEye,
	faEyeSlash,
	faSpinner,
	faCircleExclamation,
	faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
import knapsLogo from "@site/assets/knaps-logo.webp";
const CrmLoginForm = defineComponent({
	name: "CrmLoginForm",
	inheritAttrs: false,
	props: ["onLoginSuccess"],
	setup(props) {
		const onLoginSuccess = computed(() => props.onLoginSuccess);
		const usr = shallowRef("Administrator");
		const setUsr = updater(usr);
		const pwd = shallowRef("");
		const setPwd = updater(pwd);
		const showPassword = shallowRef(false);
		const setShowPassword = updater(showPassword);
		const loading = shallowRef(false);
		const setLoading = updater(loading);
		const error = shallowRef("");
		const setError = updater(error);
		return () => {
			const handleSubmit = async (e) => {
				e.preventDefault();
				if (!usr.value.trim() || !pwd.value) {
					setError("Please enter both email/username and password.");
					return;
				}
				setLoading(true);
				setError("");
				try {
					await crmService.login(usr.value.trim(), pwd.value);
					if (onLoginSuccess.value) {
						onLoginSuccess.value();
					}
				} catch (err) {
					console.error("Login failed:", err);
					setError(err.message || "Invalid login credentials. Please try again.");
				} finally {
					setLoading(false);
				}
			};
			return (
				<div class="min-h-screen bg-gradient-to-br from-[#f4f7fc] via-[#eef3fb] to-[#e6edf9] flex flex-col justify-center items-center px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
					{/* Ambient decorative brand glows matching website */}
					<div class="absolute -top-32 -left-32 w-96 h-96 bg-[#032e92]/10 rounded-full blur-3xl pointer-events-none" />
					<div class="absolute -bottom-32 -right-32 w-96 h-96 bg-[#2490ef]/10 rounded-full blur-3xl pointer-events-none" />

					{/* Main Container */}
					<div class="w-full max-w-md relative z-10">
						{/* Main Card */}
						<div class="bg-white/95 backdrop-blur-sm py-9 px-8 sm:px-10 rounded-3xl shadow-xl shadow-blue-950/10 border border-slate-200/80 relative overflow-hidden">
							{/* Top Brand Accent Bar */}
							<div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#032e92] via-[#2490ef] to-[#021d63]" />

							{/* KNAPS Logo directly above Sign In */}
							<div class="mb-5 flex justify-center">
								<img
									src={knapsLogo}
									alt="KNAPS Logo"
									class="h-10 sm:h-11 w-auto object-contain"
								/>
							</div>

							{/* Heading */}
							<h2 class="text-2xl font-extrabold tracking-tight text-gray-900 text-left">
								Sign In
							</h2>
							<p class="text-sm text-gray-600 mt-1 mb-6 text-left">
								Welcome! Please sign in to continue.
							</p>

							{/* Error Message Banner */}
							{error.value && (
								<div class="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 animate-fadeIn">
									<FontAwesomeIcon
										icon={faCircleExclamation}
										class="text-red-500 shrink-0 text-sm"
									/>
									<span class="leading-tight">{error.value}</span>
								</div>
							)}

							{/* Form */}
							<form onSubmit={handleSubmit} class="space-y-4">
								{/* Email / Username Field */}
								<div>
									<label class="block text-xs font-semibold text-gray-900 mb-1.5 text-left">
										Email
									</label>
									<div class="relative">
										<FontAwesomeIcon
											icon={faEnvelope}
											class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs pointer-events-none"
										/>
										<input
											type="text"
											value={usr.value}
											onInput={(e) => setUsr(e.target.value)}
											placeholder="Administrator or email"
											required
											autoFocus
											class="w-full bg-[#f8fafc] border border-gray-200/90 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
										/>
									</div>
								</div>

								{/* Password Field */}
								<div>
									<label class="block text-xs font-semibold text-gray-900 mb-1.5 text-left">
										Password
									</label>
									<div class="relative">
										<FontAwesomeIcon
											icon={faLock}
											class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs pointer-events-none"
										/>
										<input
											type={showPassword.value ? "text" : "password"}
											value={pwd.value}
											onInput={(e) => setPwd(e.target.value)}
											placeholder="••••••••"
											required
											class="w-full bg-[#f8fafc] border border-gray-200/90 rounded-xl pl-9 pr-10 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
										/>
										<button
											type="button"
											onClick={() => setShowPassword(!showPassword.value)}
											class="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#032e92] cursor-pointer p-0.5 transition-colors"
											tabIndex={-1}
											title={
												showPassword.value
													? "Hide password"
													: "Show password"
											}
										>
											<FontAwesomeIcon
												icon={showPassword.value ? faEyeSlash : faEye}
												class="text-xs"
											/>
										</button>
									</div>
								</div>

								{/* Forgot Password Link */}
								<div class="flex justify-end pt-0.5">
									<a
										href="#forgot-password"
										onClick={(e) => {
											e.preventDefault();
											alert(
												"Please contact your Frappe System Administrator to reset your password."
											);
										}}
										class="text-xs font-semibold text-[#032e92] hover:text-[#021d63] transition-colors"
									>
										Forgot password?
									</a>
								</div>

								{/* Submit Button */}
								<div class="pt-2">
									<button
										type="submit"
										disabled={loading.value}
										class="btn-ripple w-full bg-gradient-to-r from-[#032e92] to-[#021d63] hover:from-[#021d63] hover:to-[#011442] text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md hover:shadow-lg hover:shadow-[#032e92]/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
									>
										{loading.value ? (
											<>
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin text-xs"
												/>
												<span>Signing in...</span>
											</>
										) : (
											<span>Continue</span>
										)}
									</button>
								</div>
							</form>

							{/* Quick Help / Desk Link */}
							<div class="mt-6 pt-5 border-t border-gray-100 flex items-center justify-center text-xs text-gray-600">
								<a
									href="/"
									class="flex items-center gap-1.5 font-medium text-gray-600 hover:text-[#032e92] transition-colors"
								>
									<FontAwesomeIcon icon={faArrowLeft} class="text-[10px]" />
									<span>Back to Website</span>
								</a>
							</div>
						</div>
					</div>
				</div>
			);
		};
	},
});
export default CrmLoginForm;
</script>
