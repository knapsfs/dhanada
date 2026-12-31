<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faFilePdf, faDownload, faEye, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
const docTypeColors = {
	Factsheet: "bg-blue-50 border-blue-100 text-blue-700",
	SID: "bg-purple-50 border-purple-100 text-purple-700",
	KIM: "bg-green-50 border-green-100 text-green-700",
	SAI: "bg-amber-50 border-amber-100 text-amber-700",
};
const docTitles = {
	factsheet: "Scheme Factsheet",
	kim: "Key Information Memorandum (KIM)",
	sai: "Statement of Additional Information (SAI)",
	isid: "Scheme Information Document (SID)",
};
const docTypes = {
	factsheet: "Factsheet",
	kim: "KIM",
	sai: "SAI",
	isid: "SID",
};
const DocumentsSection = defineComponent({
	name: "DocumentsSection",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		return () => {
			// Convert the documents object into an array of document objects
			const availableDocs = Object.entries(fund.value.documents || {})
				.filter(([key, url]) => url)
				.map(([key, url]) => ({
					type: docTypes[key] || "Document",
					name: docTitles[key] || key.toUpperCase(),
					url: url,
					date: "Latest",
					size: "PDF",
				}));
			if (availableDocs.length === 0) {
				return (
					<section id="documents" class="scroll-mt-32">
						<motion.div
							elementRef={ref}
							initial={{
								opacity: 0,
								y: 24,
							}}
							animate={
								inView.value
									? {
											opacity: 1,
											y: 0,
									  }
									: {}
							}
							transition={{
								duration: 0.6,
							}}
							class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-8 text-center"
						>
							<FontAwesomeIcon
								icon={faCircleInfo}
								class="text-gray-300 text-3xl mb-3"
							/>
							<h3 class="font-bold text-gray-900 mb-1">Documents Unavailable</h3>
							<p class="text-sm text-gray-600">
								No regulatory documents are currently available for this scheme.
							</p>
						</motion.div>
					</section>
				);
			}
			return (
				<section id="documents" class="scroll-mt-32">
					<motion.div
						elementRef={ref}
						initial={{
							opacity: 0,
							y: 24,
						}}
						animate={
							inView.value
								? {
										opacity: 1,
										y: 0,
								  }
								: {}
						}
						transition={{
							duration: 0.6,
						}}
						class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 lg:p-8"
					>
						<div class="flex items-center gap-2 mb-6">
							<div class="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center">
								<FontAwesomeIcon icon={faFilePdf} class="text-red-600 text-sm" />
							</div>
							<h2 class="text-xl font-bold text-gray-900">Documents</h2>
						</div>

						<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
							{availableDocs.map((doc, i) => {
								const style =
									docTypeColors[doc.type] ||
									"bg-gray-50 border-gray-100 text-gray-900";
								return (
									<motion.div
										key={i}
										initial={{
											opacity: 0,
											scale: 0.95,
										}}
										animate={
											inView.value
												? {
														opacity: 1,
														scale: 1,
												  }
												: {}
										}
										transition={{
											delay: i * 0.07,
											duration: 0.4,
										}}
										class="group border border-[#e8edf7] rounded-2xl p-4 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 hover:border-[#032e92]/20 cursor-pointer"
									>
										{/* PDF Icon */}
										<div
											class={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-3 group-hover:scale-110 transition-transform ${style}`}
										>
											<FontAwesomeIcon icon={faFilePdf} class="text-xl" />
										</div>

										{/* Type badge */}
										<span
											class={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${style} mb-2 inline-block`}
										>
											{doc.type}
										</span>

										{/* Name */}
										<p class="text-sm font-bold text-gray-900 leading-snug mb-1 group-hover:text-[#032e92] transition-colors line-clamp-2">
											{doc.name}
										</p>
										<p class="text-[10px] text-gray-600 font-medium mb-4">
											{doc.date} • {doc.size}
										</p>

										{/* Actions */}
										<div class="flex gap-2">
											<a
												href={doc.url}
												target="_blank"
												rel="noreferrer"
												class="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#032e92] text-white text-xs font-semibold hover:bg-[#021d63] transition-all shadow-sm shadow-blue-900/20"
											>
												<FontAwesomeIcon
													icon={faDownload}
													class="text-[10px]"
												/>
												Download
											</a>
											<a
												href={doc.url}
												target="_blank"
												rel="noreferrer"
												class="w-9 h-8 flex items-center justify-center rounded-xl border border-[#e8edf7] text-gray-600 hover:border-[#032e92] hover:text-[#032e92] transition-all"
											>
												<FontAwesomeIcon icon={faEye} class="text-xs" />
											</a>
										</div>
									</motion.div>
								);
							})}
						</div>
					</motion.div>
				</section>
			);
		};
	},
});
export default DocumentsSection;
</script>
