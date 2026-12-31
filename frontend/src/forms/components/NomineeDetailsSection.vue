<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faUsers, faShieldHalved, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
const NomineeDetailsSection = defineComponent({
	name: "NomineeDetailsSection",
	inheritAttrs: false,
	props: ["data", "onChange", "clientAddress", "errors"],
	setup(props) {
		const data = computed(() => (props.data === undefined ? {} : props.data));
		const onChange = computed(() => props.onChange);
		const clientAddress = computed(() =>
			props.clientAddress === undefined ? "" : props.clientAddress
		);
		const errors = computed(() => (props.errors === undefined ? {} : props.errors));
		const sameAddress = shallowRef(false);
		const setSameAddress = updater(sameAddress);
		return () => {
			const handleChange = (field, value) => {
				onChange.value && onChange.value(field, value);
			};
			const handleSameAddressToggle = (e) => {
				const checked = e.target.checked;
				setSameAddress(checked);
				if (checked && clientAddress.value) {
					handleChange("nominee_address", clientAddress.value);
				}
			};
			const isMinor = Boolean(data.value.is_nominee_minor);
			return (
				<div class="space-y-6">
					<div class="border-b border-gray-100 pb-3 flex items-center justify-between flex-wrap gap-2">
						<div>
							<h2 class="text-base font-extrabold text-gray-900 flex items-center gap-2">
								<FontAwesomeIcon icon={faUsers} class="text-[#032e92] text-sm" />
								<span>Section B: Nominee Details</span>
							</h2>
							<p class="text-xs text-gray-600 mt-0.5">
								Nomination is mandatory for all investment folios and depository
								accounts.
							</p>
						</div>
						<div class="flex items-center gap-1.5 text-xs font-semibold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
							<FontAwesomeIcon icon={faInfoCircle} />
							<span>Nominee details ensure seamless estate transfer</span>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
						{/* Nominee Name */}
						<div>
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Nominee Name <span class="text-red-500">*</span>
							</label>
							<input
								type="text"
								value={data.value.nominee_name || ""}
								onInput={(e) => {
									handleChange("nominee_name", e.target.value);
									if (!data.value.statement_name) {
										handleChange("statement_name", e.target.value);
									}
								}}
								placeholder="e.g. Priya Sharma"
								class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${
									errors.value.nominee_name
										? "border-red-400 focus:ring-red-200 text-red-950"
										: "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"
								}`}
							/>
							{errors.value.nominee_name && (
								<p class="text-xs text-red-600 font-semibold mt-1">
									{errors.value.nominee_name}
								</p>
							)}
						</div>

						{/* Nominee Relationship */}
						<div>
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Relationship with Investor <span class="text-red-500">*</span>
							</label>
							<select
								value={data.value.nominee_relationship || ""}
								onChange={(e) =>
									handleChange("nominee_relationship", e.target.value)
								}
								class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900"
							>
								<option value="">Select Relationship</option>
								<option value="Spouse">Spouse</option>
								<option value="Son">Son</option>
								<option value="Daughter">Daughter</option>
								<option value="Father">Father</option>
								<option value="Mother">Mother</option>
								<option value="Brother">Brother</option>
								<option value="Sister">Sister</option>
								<option value="Grandchild">Grandchild</option>
								<option value="Other">Other</option>
							</select>
							{errors.value.nominee_relationship && (
								<p class="text-xs text-red-600 font-semibold mt-1">
									{errors.value.nominee_relationship}
								</p>
							)}
						</div>

						{/* Nominee DOB */}
						<div>
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Nominee Date of Birth <span class="text-red-500">*</span>
							</label>
							<input
								type="date"
								max={new Date().toISOString().split("T")[0]}
								value={data.value.nominee_dob || ""}
								onInput={(e) => {
									const val = e.target.value;
									handleChange("nominee_dob", val);
									// auto determine minor if < 18 years
									if (val) {
										const dob = new Date(val);
										const now = new Date();
										const age = now.getFullYear() - dob.getFullYear();
										if (age < 18) {
											handleChange("is_nominee_minor", true);
										}
									}
								}}
								class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${
									errors.value.nominee_dob
										? "border-red-400 focus:ring-red-200 text-red-950"
										: "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"
								}`}
							/>
							{errors.value.nominee_dob && (
								<p class="text-xs text-red-600 font-semibold mt-1">
									{errors.value.nominee_dob}
								</p>
							)}
						</div>

						{/* Is Nominee Minor Toggle */}
						<div class="flex flex-col justify-center">
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Is the Nominee a Minor (under 18)?
							</label>
							<div class="flex items-center gap-4 mt-1">
								<label class="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-900">
									<input
										type="radio"
										name="is_nominee_minor"
										checked={isMinor === false}
										onChange={() => handleChange("is_nominee_minor", false)}
										class="w-4 h-4 text-[#032e92] focus:ring-blue-200"
									/>
									<span>No (Major)</span>
								</label>
								<label class="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-900">
									<input
										type="radio"
										name="is_nominee_minor"
										checked={isMinor === true}
										onChange={() => handleChange("is_nominee_minor", true)}
										class="w-4 h-4 text-[#032e92] focus:ring-blue-200"
									/>
									<span class="text-amber-800">Yes (Minor)</span>
								</label>
							</div>
						</div>

						{/* CONDITIONAL GUARDIAN SECTION (IF NOMINEE IS MINOR) */}
						{isMinor && (
							<div class="sm:col-span-2 bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-4">
								<div class="flex items-center gap-2 text-amber-900">
									<FontAwesomeIcon icon={faShieldHalved} class="text-xs" />
									<h4 class="text-xs font-extrabold uppercase tracking-wide">
										Guardian Details Required (Nominee is a Minor)
									</h4>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
									<div>
										<label class="text-xs font-bold text-gray-900 block mb-1">
											Guardian Full Name <span class="text-red-500">*</span>
										</label>
										<input
											type="text"
											value={data.value.guardian_name || ""}
											onInput={(e) =>
												handleChange("guardian_name", e.target.value)
											}
											placeholder="e.g. Anand Sharma"
											class="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92]"
										/>
										{errors.value.guardian_name && (
											<p class="text-[10px] text-red-600 font-semibold mt-1">
												{errors.value.guardian_name}
											</p>
										)}
									</div>

									<div>
										<label class="text-xs font-bold text-gray-900 block mb-1">
											Guardian Relationship{" "}
											<span class="text-red-500">*</span>
										</label>
										<select
											value={data.value.guardian_relationship || ""}
											onChange={(e) =>
												handleChange(
													"guardian_relationship",
													e.target.value
												)
											}
											class="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92]"
										>
											<option value="">Select</option>
											<option value="Father">Father</option>
											<option value="Mother">Mother</option>
											<option value="Court Appointed Legal Guardian">
												Court Appointed Guardian
											</option>
										</select>
									</div>

									<div>
										<label class="text-xs font-bold text-gray-900 block mb-1">
											Guardian PAN / ID
										</label>
										<input
											type="text"
											maxLength={10}
											value={data.value.guardian_pan || ""}
											onInput={(e) =>
												handleChange(
													"guardian_pan",
													e.target.value.toUpperCase()
												)
											}
											placeholder="PAN / Identity No"
											class="w-full text-xs font-bold uppercase px-3 py-2 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92]"
										/>
									</div>
								</div>
							</div>
						)}

						{/* Nominee ID Type & Number */}
						<div>
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Nominee ID Proof Type
							</label>
							<select
								value={data.value.nominee_id_type || ""}
								onChange={(e) => handleChange("nominee_id_type", e.target.value)}
								class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] text-gray-900"
							>
								<option value="">Select ID Type (Optional)</option>
								<option value="PAN">PAN Card</option>
								<option value="Aadhaar">Aadhaar Card (Last 4 Digits)</option>
								<option value="Passport">Passport</option>
								<option value="Voter ID">Voter ID</option>
								<option value="Driving Licence">Driving Licence</option>
							</select>
						</div>

						<div>
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Nominee ID Number
							</label>
							<input
								type="text"
								value={data.value.nominee_id_number || ""}
								onInput={(e) => handleChange("nominee_id_number", e.target.value)}
								placeholder="ID Number"
								class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] text-gray-900"
							/>
						</div>

						{/* Nominee Contact */}
						<div>
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Nominee Mobile Number
							</label>
							<input
								type="tel"
								maxLength={10}
								value={data.value.nominee_mobile || ""}
								onInput={(e) =>
									handleChange(
										"nominee_mobile",
										e.target.value.replace(/\D/g, "")
									)
								}
								placeholder="10-digit mobile number"
								class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] text-gray-900"
							/>
						</div>

						<div>
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Nominee Email Address
							</label>
							<input
								type="email"
								value={data.value.nominee_email || ""}
								onInput={(e) =>
									handleChange(
										"nominee_email",
										e.target.value.toLowerCase().trim()
									)
								}
								placeholder="nominee@example.com"
								class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] text-gray-900"
							/>
						</div>

						{/* Nominee Address with "Same as Investor" helper */}
						<div class="sm:col-span-2">
							<div class="flex items-center justify-between mb-1.5 flex-wrap gap-2">
								<label class="text-xs font-bold text-gray-900">
									Nominee Address <span class="text-red-500">*</span>
								</label>
								{clientAddress.value && (
									<label class="flex items-center gap-1.5 text-xs font-semibold text-[#032e92] cursor-pointer hover:underline">
										<input
											type="checkbox"
											checked={sameAddress.value}
											onChange={handleSameAddressToggle}
											class="rounded text-[#032e92]"
										/>
										<span>Same as my residential address</span>
									</label>
								)}
							</div>
							<textarea
								rows={2}
								value={data.value.nominee_address || ""}
								onInput={(e) => handleChange("nominee_address", e.target.value)}
								placeholder="Nominee postal address"
								class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${
									errors.value.nominee_address
										? "border-red-400 focus:ring-red-200 text-red-950"
										: "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"
								}`}
							/>
							{errors.value.nominee_address && (
								<p class="text-xs text-red-600 font-semibold mt-1">
									{errors.value.nominee_address}
								</p>
							)}
						</div>

						{/* Name to Be Printed on Statement */}
						<div class="sm:col-span-2">
							<label class="text-xs font-bold text-gray-900 block mb-1.5">
								Name to Be Printed on Statement / Records
							</label>
							<input
								type="text"
								value={data.value.statement_name || data.value.nominee_name || ""}
								onInput={(e) => handleChange("statement_name", e.target.value)}
								placeholder="Official name printed on reports"
								class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] text-gray-900"
							/>
						</div>
					</div>
				</div>
			);
		};
	},
});
export default NomineeDetailsSection;
</script>
