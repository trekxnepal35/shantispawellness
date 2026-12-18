
import connectDB from "@/lib/mongodb";
import Page from "@/models/Page";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  await connectDB();

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000";

  /*
  ========================================
  STATIC PAGES
  ========================================
  */

  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/spa`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/wellness`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  /*
  ========================================
  FETCH PUBLISHED PAGES
  ========================================
  */

  const pages = await Page.find({
    published: true,
  })
    .select("slug updatedAt pageType seo")
    .populate("pageType", "slug name")
    .lean();

  /*
  ========================================
  GENERAL PAGE URLS
  ========================================
  */

  const generalPages = pages
    .filter((page) => {
      if (!page.slug || page.seo?.noIndex) {
        return false;
      }

      const pageTypeSlug =
        page.pageType?.slug?.toLowerCase() || "";

      // Exclude pages handled by dedicated URL structures.
      if (
        ["blog", "spa", "wellness"].includes(
          pageTypeSlug
        )
      ) {
        return false;
      }

      return true;
    })
    .map((page) => ({
      url: `${baseUrl}/${page.slug}`,
      lastModified: page.updatedAt || new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    }));

  /*
  ========================================
  BLOG PAGES
  ========================================
  */

  const blogPages = pages
    .filter((page) => {
      if (!page.slug || page.seo?.noIndex) {
        return false;
      }

      return (
        page.pageType?.slug?.toLowerCase() === "blog"
      );
    })
    .map((page) => ({
      url: `${baseUrl}/blog/${page.slug}`,
      lastModified: page.updatedAt || new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  /*
  ========================================
  SPA PAGES
  ========================================
  */

  const spaPages = pages
    .filter((page) => {
      if (!page.slug || page.seo?.noIndex) {
        return false;
      }

      return (
        page.pageType?.slug?.toLowerCase() === "spa"
      );
    })
    .map((page) => ({
      url: `${baseUrl}/spa/${page.slug}`,
      lastModified: page.updatedAt || new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  /*
  ========================================
  WELLNESS PAGES
  ========================================
  */

  const wellnessPages = pages
    .filter((page) => {
      if (!page.slug || page.seo?.noIndex) {
        return false;
      }

      return (
        page.pageType?.slug?.toLowerCase() === "wellness"
      );
    })
    .map((page) => ({
      url: `${baseUrl}/wellness/${page.slug}`,
      lastModified: page.updatedAt || new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  /*
  ========================================
  REMOVE DUPLICATE URLS
  ========================================
  */

  const allPages = [
    ...staticPages,
    ...generalPages,
    ...blogPages,
    ...spaPages,
    ...wellnessPages,
  ];

  const uniquePages = Array.from(
    new Map(
      allPages.map((page) => [
        page.url,
        page,
      ])
    ).values()
  );

  return uniquePages;
}
