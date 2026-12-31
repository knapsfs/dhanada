<script lang="jsx">
import { computed, watchEffect, defineComponent } from "vue";
import { useRoute } from "vue-router";
import { SITE_DOMAIN, COMPANY_INFO, getCanonicalUrl, PAGE_SEO } from "@site/components/seo/seoConfig.js";

/**
 * Helper to match an active pathname to its PAGE_SEO entry in seoConfig.js
 */
export function getSeoForPath(pathname) {
  if (!pathname) return PAGE_SEO.home;
  const clean = pathname.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  for (const key of Object.keys(PAGE_SEO)) {
    const item = PAGE_SEO[key];
    const itemPath = (item.canonicalPath || "").replace(/\/+$/, "") || "/";
    if (itemPath === clean) return item;
  }
  // Route prefixes for dynamic sections
  if (clean.startsWith("/blogs")) return PAGE_SEO.blogs;
  if (clean.startsWith("/calculators/sip-calculator")) return PAGE_SEO.sipCalculator;
  if (clean.startsWith("/calculators/step-up-sip-calculator")) return PAGE_SEO.stepUpSipCalculator;
  if (clean.startsWith("/calculators/swp-calculator")) return PAGE_SEO.swpCalculator;
  if (clean.startsWith("/calculators/retirement-planning-calculator")) return PAGE_SEO.retirementCalculator;
  if (clean.startsWith("/calculators/marriage-planning-calculator")) return PAGE_SEO.marriageCalculator;
  if (clean.startsWith("/calculators/education-planning-calculator")) return PAGE_SEO.educationCalculator;
  if (clean.startsWith("/calculators")) return PAGE_SEO.calculators;
  return PAGE_SEO.home;
}

/**
 * Clean Head Manager Component for KNAPS
 *
 * Automatically pulls metadata from src/components/seo/seoConfig.js:
 * 1. Checks `pageKey` (e.g. pageKey="mutualFunds") or matches current URL path against PAGE_SEO.
 * 2. Any explicit props passed (<SEO title="..." />) will override the config defaults.
 * 3. Updates document.title, description, keywords, canonical link, OG, Twitter, and JSON-LD schema.

 */
