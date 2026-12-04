
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import GoogleReview from "@/models/GoogleReview";

import { verifyAdminToken } from "@/lib/auth";

/*
==================================================
CHECK ADMIN AUTHENTICATION
==================================================
*/

function isAdmin(request) {
  const token = request.cookies.get("admin_token")?.value;

  if (!token) return false;

  return !!verifyAdminToken(token);
}

/*
==================================================
UPDATE GOOGLE REVIEW
ADMIN ONLY
==================================================
*/

export async function PUT(request, { params }) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = await params;
    const body = await request.json();

    const {
      name,
      rating,
      comment,
      imageUrl,
      imageStorage,
      imageKey,
      reviewDate,
      published,
      order,
    } = body;

    if (!name?.trim() || !comment?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer name and review message are required.",
        },
        { status: 400 }
      );
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Rating must be between 1 and 5.",
        },
        { status: 400 }
      );
    }

    const review = await GoogleReview.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        rating: numericRating,
        comment: comment.trim(),
      
        imageUrl: imageUrl || "",
        imageStorage: imageStorage || "",
        imageKey: imageKey || "",
      
        reviewDate: reviewDate || "",
        published: published !== false,
        order: Number(order) || 0,
      },
      { new: true, runValidators: true }
    );

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Google review updated successfully.",
      data: review,
    });

  } catch (error) {
    console.error("PUT Google Review error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update Google review." },
      { status: 500 }
    );
  }
}

/*
==================================================
DELETE GOOGLE REVIEW
ADMIN ONLY
==================================================
*/

export async function DELETE(request, { params }) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = await params;

    const review = await GoogleReview.findByIdAndDelete(id);

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Google review deleted successfully.",
    });

  } catch (error) {
    console.error("DELETE Google Review error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete Google review." },
      { status: 500 }
    );
  }
}
