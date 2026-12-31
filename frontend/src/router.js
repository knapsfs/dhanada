import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
	history: createWebHistory(),
	scrollBehavior: () => ({ top: 0, left: 0 }),
	routes: [
		{ path: "/", component: () => import("@site/pages/Home.vue") },
		{ path: "/about", component: () => import("@site/pages/AboutUs.vue") },
		{ path: "/products", component: () => import("@site/pages/Products.vue") },
		{
			path: "/blog/:category/:slug",
			component: () => import("@site/blogs/pages/BlogDetails.vue"),
		},
		{
			path: "/blogs/:category/:slug",
			component: () => import("@site/blogs/pages/BlogDetails.vue"),
		},
		{ path: "/blogs", component: () => import("@site/blogs/pages/Blogs.vue") },
		{ path: "/blog", component: () => import("@site/blogs/pages/Blogs.vue") },
		{ path: "/blogs/:category", component: () => import("@site/blogs/pages/Blogs.vue") },
		{ path: "/blog/:category", component: () => import("@site/blogs/pages/Blogs.vue") },
		{
			path: "/blogs/category/:category",
			component: () => import("@site/blogs/pages/Blogs.vue"),
		},
		{
			path: "/sif-vs-mutual-funds",
			redirect: "/blog/mutual-funds/what’s-the-difference-between-sif-and-mutual-funds",
		},
		{ path: "/author", component: () => import("@site/blogs/pages/AuthorPage.vue") },
		{ path: "/author/:slug", component: () => import("@site/blogs/pages/AuthorPage.vue") },
		{
			path: "/blogs/author/:slug",
			component: () => import("@site/blogs/pages/AuthorPage.vue"),
		},
		{ path: "/contact", component: () => import("@site/pages/ContactUs.vue") },
		{ path: "/contact-us", component: () => import("@site/pages/ContactUs.vue") },
		{ path: "/privacy-policy", component: () => import("@site/pages/PrivacyPolicy.vue") },
		{
			path: "/terms-and-conditions",
			component: () => import("@site/pages/TermsAndConditions.vue"),
		},
		{
			path: "/regulatory-disclosures",
			component: () => import("@site/pages/RegulatoryDisclosures.vue"),
		},
		{ path: "/sif", component: () => import("@site/products/sif/pages/SifHome.vue") },
		{
			path: "/sif/:fundCode",
			component: () => import("@site/products/sif/pages/SifFundDetails.vue"),
		},
		{
			path: "/calculators/sip",
			component: () => import("@site/calculators/pages/SipCalculator.vue"),
		},
		{
			path: "/calculators/step-up-sip",
			component: () => import("@site/calculators/pages/StepUpSipCalculator.vue"),
		},
		{
			path: "/calculators/swp",
			component: () => import("@site/calculators/pages/SwpCalculator.vue"),
		},
		{
			path: "/calculators/lumpsum",
			component: () => import("@site/calculators/pages/LumpsumCalculator.vue"),
		},
		{
			path: "/calculators/retirement",
			component: () => import("@site/calculators/pages/RetirementCalculator.vue"),
		},
		{
			path: "/calculators/future-value",
			component: () => import("@site/calculators/pages/FutureValueCalculatorPage.vue"),
		},
		{
			path: "/calculators/sip-lumpsum",
			component: () => import("@site/calculators/pages/SipLumpsumCalculator.vue"),
		},
		{
			path: "/life-insurance",
			component: () => import("@site/products/life-insurance/pages/LifeInsurance.vue"),
		},
		{
			path: "/products/life-insurance",
			component: () => import("@site/products/life-insurance/pages/LifeInsurance.vue"),
		},
		{
			path: "/general-insurance",
			component: () => import("@site/products/general-insurance/pages/GeneralInsurance.vue"),
		},
		{
			path: "/products/general-insurance",
			component: () => import("@site/products/general-insurance/pages/GeneralInsurance.vue"),
		},
		{
			path: "/health-insurance",
			component: () => import("@site/products/health-insurance/pages/HealthInsurance.vue"),
		},
		{
			path: "/products/health-insurance",
			component: () => import("@site/products/health-insurance/pages/HealthInsurance.vue"),
		},
		{
			path: "/fixed-income-products",
			component: () => import("@site/products/fixed-income/pages/FixedIncomeProducts.vue"),
		},
		{
			path: "/products/fixed-income-products",
			component: () => import("@site/products/fixed-income/pages/FixedIncomeProducts.vue"),
		},
		{
			path: "/nps",
			component: () => import("@site/products/nps/pages/NationalPensionSystem.vue"),
		},
		{
			path: "/national-pension-system",
			component: () => import("@site/products/nps/pages/NationalPensionSystem.vue"),
		},
		{
			path: "/products/nps",
			component: () => import("@site/products/nps/pages/NationalPensionSystem.vue"),
		},
		{
			path: "/products/national-pension-system",
			component: () => import("@site/products/nps/pages/NationalPensionSystem.vue"),
		},
		{
			path: "/mutual-funds",
			component: () => import("@site/products/mutual-funds/pages/MutualFunds.vue"),
		},
		{
			path: "/funds",
			component: () => import("@site/products/mutual-funds/pages/MutualFunds.vue"),
		},
		{
			path: "/mutual-fund",
			component: () => import("@site/products/mutual-funds/pages/MutualFunds.vue"),
		},
		{
			path: "/products/mutual-funds",
			component: () => import("@site/products/mutual-funds/pages/MutualFunds.vue"),
		},
		{
			path: "/post-office-small-savings-schemes",
			component: () => import("@site/products/small-savings/pages/SmallSavingsSchemes.vue"),
		},
		{
			path: "/products/post-office-small-savings-schemes",
			component: () => import("@site/products/small-savings/pages/SmallSavingsSchemes.vue"),
		},
		{
			path: "/knaps-crm",
			component: () => import("@site/legacy-crm/pages/KnapsCrmPortal.vue"),
		},
		{
			path: "/knaps-crm/:pathMatch(.*)*",
			component: () => import("@site/legacy-crm/pages/KnapsCrmPortal.vue"),
		},
		{ path: "/crm", component: () => import("@site/legacy-crm/pages/KnapsCrmPortal.vue") },
		{
			path: "/crm/:pathMatch(.*)*",
			component: () => import("@site/legacy-crm/pages/KnapsCrmPortal.vue"),
		},
		{
			path: "/forms/risk-profiler/:token",
			component: () => import("@site/forms/pages/RiskProfilerWorkflowPage.vue"),
		},
		{
			path: "/forms/client-onboarding/:token",
			component: () => import("@site/forms/pages/ClientOnboardingWorkflowPage.vue"),
		},
		{
			path: "/forms/combined-onboarding/:token",
			component: () => import("@site/forms/pages/CombinedOnboardingWorkflowPage.vue"),
		},
	],
});
