"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useSearchParams,
  useRouter,
} from "next/navigation";

import Link from "next/link";


export default function EnquiryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const experienceId =
    searchParams.get("experienceId");

  const experienceType =
    searchParams.get("experienceType");

  const [experience, setExperience] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  const [error, setError] =
    useState("");

  /*
  =========================================
  FORM DATA
  =========================================
  */

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    location: "",
    numberOfPeople: 1,
    preferredDate: "",
    message: "",
  });

  /*
  =========================================
  LOAD EXPERIENCE
  =========================================
  */

  useEffect(() => {
    async function loadExperience() {
      try {
        if (!experienceId) {
          setError("Experience was not selected.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `/api/pages?id=${experienceId}`,
          {
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
            "Failed to load experience"
          );
        }

        const page = result.data;

        /*
        ======================================
        VERIFY BOOKABLE
        ======================================
        */

        if (page.pageType?.bookable !== true) {
          throw new Error(
            "This experience does not accept enquiries."
          );
        }

        /*
        ======================================
        VERIFY EXPERIENCE TYPE
        ======================================
        */

        if (
          experienceType &&
          page.pageType?.slug !== experienceType
        ) {
          throw new Error(
            "Experience type does not match."
          );
        }

        /*
        ======================================
        VERIFY PUBLISHED
        ======================================
        */

        if (page.published !== true) {
          throw new Error(
            "This experience is not currently available."
          );
        }

        setExperience(page);
      } catch (err) {
        console.error(
          "LOAD EXPERIENCE ERROR:",
          err
        );

        setError(
          err.message ||
          "Failed to load experience."
        );
      } finally {
        setLoading(false);
      }
    }

    loadExperience();
  }, [experienceId, experienceType]);

  /*
  =========================================
  EXPERIENCE TYPE
  =========================================
  */

  const actualExperienceType =
    experience?.pageType?.slug ||
    experienceType ||
    "";

  /*
  =========================================
  EXPERIENCE TYPE NAME
  =========================================
  */

  const experienceTypeName = useMemo(() => {
    if (experience?.pageType?.name) {
      return experience.pageType.name;
    }

    if (!actualExperienceType) {
      return "Experience";
    }

    return actualExperienceType
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  }, [
    experience,
    actualExperienceType,
  ]);

  /*
  =========================================
  INPUT CHANGE
  =========================================
  */

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }


  /*
  =========================================
  SEND ENQUIRY VIA WHATSAPP
  =========================================
  */

  function handleWhatsApp() {
    setError("");

    if (!experience?._id) {
      setError("Experience information is missing.");
      return;
    }

    if (!formData.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!formData.phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    const whatsappNumber = "9779804995917";

    const whatsappMessage = `
Hello Shanti Spa & Wellness,

I would like to enquire about the following treatment:

Treatment: ${experience.title}
Type: ${experienceTypeName}

Customer Information:
Name: ${formData.name}
Email: ${formData.email}
Phone: ${formData.phone}
Country: ${formData.country}

Service Location: ${formData.location}

Booking Information:
Number of People: ${formData.numberOfPeople}
Preferred Date: ${formData.preferredDate || "Not specified"}

Additional Message:
${formData.message || "No additional message"}

Thank you.
    `;

    const whatsappURL =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        whatsappMessage
      )}`;

    window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );
  }

  /*
  =========================================
  SUBMIT
  =========================================
  */

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      if (!experience?._id) {
        throw new Error(
          "Experience information is missing."
        );
      }

      const response = await fetch(
        "/api/enquiries",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            experienceId: experience._id,

            experienceType:
              actualExperienceType,

            name: formData.name,

            email: formData.email,

            phone: formData.phone,

            country: formData.country,

            location: formData.location,

            numberOfPeople:
              Number(formData.numberOfPeople),

            preferredDate:
              formData.preferredDate || null,

            message: formData.message,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
          "Failed to submit enquiry."
        );
      }

      setSuccess(true);
    } catch (err) {
      console.error(
        "SUBMIT ENQUIRY ERROR:",
        err
      );

      setError(
        err.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  /*
  =========================================
  LOADING
  =========================================
  */

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-3xl mb-3">
            ⏳
          </div>

          <p className="text-gray-600">
            Loading enquiry form...
          </p>
        </div>
      </main>
    );
  }

  /*
  =========================================
  ERROR
  =========================================
  */

  if (error && !experience) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-lg w-full bg-white shadow-lg rounded-2xl p-8 text-center">
          <div className="text-5xl mb-4">
            ⚠️
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Unable to Open Enquiry
          </h1>

          <p className="text-gray-600 mb-6">
            {error}
          </p>

          <Link
            href="/treks"
            className="inline-block bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
          >
            Browse Experiences
          </Link>
        </div>
      </main>
    );
  }

  /*
  =========================================
  SUCCESS
  =========================================
  */

  if (success) {
    return (
      <main className="min-h-screen bg-gray-50 py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-4xl">
                ✓
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Enquiry Sent Successfully!
            </h1>

            <p className="text-gray-600 mb-3">
              Thank you for your enquiry about:
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {experience?.title}
            </h2>

            <p className="text-sm text-gray-500 mb-8">
              Our team will review your enquiry
              and contact you soon.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/"
                className="px-6 py-3 rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition"
              >
                Back to Home
              </Link>

              <Link
                href="/treks"
                className="px-6 py-3 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-50 transition"
              >
                Browse Experiences
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
  =========================================
  MAIN FORM
  =========================================
  */

  return (
    <main className="min-h-screen bg-gray-50 py-10 md:py-16 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">

        {/* ================================
            HEADER
        ================================= */}

        <div className="text-center mb-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600 mb-2">
            Make an Enquiry
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Plan Your {experienceTypeName}
          </h1>

          <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
            Send us your requirements and our
            team will get back to you with more
            information.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ================================
              EXPERIENCE SUMMARY
          ================================= */}

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-md overflow-hidden sticky top-6">

              {experience?.imageUrl ? (
                <img
                  src={experience.imageUrl}
                  alt={experience.title}
                  className="w-full h-56 object-cover"
                />
              ) : (
                <div className="w-full h-56 bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">
                    No Image
                  </span>
                </div>
              )}

              <div className="p-6">
                <p className="text-sm text-blue-600 font-semibold mb-2">
                  {experienceTypeName}
                </p>

                <h2 className="text-2xl font-bold text-gray-900 mb-3">
                  {experience?.title}
                </h2>

                {experience?.description && (
                  <p className="text-gray-600 text-sm leading-6">
                    {experience.description}
                  </p>
                )}

                <div className="border-t border-gray-200 mt-6 pt-5">
                  <p className="text-sm text-gray-500">
                    Selected Experience
                  </p>

                  <p className="font-medium text-gray-900 mt-1">
                    {experience?.title}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ================================
              ENQUIRY FORM
          ================================= */}

          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl shadow-md p-6 md:p-8"
            >

              {error && (
                <div className="mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3">
                  {error}
                </div>
              )}

              {/* ============================
                  CUSTOMER INFORMATION
              ============================= */}

              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Your Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Your full name"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="you@example.com"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone *
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+977 98XXXXXXXX"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country
                  </label>

                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="Your country"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Location *
                  </label>

                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Service Location</option>
                    <option value="The Malla Hotel">The Malla Hotel</option>
                    <option value="Kantipur Village Hotel">Kantipur Village Hotel</option>
                    <option value="Tradition Hotel and Spa">Tradition Hotel and Spa</option>
                    <option value="Veda Heritage Hotel and Spa">Veda Heritage Hotel and Spa</option>
                    <option value="Thamel, Kathmandu, Nepal">Thamel, Kathmandu, Nepal</option>
                    <option value="Other">Other</option>
                  </select>
                </div>


              </div>

              {/* ============================
                  TRIP INFORMATION
              ============================= */}

              <h2 className="text-xl font-bold text-gray-900 mt-10 mb-6">
                Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of People *
                  </label>

                  <input
                    type="number"
                    name="numberOfPeople"
                    value={formData.numberOfPeople}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Date
                  </label>

                  <input
                    type="date"
                    name="preferredDate"
                    value={formData.preferredDate}
                    onChange={handleChange}
                    min={
                      new Date()
                        .toISOString()
                        .split("T")[0]
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

              </div>

              {/* ============================
                  MESSAGE
              ============================= */}

              <div className="mt-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>

                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="6"
                  placeholder="Time window(8:00AM to 8:00PM),Tell us about your requirements, , questions, group details, or anything else..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none resize-y focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* ============================
                  SUBMIT BUTTONS
              ============================= */}

              <div className="mt-8">
                {/* <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white font-semibold px-6 py-4 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? "Sending Enquiry..."
                    : "Book This Treatment"}
                </button> */}

                {/* WHATSAPP ENQUIRY */}

                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="w-full bg-green-600 text-white font-semibold px-6 py-4 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M12.04 2C6.53 2 2.04 6.49 2.04 12c0 1.77.47 3.43 1.29 4.87L2 22l5.26-1.38A9.95 9.95 0 0 0 12.04 22c5.52 0 10-4.49 10-10s-4.48-10-10-10Zm0 18.2c-1.54 0-3.05-.41-4.36-1.18l-.31-.18-3.12.82.83-3.04-.2-.32A8.2 8.2 0 1 1 12.04 20.2Zm4.5-6.14c-.25-.12-1.48-.73-1.71-.81-.23-.08-.4-.12-.56.12-.17.25-.65.81-.8.98-.15.17-.3.19-.55.06-.25-.12-1.05-.39-2-.1-.74-.66-1.23-1.47-1.38-.1-.14-.24-.15-.45-.5-.15-.35-.03-.36.09-.47.12-.12.25-.31.37-.46.12-.15.16-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.9 2.4 1.03 2.56c.12.16 1.77 2.7 4.3 3.78.6.26 1.07.42 1.44.54.6.19 1.15.16 1.58.1.48-.07 1.48-.61 1.69-1.2.21-.59.21-1.1.15-1.2-.06-.11-.23-.17-.48-.29Z" />
                  </svg>

                  Send via WhatsApp
                </button>



                <p className="text-xs text-gray-500 text-center mt-4">
                  By submitting this form, you are sending an enquiry
                  to our team. WhatsApp messages must be sent manually
                  after reviewing the pre-filled message.
                </p>

              </div>

              {/* <p className="text-xs text-gray-500 text-center mt-4">
                By submitting this form, you are
                sending an enquiry to our team.
              </p> */}

            </form>
          </div>
        </div>
      </div>
    </main>
  );
}