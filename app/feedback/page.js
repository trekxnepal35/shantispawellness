
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState([]);
  const [googleReviews, setGoogleReviews] = useState([]);
  const [googleReviewsLoading, setGoogleReviewsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 0,
    totalItems: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchFeedback(page = 1) {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/feedback?page=${page}&limit=10`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load feedback.");
      }

      setFeedback(result.data || []);
      setPagination(result.pagination);
    } catch (error) {
      console.error("Fetch feedback error:", error);
      setError("Unable to load customer feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchGoogleReviews() {
    try {
      setGoogleReviewsLoading(true);

      const response = await fetch("/api/google-reviews", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error("Failed to load Google reviews.");
      }

      const reviews = Array.isArray(result)
        ? result
        : result.data || result.reviews || [];

      setGoogleReviews(reviews);
    } catch (error) {
      console.error("Fetch Google reviews error:", error);
      setGoogleReviews([]);
    } finally {
      setGoogleReviewsLoading(false);
    }
  }



  useEffect(() => {
    fetchFeedback(1);
    fetchGoogleReviews();
  }, []);

  return (
    <main className="min-h-screen bg-[#faf8f5]">



      {/* PAGE HEADER */}

      <section className="bg-[#f1ebe3] px-6 py-20 text-center">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9b7958]">
          Guest Experiences
        </p>

        <h1 className="text-3xl  font-serif text-[#30271f] md:text-5xl">
          Customer Feedback
        </h1>

        <p className="mx-auto  mt-5 max-w-2xl text-sm leading-7 text-gray-600 md:text-base">
          Discover what our guests say about their experiences
          with Shanti Spa & Wellness.
        </p>
      </section>

      {/* GOOGLE REVIEWS */}

      <section className="bg-[#f1ebe3] px-6 py-16">

        <div className="mx-auto max-w-full">

          <div className="mb-10 text-center">

            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[#9b7958]">
              Google Reviews
            </p>


          </div>

          {googleReviewsLoading ? (

            <p className="py-10 text-center text-gray-500">
              Loading Google reviews...
            </p>

          ) : googleReviews.length === 0 ? (

            <p className="py-10 text-center text-gray-500">
              No Google reviews are available yet.
            </p>

          ) : (

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {googleReviews.map((review) => (

                <article
                  key={review._id}
                  className="rounded-2xl border border-[#e8dfd5] bg-white p-7 shadow-sm"
                >

                  <div className="mb-5 flex items-center gap-3">

                    {review.imageUrl ? (
                      <img
                        src={review.imageUrl}
                        alt={review.name}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1ebe3] font-serif text-lg text-[#9b7958]">
                        {review.name?.charAt(0)?.toUpperCase() || "G"}
                      </div>
                    )}

                    <div>
                      <p className="font-medium text-[#30271f]">
                        {review.name}
                      </p>

                      <p className="text-xs text-gray-400">
                        Google Review
                      </p>
                    </div>

                  </div>

                  <div
                    className="mb-4 text-lg text-[#c49a55]"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {"★".repeat(Number(review.rating) || 0)}
                    <span className="text-gray-200">
                      {"★".repeat(5 - (Number(review.rating) || 0))}
                    </span>
                  </div>

                  <p className="text-sm leading-7 text-gray-600">
                    "{review.comment}"
                  </p>

                  {review.reviewDate && (
                    <p className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-400">
                      {review.reviewDate}
                    </p>
                  )}

                </article>

              ))}

            </div>

          )}

          <div className="mt-10 text-center">

            <a
              href="https://g.page/r/CZ2LM8g6FlCTEBM/review"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#30271f] px-7 py-3 text-sm font-medium text-[#30271f] bg-green-400 transition hover:bg-[#30271f] hover:text-white"
            >
              See More Reviews on Google
              <span>↗</span>
            </a>

          </div>

        </div>

      </section>

      {/* FEEDBACK LIST */}

      <section className="mx-auto max-w-full px-6 py-16">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-serif text-[#30271f]">
              Guest Reviews
            </h2>

            {!loading && (
              <p className="mt-2 text-sm text-gray-500">
                {pagination.totalItems} approved reviews
              </p>
            )}
          </div>

          <Link
            href="/"
            className="text-sm text-[#9b7958] underline underline-offset-4"
          >
            Back to Home
          </Link>
        </div>

        {loading ? (
          <p className="py-16 text-center text-gray-500">
            Loading customer feedback...
          </p>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={() => fetchFeedback(pagination.page || 1)}
              className="mt-4 rounded-full bg-[#30271f] px-6 py-3 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : feedback.length === 0 ? (
          <p className="py-16 text-center text-gray-500">
            No customer feedback is available yet.
          </p>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-3">

              {feedback.map((item) => (
                <article
                  key={item._id}
                  className="rounded-2xl border border-[#e8dfd5] bg-white p-7 shadow-sm"
                >
                  <div className="mb-4 flex items-center justify-between gap-4">

                    <div className="font-medium text-[#30271f]">
                      {item.name}
                    </div>

                    <div
                      className="whitespace-nowrap text-[#c49a55]"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {"★".repeat(item.rating)}
                      <span className="text-gray-200">
                        {"★".repeat(5 - item.rating)}
                      </span>
                    </div>

                  </div>

                  <p className="text-sm leading-7 text-gray-600">
                    "{item.comment}"
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4">

                    {item.page?.title && (
                      <span className="text-xs text-[#9b7958]">
                        {item.page.title}
                      </span>
                    )}

                    <span className="text-xs text-gray-400">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : ""}
                    </span>

                  </div>
                </article>
              ))}

            </div>

            {/* PAGINATION */}

            {pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-5">

                <button
                  disabled={!pagination.hasPrevPage}
                  onClick={() => fetchFeedback(pagination.page - 1)}
                  className="rounded-full border border-[#c9b9a7] px-6 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  disabled={!pagination.hasNextPage}
                  onClick={() => fetchFeedback(pagination.page + 1)}
                  className="rounded-full border border-[#c9b9a7] px-6 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>
            )}
          </>
        )}

      </section>




    </main>
  );
}

