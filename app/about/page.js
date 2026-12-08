import Link from "next/link";
import { notFound } from "next/navigation";
import { resolvePageImage } from "@/lib/imageResolver";
import RichTextContent from "../components/RichTextContent";

export const metadata = {
  title: "About Us | Shanti Spa and Wellness",
  description:
  "Discover the best of spa and wellness in Nepal with relaxing spa treatments, traditional Ayurvedic therapies, yoga, meditation, and holistic wellness experiences. Rejuvenate your mind, body, and soul in Nepal.",
};

async function getAboutPage() {
  const baseUrl = process.env.baseUrl
  const ABOUT_PAGE_ID = process.env.ABOUT_PAGE_ID

  const response = await fetch(
    `${baseUrl}/api/pages/${ABOUT_PAGE_ID}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export default async function AboutPage() {
  const aboutPage = await getAboutPage();
  const page = aboutPage.data;

  if (!page) {
    notFound();
  }

  /*
====================================================
RESOLVE ABOUT PAGE IMAGE
====================================================
*/

  const aboutImageUrl =
    await resolvePageImage(page);


  return (<main className="bg-white">


    {/* ========================================
      HERO
  ======================================== */}

    <section className="relative overflow-hidden bg-gray-900">
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/30" />

      <div className="relative mx-auto max-w-full px-5 py-24 sm:px-10 lg:px-16 lg:py-32">

        <div className="max-w-full">

          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
            About Us
          </p>


          <p className=" whitespace-pre-line mt-6 text-justify max-w-full text-lg leading-8 text-gray-200">
            {page.description}
            {/* <RichTextContent content={page.description}  /> */}
         
          </p>
        </div>

      </div>
    </section>


    {/* ========================================
      INTRODUCTION
  ======================================== */}

    <section className="mx-auto max-w-full px-5 py-16 sm:px-10 lg:px-16 lg:py-24">

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">

        <div>


          <div className="mt-6 text-justify space-y-5 text-base leading-7 text-gray-600">

            {/* <p className="whitespace-pre-line" > */}
         
            <RichTextContent content={page.content} />


          </div>
          <div>


  <RichTextContent content={page.importantInformation} />


</div>

        </div>


        {/* IMAGE PLACEHOLDER */}

        <div className="overflow-hidden rounded-3xl bg-gray-100 shadow-lg">

          <div className="overflow-hidden rounded-3xl bg-gray-100 shadow-lg">

            <div className="aspect-[4/3]">

              {aboutImageUrl ? (
                <img
                  src={aboutImageUrl}
                  alt="About Photo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <span className="text-sm text-gray-400">
                    Spa and Wellness
                  </span>
                </div>
              )}

            </div>

          </div>

          {/* ========================================
      WHAT WE OFFER
  ======================================== */}

          <section className="bg-gray-50">

            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16 lg:py-24">

              <div className="mx-auto  text-center">


                <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Our Philosophy
                </h2>

                {/* <p className="mt-5 text-lg leading-8 text-gray-600"> */}
                  {/* {page.highlight} */}
                  <RichTextContent content={page.highlight} />
              

              </div>


             

            </div>

          </section>

        </div>

      </div>

    </section>





    {/* ========================================
      WHY TRAVEL WITH US
  ======================================== */}


    {/* ========================================
      CTA
  ======================================== */}
   <section className="px-6 pb-24 lg:px-8">

<div className="mx-auto max-w-full overflow-hidden rounded-[2rem] bg-emerald-600 px-8 py-16 text-center shadow-xl sm:px-16">

 


  <h2 className="mx-auto mt-4  text-4xl font-black tracking-tight text-white sm:text-5xl">

  Shanti Spa & Wellness

  </h2>


  <p className="mx-auto mt-6  text-lg leading-8 text-emerald-50">

  Discover a peaceful space for relaxation and rejuvenation in Thamel, Kathmandu, Nepal. Experience soothing spa treatments, massage therapies and holistic wellness designed to restore balance to your body and mind.

  </p>


  <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">


                <Link
                  href="/spa"
                  className="rounded-full bg-[#d8c29a] px-8 py-4 text-center text-sm font-bold uppercase tracking-wider text-[#26382f] transition hover:bg-white"
                >
                  Explore Spa
                </Link>

                <Link
                  href="/wellness"
                  className="rounded-full border border-white/50 px-8 py-4 text-center text-sm font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#26382f]"
                >
                  Explore Wellness
                </Link>
     

  </div>

</div>

</section>

  </main>
  );
}
