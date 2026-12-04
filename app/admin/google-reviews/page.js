
"use client";
import GoogleReviewForm from "./GoogleReviewForm";

import { useEffect, useMemo, useState } from "react";

export default function GoogleReviewsAdminPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  /*
  ================================================
  FETCH GOOGLE REVIEWS
  ================================================
  */

  async function fetchReviews() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/google-reviews", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch Google reviews."
        );
      }

      setReviews(result.data || []);

    } catch (error) {
      console.error("Fetch Google reviews error:", error);
      setError(error.message || "Failed to load Google reviews.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReviews();
  }, []);

  /*
  ================================================
  UPDATE PUBLISH STATUS
  ================================================
  */

  async function updatePublishStatus(review, published) {
    try {
      setUpdatingId(review._id);
      setError("");

      const response = await fetch(
        `/api/google-reviews/${review._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: review.name,
            rating: review.rating,
            comment: review.comment,
            imageUrl: review.imageUrl,
            reviewDate: review.reviewDate,
            order: review.order,
            published,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update review."
        );
      }

      setReviews((current) =>
        current.map((item) =>
          item._id === review._id ? result.data : item
        )
      );

    } catch (error) {
      console.error("Update review error:", error);
      setError(error.message || "Failed to update review.");
    } finally {
      setUpdatingId(null);
    }
  }

  /*
  ================================================
  DELETE REVIEW
  ================================================
  */

  async function deleteReview(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this Google review?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const response = await fetch(
        `/api/google-reviews/${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete review."
        );
      }

      setReviews((current) =>
        current.filter((item) => item._id !== id)
      );

    } catch (error) {
      console.error("Delete review error:", error);
      setError(error.message || "Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  }

  /*
================================================
CREATE OR UPDATE GOOGLE REVIEW
================================================
*/

  async function saveReview(data) {
    const isEditing = Boolean(editingReview);

    const url = isEditing
      ? `/api/google-reviews/${editingReview._id}`
      : "/api/google-reviews";

    const response = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Failed to save Google review."
      );
    }

    if (isEditing) {
      setReviews((current) =>
        current.map((item) =>
          item._id === editingReview._id
            ? result.data
            : item
        )
      );
    } else {
      setReviews((current) => [
        result.data,
        ...current,
      ]);
    }

    setShowForm(false);
    setEditingReview(null);
  }

  /*
  ================================================
  SEARCH FILTER
  ================================================
  */

  const filteredReviews = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return reviews;

    return reviews.filter((review) =>
      [
        review.name,
        review.comment,
        review.reviewDate,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchValue)
      )
    );
  }, [reviews, search]);

  /*
  ================================================
  RATING DISPLAY
  ================================================
  */

  function renderRating(rating) {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={
              star <= rating
                ? "text-yellow-500"
                : "text-gray-300"
            }
          >
            ★
          </span>
        ))}
      </div>
    );
  }

  /*
  ================================================
  LOADING
  ================================================
  */

  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center shadow-sm">
        <p className="text-gray-600">
          Loading Google reviews...
        </p>
      </div>
    );
  }

  /*
  ================================================
  PAGE
  ================================================
  */

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Google Reviews
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            Manage customer Google reviews displayed on your website.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingReview(null);
            setShowForm(true);
          }}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          + Add Review
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}


      {/* GOOGLE REVIEW FORM */}

      {showForm && (
        <GoogleReviewForm
          initialData={editingReview}
          onSave={saveReview}
          onCancel={() => {
            setShowForm(false);
            setEditingReview(null);
          }}
        />
      )}
      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Reviews</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {reviews.length}
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-green-50 p-5 shadow-sm">
          <p className="text-sm text-green-700">Published</p>
          <p className="mt-1 text-2xl font-bold text-green-800">
            {reviews.filter((item) => item.published).length}
          </p>
        </div>

        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5 shadow-sm">
          <p className="text-sm text-yellow-700">Unpublished</p>
          <p className="mt-1 text-2xl font-bold text-yellow-800">
            {reviews.filter((item) => !item.published).length}
          </p>
        </div>

      </div>

      {/* SEARCH */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Search Reviews
        </label>

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customer name or review..."
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* REVIEW LIST */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="border-b px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Review List
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Showing {filteredReviews.length} of {reviews.length} reviews
          </p>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-4xl">⭐</div>

            <h3 className="mt-3 font-semibold text-gray-900">
              No Google reviews found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Add your first customer review to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">

            {filteredReviews.map((review) => (
              <div
                key={review._id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start"
              >

                {/* CUSTOMER PHOTO */}

                <div className="shrink-0">
                  {review.imageUrl ? (
                    <img
                      src={review.imageUrl}
                      alt={review.name}
                      className="h-14 w-14 rounded-full border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-xl font-semibold text-gray-500">
                      {review.name?.charAt(0)?.toUpperCase() || "G"}
                    </div>
                  )}
                </div>

                {/* REVIEW DETAILS */}

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-semibold text-gray-900">
                      {review.name}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${review.published
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                        }`}
                    >
                      {review.published ? "Published" : "Unpublished"}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    {renderRating(review.rating)}

                    <span className="text-xs text-gray-500">
                      {review.rating}/5
                    </span>

                    {review.reviewDate && (
                      <span className="text-xs text-gray-500">
                        {review.reviewDate}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-700">
                    {review.comment}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    Google Review
                  </p>

                </div>

                {/* ACTIONS */}

                <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">

                  <button
                    type="button"
                    disabled={updatingId === review._id}
                    onClick={() =>
                      updatePublishStatus(
                        review,
                        !review.published
                      )
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {updatingId === review._id
                      ? "Saving..."
                      : review.published
                        ? "Unpublish"
                        : "Publish"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingReview(review);
                      setShowForm(true);
                    }}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === review._id}
                    onClick={() => deleteReview(review._id)}
                    className="rounded-lg bg-gray-800 px-3 py-2 text-xs font-medium text-white hover:bg-gray-900 disabled:opacity-50"
                  >
                    {deletingId === review._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}
