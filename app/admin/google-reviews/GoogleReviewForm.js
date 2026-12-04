
"use client";

import { useState } from "react";

export default function GoogleReviewForm({
  initialData = null,
  onSave,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    rating: initialData?.rating || 5,
    comment: initialData?.comment || "",
    imageUrl: initialData?.imageUrl || "",
    imageKey: initialData?.imageKey || "",
    reviewDate: initialData?.reviewDate || "",
    published: initialData?.published ?? true,
    order: initialData?.order ?? 0,
    imageStorage: initialData?.imageStorage || "none",
  });

  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  /*
  ================================================
  HANDLE INPUT CHANGES
  ================================================
  */

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  /*
  ================================================
  UPLOAD CUSTOMER PHOTO
  ================================================
  */

  async function uploadImage() {
    if (!imageFile) {
      return {
        imageUrl: formData.imageUrl,
        imageStorage:
          formData.imageStorage === "none"
            ? ""
            : formData.imageStorage,
        imageKey: formData.imageKey || "",
      };
    }

    if (formData.imageStorage === "none") {
      throw new Error(
        "Please select Cloudinary or AWS S3 for image upload."
      );
    }

    const uploadData = new FormData();

    uploadData.append("storage", formData.imageStorage);
    uploadData.append("files", imageFile);

    const response = await fetch("/api/uploads/images", {
      method: "POST",
      body: uploadData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Failed to upload customer photo."
      );
    }

    const uploadedImage = result.data?.[0];

    if (!uploadedImage?.url) {
      throw new Error(
        "Image uploaded, but no image URL was returned."
      );
    }

    return {
      imageUrl: uploadedImage.url,
      imageStorage: uploadedImage.storage || "",
      imageKey: uploadedImage.key || "",
    };
  }

  /*
  ================================================
  SUBMIT FORM
  ================================================
  */

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const imageData = await uploadImage();

      await onSave({
        name: formData.name.trim(),
        rating: Number(formData.rating),
        comment: formData.comment.trim(),

        // Send URL as a string
        imageUrl: imageData.imageUrl,

        // Send storage information separately
        imageStorage: imageData.imageStorage,
        imageKey: imageData.imageKey,

        reviewDate: formData.reviewDate,
        published: formData.published,
        order: Number(formData.order) || 0,
      });

    } catch (error) {
      console.error("Save Google review error:", error);
      setError(error.message || "Failed to save review.");
    } finally {
      setSaving(false);
    }
  }

  /*
  ================================================
  FORM
  ================================================
  */

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">

      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          {initialData ? "Edit Google Review" : "Add Google Review"}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Enter a genuine customer review and optional profile photo.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* CUSTOMER NAME */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Customer Name *
          </label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter customer name"
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {/* RATING */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Rating *
          </label>

          <select
            name="rating"
            value={formData.rating}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm"
          >
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating} Stars
              </option>
            ))}
          </select>
        </div>

        {/* REVIEW MESSAGE */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Review Message *
          </label>

          <textarea
            name="comment"
            value={formData.comment}
            onChange={handleChange}
            required
            rows={5}
            placeholder="Enter the customer's actual review..."
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {/* REVIEW DATE */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Review Date / Label
          </label>

          <input
            type="text"
            name="reviewDate"
            value={formData.reviewDate}
            onChange={handleChange}
            placeholder="Example: November 2026"
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
          />
        </div>

        {/* IMAGE STORAGE */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Image Storage
          </label>

          <div className="flex flex-wrap gap-5">
            {[
              { value: "none", label: "No Image" },
              { value: "cloudinary", label: "Cloudinary" },
              { value: "s3", label: "AWS S3" },
            ].map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-2 text-sm text-gray-700"
              >
                <input
                  type="radio"
                  name="imageStorage"
                  value={option.value}
                  checked={formData.imageStorage === option.value}
                  onChange={handleChange}
                />

                {option.label}
              </label>
            ))}
          </div>
        </div>

        {/* CUSTOMER PHOTO */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Customer Profile Photo
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(event) =>
              setImageFile(event.target.files?.[0] || null)
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
          />

          {imageFile && (
            <p className="mt-2 text-xs text-gray-500">
              Selected: {imageFile.name}
            </p>
          )}

          {formData.imageUrl && !imageFile && (
            <div className="mt-3 flex items-center gap-3">
              <img
                src={formData.imageUrl}
                alt="Current customer profile"
                className="h-16 w-16 rounded-full border object-cover"
              />

              <span className="text-xs text-gray-500">
                Current profile photo
              </span>
            </div>
          )}
        </div>

        {/* DISPLAY ORDER */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Display Order
          </label>

          <input
            type="number"
            name="order"
            value={formData.order}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
          />
        </div>

        {/* PUBLISHED */}

        <div>
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              name="published"
              checked={formData.published}
              onChange={handleChange}
              className="h-4 w-4"
            />

            Publish this review on the website
          </label>
        </div>

        {/* BUTTONS */}

        <div className="flex flex-wrap gap-3 border-t pt-5">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-gray-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : initialData
                ? "Update Review"
                : "Save Review"}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  );
}