const SEO = defineComponent({
  name: "SEO",
  inheritAttrs: false,
  props: ["pageKey", "title", "description", "canonicalUrl", "canonicalPath", "keywords", "primaryKeyword", "secondaryKeywords", "ogType", "ogImage", "ogImageAlt", "robots", "publishedTime", "modifiedTime", "author", "section", "schema", "breadcrumbs"],
  setup(props) {
    const pageKey = computed(() => props.pageKey);
    const title = computed(() => props.title);
    const description = computed(() => props.description);
    const canonicalUrl = computed(() => props.canonicalUrl);
    const canonicalPath = computed(() => props.canonicalPath);
    const keywords = computed(() => props.keywords);
    const primaryKeyword = computed(() => props.primaryKeyword);
    const secondaryKeywords = computed(() => props.secondaryKeywords);
    const ogType = computed(() => props.ogType);
    const ogImage = computed(() => props.ogImage);
    const ogImageAlt = computed(() => props.ogImageAlt);
    const robots = computed(() => props.robots === undefined ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" : props.robots);
    const publishedTime = computed(() => props.publishedTime);
    const modifiedTime = computed(() => props.modifiedTime);
    const author = computed(() => props.author);
    const section = computed(() => props.section);
    const schema = computed(() => props.schema);
    const breadcrumbs = computed(() => props.breadcrumbs === undefined ? [] : props.breadcrumbs);
    const location = useRoute();
    let previousMetadata;
    watchEffect(() => {
      const currentPath = canonicalPath.value || location?.path || "/";

      // 1. Automatically find configuration from seoConfig.js
      const pageConfig = pageKey.value && PAGE_SEO[pageKey.value] || getSeoForPath(currentPath);

      // 2. Determine active canonical URL
      const activeCanonical = canonicalUrl.value || getCanonicalUrl(canonicalPath.value || pageConfig?.canonicalPath || location.path);

      // 3. Determine title & description: Explicit prop takes priority; otherwise uses seoConfig.js
      const rawTitle = title.value || pageConfig?.title || PAGE_SEO.home.title;
      const finalTitle = rawTitle.includes("KNAPS") ? rawTitle : `${rawTitle} | KNAPS`;
      const finalDescription = description.value || pageConfig?.description || PAGE_SEO.home.description;

      // 4. Image defaults
      const finalOgImage = ogImage.value || COMPANY_INFO.defaultOgImage;
      const finalOgImageAlt = ogImageAlt.value || COMPANY_INFO.defaultOgImageAlt;

      // 5. Assemble keywords: Prop takes priority, otherwise uses seoConfig.js
      let rawKeywords = keywords.value;
      if (!rawKeywords && (primaryKeyword.value || secondaryKeywords.value)) {
        rawKeywords = [primaryKeyword.value, ...(Array.isArray(secondaryKeywords.value) ? secondaryKeywords.value : secondaryKeywords.value ? [secondaryKeywords.value] : [])].filter(Boolean);
      }
      if (!rawKeywords && pageConfig?.keywords) {
        rawKeywords = pageConfig.keywords;
      } else if (!rawKeywords && (pageConfig?.primaryKeyword || pageConfig?.secondaryKeywords)) {
        rawKeywords = [pageConfig.primaryKeyword, ...(Array.isArray(pageConfig.secondaryKeywords) ? pageConfig.secondaryKeywords : pageConfig.secondaryKeywords ? [pageConfig.secondaryKeywords] : [])].filter(Boolean);
      }
      const keywordsStr = Array.isArray(rawKeywords) ? rawKeywords.filter(Boolean).join(", ") : rawKeywords || "";
      const finalOgType = ogType.value || pageConfig?.ogType || "website";

      // 5. Build JSON-LD schema
      const schemaGraph = [];
      if (breadcrumbs.value && breadcrumbs.value.length > 0) {
        schemaGraph.push({
          "@type": "BreadcrumbList",
          "@id": `${activeCanonical}#breadcrumb`,
          "itemListElement": breadcrumbs.value.map((crumb, idx) => ({
            "@type": "ListItem",
            "position": idx + 1,
            "name": crumb.name,
            "item": crumb.url ? crumb.url.startsWith("http") ? crumb.url : `${SITE_DOMAIN}${crumb.url}` : activeCanonical
          }))
        });
      }
      if (schema.value) {
        if (Array.isArray(schema.value)) {
          schemaGraph.push(...schema.value);
        } else {
          schemaGraph.push(schema.value);
        }
      } else if (finalOgType === "article") {
        schemaGraph.push({
          "@type": "BlogPosting",
          "@id": `${activeCanonical}#article`,
          "headline": finalTitle,
          "description": finalDescription,
          "image": [finalOgImage],
          "datePublished": publishedTime.value || new Date().toISOString(),
          "dateModified": modifiedTime.value || publishedTime.value || new Date().toISOString(),
          "author": {
            "@type": "Person",
            "name": author.value || "KNAPS Research Team",
            "url": `${SITE_DOMAIN}/author`
          },
          "publisher": {
            "@type": "Organization",
            "name": COMPANY_INFO.name,
            "url": SITE_DOMAIN,
            "logo": {
              "@type": "ImageObject",
              "url": COMPANY_INFO.defaultOgImage
            }
          },
          "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": activeCanonical
          }
        });
      } else {
        schemaGraph.push({
          "@type": "WebPage",
          "@id": `${activeCanonical}#webpage`,
          "url": activeCanonical,
          "name": finalTitle,
          "description": finalDescription,
          "isPartOf": {
            "@type": "WebSite",
            "@id": `${SITE_DOMAIN}/#website`,
            "name": COMPANY_INFO.shortName,
            "url": SITE_DOMAIN
          },
          "inLanguage": "en-IN"
        });
      }
      const jsonLdString = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": schemaGraph
      });

      // Client-Side DOM Synchronization Hook

      // 1. Page Title
      // A parent may create fresh breadcrumb arrays on each input event.
      // Sync only when the serialized head content changes.
      const metadata = JSON.stringify([finalTitle, finalDescription, activeCanonical,
        robots.value, keywordsStr, finalOgType, finalOgImage, finalOgImageAlt,
        publishedTime.value, modifiedTime.value, author.value, section.value, jsonLdString]);
      if (metadata === previousMetadata) return;
      previousMetadata = metadata;
      document.title = finalTitle;

      // Helper to safely set or create a <meta> tag
      const setMetaTag = (attrName, attrValue, content) => {
        if (!content) return;
        let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
        if (!el) {
          el = document.createElement("meta");
          el.setAttribute(attrName, attrValue);
          document.head.appendChild(el);
        }
        el.setAttribute("content", content);
      };

      // 2. Primary Meta Tags
      setMetaTag("name", "description", finalDescription);
      setMetaTag("name", "robots", robots.value);
      if (keywordsStr) {
        setMetaTag("name", "keywords", keywordsStr);
      }

      // 3. Canonical Link: Synchronize and eliminate ANY duplicate canonical tags
      const canonicals = document.querySelectorAll('link[rel="canonical"]');
      if (canonicals.length > 0) {
        canonicals[0].setAttribute("href", activeCanonical);
        for (let i = 1; i < canonicals.length; i++) {
          canonicals[i].remove();
        }
      } else {
        const canonicalEl = document.createElement("link");
        canonicalEl.setAttribute("rel", "canonical");
        canonicalEl.setAttribute("href", activeCanonical);
        document.head.appendChild(canonicalEl);
      }

      // 4. Open Graph Meta Tags
      setMetaTag("property", "og:site_name", COMPANY_INFO.shortName);
      setMetaTag("property", "og:type", finalOgType);
      setMetaTag("property", "og:title", finalTitle);
      setMetaTag("property", "og:description", finalDescription);
      setMetaTag("property", "og:url", activeCanonical);
      setMetaTag("property", "og:image", finalOgImage);
      setMetaTag("property", "og:image:alt", finalOgImageAlt);
      setMetaTag("property", "og:locale", "en_IN");

      // 5. Twitter / X Card Meta Tags
      setMetaTag("name", "twitter:card", "summary_large_image");
      setMetaTag("name", "twitter:title", finalTitle);
      setMetaTag("name", "twitter:description", finalDescription);
      setMetaTag("name", "twitter:image", finalOgImage);

      // 6. Schema.org JSON-LD Script
      let schemaScript = document.getElementById("knaps-dynamic-schema");
      if (!schemaScript) {
        schemaScript = document.createElement("script");
        schemaScript.id = "knaps-dynamic-schema";
        schemaScript.type = "application/ld+json";
        document.head.appendChild(schemaScript);
      }
      schemaScript.textContent = jsonLdString;
    }, {
      flush: "post"
    });

    // fixing the 2-clicks navigation issue completely.
    return () => {
      return null;
    };
  }
});
export default SEO;
</script>
