<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faBuildingColumns,
	faCertificate,
	faShieldHalved,
	faMagnifyingGlass,
	faArrowUpRightFromSquare,
	faChevronRight,
	faCircleCheck,
	faEnvelope,
	faPhone,
	faLocationDot,
	faScaleBalanced,
	faTriangleExclamation,
	faBuilding,
	faCopy,
	faCheck,
	faArrowDownAZ,
	faArrowUpZA,
	faCircleInfo,
	faXmark,
} from "@fortawesome/free-solid-svg-icons";
import {
	COMPANY_INFO,
	REGISTRATIONS,
	EMPANELLED_AMCS,
	GRIEVANCE_REDRESSAL,
	STATUTORY_DISCLAIMER,
} from "@site/data/regulatoryData.js";
const NAV_TABS = [
	{
		id: "company-info",
		label: "Company Info",
	},
	{
		id: "registrations",
		label: "Our Registrations",
	},
	{
		id: "amc-table",
		label: "Mutual Fund AMCs (32)",
	},
	{
		id: "grievance",
		label: "Grievance Redressal",
	},
	{
		id: "disclaimer",
		label: "Regulatory Disclaimer",
	},
];
const RegulatoryDisclosures = defineComponent({
	name: "RegulatoryDisclosures",
	inheritAttrs: false,
	setup() {
		const searchQuery = shallowRef("");
		const setSearchQuery = updater(searchQuery);
		const sortOrder = shallowRef("default");
		const setSortOrder = updater(sortOrder);
		const copiedKey = shallowRef(null);
		const setCopiedKey = updater(copiedKey);
		const activeTab = shallowRef("company-info");
		const setActiveTab = updater(activeTab);
		onDependencies(
			() => {
				window.scrollTo(0, 0);
				document.title = "Registration & Regulatory Disclosures | KNAPS PRIVATE LIMITED";
				const metaDescription = document.querySelector('meta[name="description"]');
				if (metaDescription) {
					metaDescription.setAttribute(
						"content",
						"Official regulatory registrations, AMFI ARN-367144 details, SIF authorisation, 32 empanelled SEBI-registered Mutual Fund AMCs, grievance redressal, and compliance disclosures of KNAPS PRIVATE LIMITED."
					);
				}
			},
			() => []
		);
		const handleCopy = (text, key) => {
			if (navigator?.clipboard?.writeText) {
				navigator.clipboard.writeText(text);
				setCopiedKey(key);
				setTimeout(() => setCopiedKey(null), 2000);
			}
		};
		const filteredAmcs = computed(() => {
			let list = [...EMPANELLED_AMCS];
			if (searchQuery.value.trim()) {
				const q = searchQuery.value.toLowerCase().trim();
				list = list.filter(
					(amc) =>
						amc.name.toLowerCase().includes(q) ||
						amc.sebiReg.toLowerCase().includes(q) ||
						(amc.formerName && amc.formerName.toLowerCase().includes(q)) ||
						(amc.sponsor && amc.sponsor.toLowerCase().includes(q))
				);
			}
			if (sortOrder.value === "asc") {
				list.sort((a, b) => a.name.localeCompare(b.name));
			} else if (sortOrder.value === "desc") {
				list.sort((a, b) => b.name.localeCompare(a.name));
			} else {
				list.sort((a, b) => a.sno - b.sno);
			}
			return list;
		});
		return () => {
			const scrollToSection = (id) => {
				setActiveTab(id);
				const element = document.getElementById(id);
				if (element) {
					const yOffset = -90;
					const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
					window.scrollTo({
						top: y,
						behavior: "smooth",
					});
				}
			};
			return (
				<div class="font-sans text-gray-900 bg-[#f8fafd] min-h-screen">
					<SEO
						{...PAGE_SEO.regulatory}
						breadcrumbs={[
							{
								name: "Home",
								url: "/",
							},
							{
								name: "Regulatory Disclosures",
								url: "/regulatory-disclosures",
							},
						]}
					/>
					<Navbar />

					{/* Hero Header matching KNAPS Standard */}
					<section class="relative pt-[115px] pb-10 sm:pt-[130px] sm:pb-14 bg-gradient-to-b from-[#eef4ff] via-[#f4f7fc] to-[#f8fafd] border-b border-gray-200/70">
						<div class="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
							<motion.div
								initial={{
									opacity: 0,
									y: 15,
								}}
								animate={{
									opacity: 1,
									y: 0,
								}}
								transition={{
									duration: 0.5,
								}}
								class="max-w-4xl"
							>
								{/* Tag Badge */}
								<div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-100 shadow-xs mb-4 text-[#032e92] text-xs font-bold tracking-widest uppercase">
									<FontAwesomeIcon
										icon={faScaleBalanced}
										class="text-[#032e92]"
									/>
									<span>Statutory &amp; Regulatory Disclosures</span>
								</div>

								<h1 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0a192f] tracking-tight leading-tight mb-4">
									Registration &amp; Regulatory{" "}
									<span class="text-[#032e92]">Disclosures</span>
								</h1>

								<p class="text-base sm:text-lg text-gray-600 leading-relaxed max-w-3xl">
									Public disclosure of our AMFI registration, authorised
									regulatory standing, 32 empanelled SEBI-registered Mutual Fund
									Asset Management Companies (AMCs), grievance redressal
									mechanism, and statutory compliance details for KNAPS PRIVATE
									LIMITED.
								</p>

								{/* Breadcrumb & Metadata Badges */}
								<div class="flex flex-wrap items-center gap-3 pt-5 text-sm text-gray-600 font-medium">
									<Link to="/" class="hover:text-[#032e92] transition-colors">
										Home
									</Link>
									<FontAwesomeIcon
										icon={faChevronRight}
										class="text-[10px] text-gray-600"
									/>
									<span class="text-[#032e92] font-semibold">
										Regulatory Disclosures
									</span>
									<span class="hidden sm:inline text-gray-300">•</span>
									<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
										<FontAwesomeIcon
											icon={faCircleCheck}
											class="text-emerald-600 text-xs"
										/>
										AMFI Registered: ARN-367144
									</span>
									<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#032e92] text-xs font-semibold border border-blue-100">
										<FontAwesomeIcon
											icon={faBuildingColumns}
											class="text-[#032e92] text-xs"
										/>
										32 Empanelled AMCs
									</span>
								</div>
							</motion.div>
						</div>
					</section>

					{/* Sticky Quick-Jump Navigation Tabs */}
					<nav
						aria-label="Section Navigation"
						class="sticky top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xs py-2.5"
					>
						<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
							<div class="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
								{NAV_TABS.map((tab) => {
									const isActive = activeTab.value === tab.id;
									return (
										<button
											key={tab.id}
											type="button"
											onClick={() => scrollToSection(tab.id)}
											class={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
												isActive
													? "bg-[#032e92] text-white shadow-xs font-bold"
													: "bg-gray-100/80 text-gray-600 hover:bg-gray-200/80 hover:text-gray-900"
											}`}
										>
											{tab.label}
										</button>
									);
								})}
							</div>
						</div>
					</nav>

					{/* Main Content Area */}
					<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12 sm:space-y-16">
						{/* =========================================================================
            SECTION 1: Company Information
         ========================================================================= */}
						<section id="company-info" class="scroll-mt-28">
							<div class="flex items-center gap-3 mb-6">
								<div class="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#032e92]">
									<FontAwesomeIcon icon={faBuilding} class="text-base" />
								</div>
								<div>
									<h2 class="text-xl sm:text-2xl font-bold text-[#0a192f] tracking-tight">
										Company Information
									</h2>
									<p class="text-xs sm:text-sm text-gray-600">
										Corporate identity, registered office address, and
										statutory communication coordinates.
									</p>
								</div>
							</div>

							<div class="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
								{/* Top Corporate Summary Banner */}
								<div class="bg-gradient-to-r from-[#032e92] via-[#022475] to-[#011850] p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
									<div>
										<h3 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
											{COMPANY_INFO.name}
										</h3>
										<p class="text-xs sm:text-sm text-blue-100 mt-1">
											Formerly known as{" "}
											<span class="font-semibold text-white">
												{COMPANY_INFO.formerName}
											</span>{" "}
											• {COMPANY_INFO.entityType}
										</p>
									</div>
								</div>

								{/* 2-Column Details Grid */}
								<div class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-100">
									{/* Column 1: Office & Corporate Coordinates */}
									<div class="space-y-5">
										<div>
											<span class="text-xs font-bold uppercase text-gray-600 block mb-1">
												Registered &amp; Corporate Office
											</span>
											<div class="flex items-start gap-3 mt-1.5">
												<FontAwesomeIcon
													icon={faLocationDot}
													class="text-[#032e92] mt-1 shrink-0 text-sm"
												/>
												<p class="text-sm sm:text-base text-gray-900 leading-relaxed font-medium">
													{COMPANY_INFO.registeredOffice}
												</p>
											</div>
										</div>

										<div class="pt-2">
											<span class="text-xs font-bold uppercase text-gray-600 block mb-1">
												Corporate Identity (CIN)
											</span>
											<p class="text-sm text-gray-900 font-mono font-medium">
												{COMPANY_INFO.cin}
											</p>
										</div>

										<div class="pt-2">
											<span class="text-xs font-bold uppercase text-gray-600 block mb-1">
												GSTIN Number
											</span>
											<p class="text-sm text-gray-900 font-mono font-medium">
												{COMPANY_INFO.gstin}
											</p>
										</div>
									</div>

									{/* Column 2: Communications & Official Touchpoints */}
									<div class="space-y-5 md:pl-8 pt-5 md:pt-0">
										<div>
											<span class="text-xs font-bold uppercase text-gray-600 block mb-1">
												Telephone Contact
											</span>
											<div class="flex items-center gap-3 mt-1.5">
												<FontAwesomeIcon
													icon={faPhone}
													class="text-[#032e92] shrink-0 text-sm"
												/>
												<a
													href="tel:+919990243143"
													class="text-sm sm:text-base text-gray-900 hover:text-[#032e92] font-semibold transition-colors"
												>
													{COMPANY_INFO.phone}
												</a>
											</div>
										</div>

										<div>
											<span class="text-xs font-bold uppercase text-gray-600 block mb-1">
												Official Email Addresses
											</span>
											<div class="space-y-2 mt-1.5">
												<div class="flex items-center justify-between bg-blue-50/50 p-2.5 rounded-xl border border-blue-100/60">
													<div class="flex items-center gap-2.5 text-xs sm:text-sm">
														<FontAwesomeIcon
															icon={faEnvelope}
															class="text-[#032e92]"
														/>
														<span class="font-semibold text-gray-900">
															{COMPANY_INFO.email}
														</span>
														<span class="text-[10px] text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-md font-semibold">
															General / Support
														</span>
													</div>
													<button
														type="button"
														onClick={() =>
															handleCopy(COMPANY_INFO.email, "email")
														}
														class="text-xs text-gray-600 hover:text-[#032e92] p-1 cursor-pointer"
														title="Copy email"
													>
														<FontAwesomeIcon
															icon={
																copiedKey.value === "email"
																	? faCheck
																	: faCopy
															}
															class={
																copiedKey.value === "email"
																	? "text-emerald-600"
																	: ""
															}
														/>
													</button>
												</div>

												<div class="flex items-center justify-between bg-gray-50 p-2.5 rounded-xl border border-gray-100">
													<div class="flex items-center gap-2.5 text-xs sm:text-sm">
														<FontAwesomeIcon
															icon={faEnvelope}
															class="text-gray-600"
														/>
														<span class="font-semibold text-gray-900">
															{COMPANY_INFO.complianceEmail}
														</span>
														<span class="text-[10px] text-gray-600 bg-gray-200/80 px-2 py-0.5 rounded-md font-semibold">
															Compliance
														</span>
													</div>
													<button
														type="button"
														onClick={() =>
															handleCopy(
																COMPANY_INFO.complianceEmail,
																"compEmail"
															)
														}
														class="text-xs text-gray-600 hover:text-[#032e92] p-1 cursor-pointer"
														title="Copy email"
													>
														<FontAwesomeIcon
															icon={
																copiedKey.value === "compEmail"
																	? faCheck
																	: faCopy
															}
															class={
																copiedKey.value === "compEmail"
																	? "text-emerald-600"
																	: ""
															}
														/>
													</button>
												</div>
											</div>
										</div>

										<div>
											<span class="text-xs font-bold uppercase text-gray-600 block mb-1">
												Official Web Portal
											</span>
											<a
												href={COMPANY_INFO.website}
												target="_blank"
												rel="noopener noreferrer"
												class="inline-flex items-center gap-2 text-sm text-[#032e92] font-semibold hover:underline mt-1"
											>
												<span>{COMPANY_INFO.website}</span>
												<FontAwesomeIcon
													icon={faArrowUpRightFromSquare}
													class="text-xs"
												/>
											</a>
										</div>
									</div>
								</div>
							</div>
						</section>

						{/* =========================================================================
            SECTION 2: Our Registrations
         ========================================================================= */}
						<section id="registrations" class="scroll-mt-28">
							<div class="flex items-center gap-3 mb-6">
								<div class="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#032e92]">
									<FontAwesomeIcon icon={faCertificate} class="text-base" />
								</div>
								<div>
									<h2 class="text-xl sm:text-2xl font-bold text-[#0a192f] tracking-tight">
										Our Regulatory Registrations
									</h2>
									<p class="text-xs sm:text-sm text-gray-600">
										Official regulatory standing, registration numbers, and
										validity periods.
									</p>
								</div>
							</div>

							<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
								{REGISTRATIONS.map((reg) => (
									<div
										key={reg.id}
										class="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 p-6 sm:p-7 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
									>
										<div>
											{/* Card Header & Status */}
											{/* <div className="flex items-start justify-between gap-3 mb-4">
                    <span className="text-xs font-bold text-gray-600 uppercase">
                      {reg.category}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                      {reg.status}
                    </span>
                   </div> */}

											<h3 class="text-lg sm:text-xl font-bold text-[#0a192f] mb-1">
												{reg.title}
											</h3>
											<p class="text-xs text-gray-600 mb-4 font-medium">
												Regulated / Monitored by:{" "}
												<span class="text-gray-900 font-semibold">
													{reg.regBody}
												</span>
											</p>

											{/* Main Identifier Box */}
											<div class="bg-[#f8fafd] border border-blue-100/80 rounded-2xl p-4 mb-4">
												<div class="flex items-center justify-between">
													<span class="text-xs font-semibold text-gray-600 uppercase">
														{reg.regNumberLabel}
													</span>
													<button
														type="button"
														onClick={() =>
															handleCopy(reg.regNumber, reg.id)
														}
														class="text-xs text-[#032e92] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
													>
														<FontAwesomeIcon
															icon={
																copiedKey.value === reg.id
																	? faCheck
																	: faCopy
															}
														/>
														<span>
															{copiedKey.value === reg.id
																? "Copied"
																: "Copy"}
														</span>
													</button>
												</div>
												<div class="text-lg sm:text-xl font-black text-[#032e92] tracking-wide mt-1">
													{reg.regNumber}
												</div>

												{/* Validity Dates */}
												<div class="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-200/60 text-xs">
													<div>
														<span class="text-gray-600 font-medium block">
															Validity From
														</span>
														<span class="font-bold text-gray-900">
															{reg.validityFrom}
														</span>
													</div>
													<div>
														<span class="text-gray-600 font-medium block">
															Validity To
														</span>
														<span class="font-bold text-gray-900">
															{reg.validityTo}
														</span>
													</div>
												</div>
											</div>

											<p class="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
												{reg.description}
											</p>

											{/* Key Highlights */}
											<ul class="space-y-1.5 mb-6 text-xs text-gray-600">
												{reg.keyHighlights.map((hl, idx) => (
													<li key={idx} class="flex items-start gap-2">
														<FontAwesomeIcon
															icon={faCircleCheck}
															class="text-emerald-500 mt-0.5 shrink-0 text-xs"
														/>
														<span>{hl}</span>
													</li>
												))}
											</ul>
										</div>

										{/* Verification Action Link */}
										<div class="pt-4 border-t border-gray-100">
											<a
												href={reg.verificationUrl}
												target="_blank"
												rel="noopener noreferrer"
												class="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-xs font-bold text-[#032e92] bg-blue-50 hover:bg-[#032e92] hover:text-white transition-all border border-blue-100"
											>
												<span>{reg.verificationLabel}</span>
												<FontAwesomeIcon
													icon={faArrowUpRightFromSquare}
													class="text-xs"
												/>
											</a>
										</div>
									</div>
								))}
							</div>
						</section>

						{/* =========================================================================
            SECTION 3: Empanelled Mutual Fund AMCs (32 AMCs Table)
         ========================================================================= */}
						<section id="amc-table" class="scroll-mt-28">
							<div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
								<div>
									<div class="flex items-center gap-3 mb-1">
										<div class="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#032e92]">
											<FontAwesomeIcon
												icon={faBuildingColumns}
												class="text-base"
											/>
										</div>
										<h2 class="text-xl sm:text-2xl font-bold text-[#0a192f] tracking-tight">
											Our Empanelled Mutual Fund AMCs
										</h2>
									</div>
									<p class="text-xs sm:text-sm text-gray-600 max-w-2xl mt-1 leading-relaxed">
										We are associated with leading SEBI-registered Asset
										Management Companies (AMCs), providing access to a wide
										range of mutual fund investment opportunities.
									</p>
								</div>

								{/* Total Count Badge */}
								<div class="shrink-0 bg-blue-50 text-[#032e92] px-4 py-2 rounded-xl border border-blue-100 text-xs font-bold self-start md:self-auto">
									Total Empanelled AMCs: {EMPANELLED_AMCS.length}
								</div>
							</div>

							{/* Search & Sort Controls Toolbar */}
							<div class="bg-white rounded-2xl border border-gray-200/80 p-4 mb-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
								{/* Search Input */}
								<div class="relative flex-1">
									<FontAwesomeIcon
										icon={faMagnifyingGlass}
										class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-sm"
									/>
									<input
										type="text"
										value={searchQuery.value}
										onInput={(e) => setSearchQuery(e.target.value)}
										placeholder="Search AMC name or SEBI registration number (e.g. HDFC, MF/044)..."
										class="w-full pl-10 pr-9 py-2.5 bg-[#f8fafd] border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
									/>
									{searchQuery.value && (
										<button
											type="button"
											onClick={() => setSearchQuery("")}
											class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-600 p-1 cursor-pointer"
											title="Clear search"
										>
											<FontAwesomeIcon icon={faXmark} class="text-xs" />
										</button>
									)}
								</div>

								{/* Sort Toggle */}
								<div class="flex items-center gap-2 self-end sm:self-auto">
									<span class="text-xs font-medium text-gray-600 hidden sm:inline">
										Sort:
									</span>
									<button
										type="button"
										onClick={() =>
											setSortOrder(
												sortOrder.value === "asc"
													? "desc"
													: sortOrder.value === "desc"
													? "default"
													: "asc"
											)
										}
										class="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#f8fafd] hover:bg-gray-100 text-xs font-semibold text-gray-900 transition-colors cursor-pointer"
									>
										<FontAwesomeIcon
											icon={
												sortOrder.value === "desc"
													? faArrowUpZA
													: faArrowDownAZ
											}
											class="text-[#032e92]"
										/>
										<span>
											{sortOrder.value === "asc"
												? "Name (A → Z)"
												: sortOrder.value === "desc"
												? "Name (Z → A)"
												: "Default (S.No)"}
										</span>
									</button>
								</div>
							</div>

							{/* Results Summary if Filtering */}
							{searchQuery.value && (
								<div class="text-xs text-gray-600 mb-3 px-1 flex items-center justify-between">
									<span>
										Showing{" "}
										<strong class="text-gray-900">
											{filteredAmcs.value.length}
										</strong>{" "}
										matching AMC(s) for &ldquo;{searchQuery.value}&rdquo;
									</span>
									<button
										type="button"
										onClick={() => setSearchQuery("")}
										class="text-[#032e92] hover:underline font-semibold cursor-pointer"
									>
										Reset Filter
									</button>
								</div>
							)}

							{/* AMC Structured Table */}
							<div class="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
								<div class="overflow-x-auto">
									<table class="w-full text-left border-collapse">
										<thead>
											<tr class="bg-gradient-to-r from-[#032e92] to-[#021d63] text-white text-xs font-bold uppercase">
												<th
													scope="col"
													class="py-4 px-4 sm:px-6 w-16 text-center"
												>
													S. No.
												</th>
												<th scope="col" class="py-4 px-4 sm:px-6">
													Name of AMC
												</th>
												<th scope="col" class="py-4 px-4 sm:px-6">
													SEBI Registration Number
												</th>
												<th
													scope="col"
													class="py-4 px-4 sm:px-6 text-center"
												>
													Status / Verification
												</th>
											</tr>
										</thead>
										<tbody class="divide-y divide-gray-100 text-xs sm:text-sm">
											{filteredAmcs.value.length > 0 ? (
												filteredAmcs.value.map((amc, index) => (
													<tr
														key={amc.sno}
														class="hover:bg-blue-50/40 transition-colors"
													>
														{/* Serial Number */}
														<td class="py-3.5 px-4 sm:px-6 text-center font-bold text-gray-600">
															{index + 1}
														</td>

														{/* AMC Name */}
														<td class="py-3.5 px-4 sm:px-6">
															<div class="font-bold text-gray-900 text-sm sm:text-md">
																{amc.name}
															</div>
															{amc.formerName && (
																<div class="text-xs text-gray-600 mt-0.5">
																	{amc.formerName}
																</div>
															)}
															<div class="text-xs text-gray-600 mt-0.5">
																{amc.amcEntity}
															</div>
														</td>

														{/* SEBI Registration Number */}
														<td class="py-3.5 px-4 sm:px-6">
															<div class="inline-flex items-center gap-2 bg-[#f8fafd] border border-blue-100/90 px-3 py-1.5 rounded-xl font-mono text-xs font-bold text-[#032e92]">
																<span>{amc.sebiReg}</span>
																<button
																	type="button"
																	onClick={() =>
																		handleCopy(
																			amc.sebiReg,
																			`sebi-${amc.sno}`
																		)
																	}
																	class="text-gray-600 hover:text-[#032e92] cursor-pointer"
																	title="Copy SEBI registration number"
																>
																	<FontAwesomeIcon
																		icon={
																			copiedKey.value ===
																			`sebi-${amc.sno}`
																				? faCheck
																				: faCopy
																		}
																		class={
																			copiedKey.value ===
																			`sebi-${amc.sno}`
																				? "text-emerald-600"
																				: ""
																		}
																	/>
																</button>
															</div>
														</td>

														{/* Verification Status */}
														<td class="py-3.5 px-4 sm:px-6 text-center">
															<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
																<FontAwesomeIcon
																	icon={faCircleCheck}
																	class="text-xs text-emerald-600"
																/>
																<span>SEBI Registered</span>
															</span>
														</td>
													</tr>
												))
											) : (
												<tr>
													<td
														colSpan={4}
														class="py-12 text-center text-gray-600"
													>
														<FontAwesomeIcon
															icon={faCircleInfo}
															class="text-2xl text-gray-300 mb-2 block mx-auto"
														/>
														<p class="text-sm font-semibold text-gray-900">
															No matching Asset Management Company
															found
														</p>
														<p class="text-xs text-gray-600 mt-1">
															Please try modifying your search query.
														</p>
													</td>
												</tr>
											)}
										</tbody>
									</table>
								</div>

								{/* Table Footer Verification Note */}
								<div class="bg-[#f8fafd] p-4 sm:p-5 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-600">
									<div class="flex items-center gap-2">
										<FontAwesomeIcon
											icon={faShieldHalved}
											class="text-[#032e92]"
										/>
										<span>
											All SEBI registration numbers verified against official
											SEBI and AMFI mutual fund directories.
										</span>
									</div>
									<a
										href="https://www.sebi.gov.in/intermediaries.html"
										target="_blank"
										rel="noopener noreferrer"
										class="text-[#032e92] font-semibold hover:underline inline-flex items-center gap-1 shrink-0"
									>
										<span>Verify on SEBI Website</span>
										<FontAwesomeIcon
											icon={faArrowUpRightFromSquare}
											class="text-[10px]"
										/>
									</a>
								</div>
							</div>
						</section>

						{/* =========================================================================
            SECTION 4: Grievance Redressal
         ========================================================================= */}
						<section id="grievance" class="scroll-mt-28">
							<div class="flex items-center gap-3 mb-6">
								<div class="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#032e92]">
									<FontAwesomeIcon icon={faShieldHalved} class="text-base" />
								</div>
								<div>
									<h2 class="text-xl sm:text-2xl font-bold text-[#0a192f] tracking-tight">
										Grievance Redressal Mechanism
									</h2>
									<p class="text-xs sm:text-sm text-gray-600">
										Transparent multi-tier escalation pathway and official
										regulatory complaint portals.
									</p>
								</div>
							</div>

							<div class="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
								{/* Officer Details Card Header */}
								<div class="p-6 sm:p-8 bg-gradient-to-br from-[#032e92] to-[#021d63] text-white">
									<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
										<div>
											<span class="text-[10px] uppercase font-bold tracking-widest text-blue-200 bg-white/10 px-2.5 py-1 rounded-md inline-block mb-2">
												Designated Regulatory Authority
											</span>
											<h3 class="text-xl sm:text-2xl font-bold tracking-tight">
												{GRIEVANCE_REDRESSAL.officerName}
											</h3>
											<p class="text-xs sm:text-sm text-blue-100 mt-0.5">
												{GRIEVANCE_REDRESSAL.designation} •{" "}
												{GRIEVANCE_REDRESSAL.firmName}
											</p>
										</div>

										<div class="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/15 text-xs text-blue-100 space-y-1">
											<div>
												<span class="font-semibold text-white">
													Resolution Target:
												</span>{" "}
												{GRIEVANCE_REDRESSAL.timeline}
											</div>
											<div>
												<span class="font-semibold text-white">
													Working Hours:
												</span>{" "}
												{GRIEVANCE_REDRESSAL.officeHours}
											</div>
										</div>
									</div>

									{/* Direct Contacts Grid */}
									<div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/15 text-xs">
										<div class="bg-white/10 rounded-xl p-3 border border-white/10">
											<span class="text-blue-200 block text-[10px] uppercase font-bold">
												Email (Grievances)
											</span>
											<a
												href={`mailto:${GRIEVANCE_REDRESSAL.email}`}
												class="font-semibold text-white hover:underline mt-0.5 block"
											>
												{GRIEVANCE_REDRESSAL.email}
											</a>
										</div>
										<div class="bg-white/10 rounded-xl p-3 border border-white/10">
											<span class="text-blue-200 block text-[10px] uppercase font-bold">
												Telephone Helpline
											</span>
											<a
												href="tel:+919990243143"
												class="font-semibold text-white hover:underline mt-0.5 block"
											>
												{GRIEVANCE_REDRESSAL.phone}
											</a>
										</div>
										<div class="bg-white/10 rounded-xl p-3 border border-white/10">
											<span class="text-blue-200 block text-[10px] uppercase font-bold">
												Postal Address
											</span>
											<span class="font-medium text-white line-clamp-2 mt-0.5 block">
												{GRIEVANCE_REDRESSAL.address}
											</span>
										</div>
									</div>
								</div>

								{/* 3-Level Step-by-Step Escalation Hierarchy */}
								<div class="p-6 sm:p-8 border-b border-gray-100">
									<h4 class="text-sm sm:text-base font-bold text-[#0a192f] mb-4">
										Escalation Hierarchy for Investor Grievances
									</h4>

									<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
										{GRIEVANCE_REDRESSAL.escalationSteps.map((step, idx) => (
											<div
												key={idx}
												class="bg-[#f8fafd] p-4 sm:p-5 rounded-2xl border border-gray-100 relative"
											>
												<span class="text-xs font-bold text-[#032e92] bg-blue-100/70 px-2.5 py-0.5 rounded-full inline-block mb-2">
													{step.level}
												</span>
												<h5 class="text-sm font-bold text-gray-900 mb-1.5">
													{step.title}
												</h5>
												<p class="text-xs text-gray-600 leading-relaxed">
													{step.desc}
												</p>
											</div>
										))}
									</div>
								</div>

								{/* Regulatory Portals (SCORES & SMART ODR) */}
								<div class="p-6 sm:p-8 bg-gray-50/70">
									<h4 class="text-xs font-bold uppercase text-gray-600 mb-4">
										Official Regulatory Investor Grievance Portals
									</h4>
									<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
										{GRIEVANCE_REDRESSAL.externalPortals.map((portal, idx) => (
											<a
												key={idx}
												href={portal.url}
												target="_blank"
												rel="noopener noreferrer"
												class="bg-white p-4 rounded-xl border border-gray-200/80 hover:border-[#032e92] hover:shadow-xs transition-all group flex flex-col justify-between"
											>
												<div>
													<div class="flex items-center justify-between mb-1.5">
														<span class="text-xs font-bold text-gray-900 group-hover:text-[#032e92] transition-colors">
															{portal.name}
														</span>
														<FontAwesomeIcon
															icon={faArrowUpRightFromSquare}
															class="text-[10px] text-gray-600 group-hover:text-[#032e92]"
														/>
													</div>
													<p class="text-xs text-gray-600 leading-relaxed">
														{portal.desc}
													</p>
												</div>
											</a>
										))}
									</div>
								</div>
							</div>
						</section>

						{/* =========================================================================
            SECTION 5: Important Regulatory Disclaimer
         ========================================================================= */}
						<section id="disclaimer" class="scroll-mt-28">
							<div class="bg-amber-50/50 rounded-2xl sm:rounded-3xl border border-amber-200/80 p-6 sm:p-8 shadow-xs">
								<div class="flex items-start gap-3 mb-4">
									<div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
										<FontAwesomeIcon
											icon={faTriangleExclamation}
											class="text-base"
										/>
									</div>
									<div>
										<h2 class="text-lg sm:text-xl font-bold text-gray-900 tracking-tight">
											Important Regulatory &amp; Statutory Disclaimer
										</h2>
										<p class="text-xs text-gray-600">
											Please read the following statutory information
											carefully before relying on any website content or
											investment products.
										</p>
									</div>
								</div>

								<div class="space-y-4 text-xs sm:text-sm text-gray-900 leading-relaxed divide-y divide-amber-200/60 pt-2">
									<p class="pt-2">
										<strong>
											1. Mutual Fund &amp; SIF Distribution Status:
										</strong>{" "}
										{STATUTORY_DISCLAIMER.mfdDisclaimer}
									</p>
									<p class="pt-3">
										<strong>
											2. Distinction Between Distribution &amp; Investment
											Advice:
										</strong>{" "}
										{STATUTORY_DISCLAIMER.noAdvisoryDisclaimer}
									</p>
									<p class="pt-3">
										<strong>3. Market Risk Warning:</strong>{" "}
										{STATUTORY_DISCLAIMER.marketRiskDisclaimer}
									</p>
									<p class="pt-3">
										<strong>4. No Guaranteed Returns:</strong>{" "}
										{STATUTORY_DISCLAIMER.noGuaranteeDisclaimer}
									</p>
									<p class="pt-3">
										<strong>5. Commission Disclosure:</strong>{" "}
										{STATUTORY_DISCLAIMER.commissionDisclosure}
									</p>
									<p class="pt-3">
										<strong>6. Investor Discretion &amp; Suitability:</strong>{" "}
										{STATUTORY_DISCLAIMER.suitabilityDisclaimer}
									</p>
								</div>
							</div>
						</section>
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default RegulatoryDisclosures;
</script>
