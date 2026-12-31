<script lang="jsx">
import { defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faFacebookF,
	faLinkedinIn,
	faInstagram,
	faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { faLocationDot, faPhone, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import logo from "@site/assets/knaps-logo.webp";
const Footer = defineComponent({
	name: "Footer",
	inheritAttrs: false,
	setup() {
		return () => {
			const currentYear = new Date().getFullYear();
			return (
				<footer class="bg-[#1a1a1a] pt-24 pb-8 relative overflow-hidden">
					{/* Decorative gradient */}
					<div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#032e92] via-[#c10000] to-[#032e92]"></div>

					<div class="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
						<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 mb-10 sm:mb-12">
							{/* Company Info - Takes 2 columns */}
							<div class="lg:col-span-2">
								<Link to="/" class="flex items-center group mb-6 inline-flex">
									<img
										src={logo}
										alt="Knaps"
										class="h-14 md:h-14 w-auto group-hover:scale-105 transition-all duration-300 brightness-0 invert opacity-90 hover:opacity-100"
									/>
								</Link>

								<p class="text-gray-400 text-sm leading-relaxed mb-6 pr-4">
									At KNAPS, we believe investing should be simple, transparent,
									and focused on helping investors achieve their financial goals.
									With a wide range of investment products across Mutual Funds,
									SIF, PMS, AIF, NPS, Post Office Deposits, and more, we help
									investors find products that align with their goals, risk
									profile, and investment horizon.
								</p>

								<div class="space-y-3 mb-8 text-sm">
									<div>
										<p class="text-gray-300 font-semibold">
											AMFI registered Mutual Fund Distributor
										</p>
										<p class="text-gray-400 mt-0.5">
											ARN - 367144 Validity: 04-AUG-2026 To 03-AUG-2029
										</p>
									</div>
									<div>
										<p class="text-gray-300 font-semibold">
											AMFI registered SIF Distributor
										</p>
										<p class="text-gray-400 mt-0.5">
											ARN - 367144 Validity: 23-OCT-2026 To 22-OCT-2029
										</p>
									</div>
								</div>

								<div class="flex gap-4">
									<a
										href="https://www.facebook.com/people/KNAPS-Be-Financially-Free/61596409281261/"
										target="_blank"
										rel="noopener noreferrer"
										class="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-[#032e92] hover:text-white hover:border-[#032e92] transition-all duration-300"
									>
										<FontAwesomeIcon icon={faFacebookF} />
									</a>
									<a
										href="https://www.linkedin.com/company/knaps-private-limited/"
										target="_blank"
										rel="noopener noreferrer"
										class="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-[#032e92] hover:text-white hover:border-[#032e92] transition-all duration-300"
									>
										<FontAwesomeIcon icon={faLinkedinIn} />
									</a>
									<a
										href="https://www.instagram.com/knaps_be_financially_free/"
										target="_blank"
										rel="noopener noreferrer"
										class="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-[#c10000] hover:text-white hover:border-[#c10000] transition-all duration-300"
									>
										<FontAwesomeIcon icon={faInstagram} />
									</a>
									<a
										href="https://www.youtube.com/@Knaps_Be_Financially_Free"
										target="_blank"
										rel="noopener noreferrer"
										aria-label="YouTube"
										class="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-[#c10000] hover:text-white hover:border-[#c10000] transition-all duration-300"
									>
										<FontAwesomeIcon icon={faYoutube} />
									</a>
								</div>
							</div>

							{/* Products */}
							<div>
								<h4 class="text-white font-bold mb-6">Products</h4>
								<ul class="space-y-3">
									<li>
										<Link
											to="/mutual-funds"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Mutual Funds
										</Link>
									</li>
									<li>
										<Link
											to="/sif"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											SIF
										</Link>
									</li>
									<li>
										<Link
											to="/products/nps"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											NPS
										</Link>
									</li>
									<li>
										<Link
											to="/products/post-office-small-savings-schemes"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Post Office Small Savings
										</Link>
									</li>
									<li>
										<Link
											to="/products/fixed-income-products"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Fixed Income Products
										</Link>
									</li>
									<li>
										<Link
											to="/products/life-insurance"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Life Insurance
										</Link>
									</li>
									<li>
										<Link
											to="/products/health-insurance"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Health Insurance
										</Link>
									</li>
									<li>
										<Link
											to="/products/general-insurance"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											General Insurance
										</Link>
									</li>
								</ul>
							</div>

							{/* Resources */}
							<div>
								<h4 class="text-white font-bold mb-6">Disclosures</h4>
								<ul class="space-y-4">
									{/* <li><Link to="/regulatory-disclosures" className="text-gray-400 hover:text-white text-sm transition-colors">Regulatory Disclosures</Link></li> */}
									<li>
										<Link
											to="https://www.sebi.gov.in/filings/mutual-funds.html"
											target="_blank"
											rel="noopener noreferrer"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											SID/SAI/KIM
										</Link>
									</li>
									<li>
										<Link
											to="https://www.amfiindia.com/uploads/Revised_Codeof_Conductfor_Mutual_Fund_Distributors_April2022_57d91fe1c4.pdf"
											target="_blank"
											rel="noopener noreferrer"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Code of Conduct
										</Link>
									</li>
									<li>
										<Link
											to="https://www.sebi.gov.in/"
											target="_blank"
											rel="noopener noreferrer"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											SEBI Circulars
										</Link>
									</li>
									<li>
										<Link
											to="https://www.amfiindia.com/investor/knowledge-center-info?zoneName=riskInMutualFunds"
											target="_blank"
											rel="noopener noreferrer"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											AMFI Risk Factors
										</Link>
									</li>
									<li>
										<Link
											to="https://docs.google.com/forms/d/e/1FAIpQLScFM3VyKSdT0JXJCSW75ZYfSpFuzlQVEzR1VB4M_T6AhssOkA/viewform"
											target="_blank"
											rel="noopener noreferrer"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Risk Profiler
										</Link>
									</li>
									<li>
										<Link
											to="https://docs.google.com/forms/d/e/1FAIpQLScsCHBPgZgxA8gngLvwJNd6VjO_ec6mCW9Fdu3C4HsvRl55mA/viewform"
											target="_blank"
											rel="noopener noreferrer"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Risk Factors
										</Link>
									</li>
									<li>
										<Link
											to="https://docs.google.com/spreadsheets/d/1iJwaJMttwF00wH_OfAtELi5j0vO26nrt/edit?gid=115017046#gid=115017046"
											target="_blank"
											rel="noopener noreferrer"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Income disclosure
										</Link>
									</li>
								</ul>
							</div>

							{/* Calculators - Right to Resources */}
							<div>
								<h4 class="text-white font-bold mb-6">Calculators</h4>
								<ul class="space-y-3.5">
									<li>
										<Link
											to="/calculators/sip"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											SIP Calculator
										</Link>
									</li>
									<li>
										<Link
											to="/calculators/step-up-sip"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Step-Up SIP
										</Link>
									</li>
									<li>
										<Link
											to="/calculators/swp"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											SWP Calculator
										</Link>
									</li>
									<li>
										<Link
											to="/calculators/lumpsum"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Lumpsum Calculator
										</Link>
									</li>
									<li>
										<Link
											to="/calculators/sip-lumpsum"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											SIP + Lump Sum
										</Link>
									</li>
									<li>
										<Link
											to="/calculators/retirement"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Retirement
										</Link>
									</li>
									<li>
										<Link
											to="/calculators/future-value"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											Future Value
										</Link>
									</li>
								</ul>
							</div>

							{/* Contact Us */}
							<div>
								<h4 class="text-white font-bold mb-6">Contact Us</h4>
								<ul class="space-y-4 mb-10">
									<li class="flex items-start gap-3">
										<FontAwesomeIcon
											icon={faLocationDot}
											class="text-[#99a1af] mt-1 flex-shrink-0"
										/>
										<span class="text-gray-400 text-sm">
											DG-206A, DLF Galleria, Plot No 1B, Mayur Vihar Phase -
											1, East Delhi, Delhi - 110091
										</span>
									</li>
									<li class="flex items-center gap-3">
										<FontAwesomeIcon
											icon={faPhone}
											class="text-[#99a1af] flex-shrink-0"
										/>
										<a
											href="tel:+919990243143"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											(+91) 9990243143
										</a>
									</li>
									<li class="flex items-center gap-3">
										<FontAwesomeIcon
											icon={faEnvelope}
											class="text-[#99a1af] flex-shrink-0"
										/>
										<a
											href="mailto:connect@knaps.in"
											class="text-gray-400 hover:text-white text-sm transition-colors"
										>
											connect@knaps.in
										</a>
									</li>
								</ul>
							</div>
						</div>

						{/* Bottom Bar */}
						<div class="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
							<p class="text-gray-400 text-sm text-center md:text-left">
								&copy; {currentYear} Knaps Private Limited. All rights reserved.
								AMFI Registered : ARN-367144.
							</p>
							<div class="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-2 text-sm text-gray-400">
								{/* <Link to="/regulatory-disclosures" className="hover:text-white transition-colors">Regulatory Disclosures</Link> */}
								<Link
									to="/privacy-policy"
									class="hover:text-white transition-colors"
								>
									Privacy Policy
								</Link>
								<Link
									to="/terms-and-conditions"
									class="hover:text-white transition-colors"
								>
									Terms &amp; Conditions
								</Link>
							</div>
						</div>

						{/* Regulatory Disclaimer */}
						<div id="disclaimer" class="pt-6 mt-6 border-t border-white/5  max-w-7xl">
							<p class="text-sm text-gray-400 leading-relaxed">
								<span class="font-semibold text-gray-400">Disclaimer:</span> The
								information, data, tools, and analytics provided on this website
								are for informational and educational purposes only and do not
								constitute investment advice or recommendations. Investments in
								mutual funds are subject to market risks. Please read all
								scheme-related documents carefully before investing.
							</p>
						</div>
					</div>
				</footer>
			);
		};
	},
});
export default Footer;
</script>
