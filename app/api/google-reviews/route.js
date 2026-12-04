
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import GoogleReview from "@/models/GoogleReview";

import { verifyAdminToken } from "@/lib/auth";
import { getS3SignedUrl } from "@/lib/s3";
export const runtime = "nodejs";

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
GET GOOGLE REVIEWS

Public:
- Returns published reviews only.

Admin:
- Returns all reviews.
==================================================
*/


export async function GET(request) {
  try {
    await connectDB();

    const admin = isAdmin(request);

    const filter = admin
      ? {}
      : { published: true };

    const reviews = await GoogleReview.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const resolvedReviews = await Promise.all(
      reviews.map(async (review) => {
        let imageUrl = review.imageUrl || "";

        if (
          review.imageStorage === "s3" &&
          review.imageKey
        ) {
          try {
            imageUrl = await getS3SignedUrl(
              review.imageKey,
              3600
            );
          } catch (error) {
            console.error(
              "Failed to create S3 signed URL for Google review:",
              review._id,
              error
            );

            imageUrl = "";
          }
        }

        return {
          ...review,
          imageUrl,
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: resolvedReviews,
    });

  } catch (error) {
    console.error("GET Google Reviews error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch Google reviews.",
      },
      { status: 500 }
    );
  }
}


/*
==================================================
CREATE GOOGLE REVIEW

ADMIN ONLY
==================================================
*/

export async function POST(request) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    await connectDB();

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

    const numericRating = Number(rating ?? 5);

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

    const review = await GoogleReview.create({
      name: name.trim(),
      rating: numericRating,
      comment: comment.trim(),
    
      imageUrl: imageUrl || "",
      imageStorage: imageStorage || "",
      imageKey: imageKey || "",
    
      reviewDate: reviewDate || "",
      published: published !== false,
      order: Number(order) || 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Google review created successfully.",
        data: review,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("POST Google Review error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create Google review.",
      },
      { status: 500 }
    );
  }
}
