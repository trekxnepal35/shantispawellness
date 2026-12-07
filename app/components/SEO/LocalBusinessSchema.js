
export default function LocalBusinessSchema() {
  const services = [
    "Deep Tissue Massage",
    "Trekkers Massage",
    "Hot Stone Massage",
    "Thai (Dry) Massage",
    "Reflexology Foot Massage",
    "Back & Neck Massage",
    "Ayurvedic Body Massage",
    "Shirodhara",
    "Shanti Wellness Package",
    "Shanti Trekker Package",
    "Shanti Beauty Package",
    "Shanti Detox Package",
    "Body Scrubs",
    "Sauna Bath",
    "Steam Bath",
    "Jacuzzi",
    "Yoga",
  ];

  const schema = {
    "@context": "https://schema.org",
    "@type": "DaySpa",

    "@id": "https://www.shantispawellness.com/#spa",

    name: "Shanti Spa & Wellness",

    alternateName: "Shanti Spa",

    url: "https://www.shantispawellness.com",

    telephone: "+9779804995917",

    description:
      "Shanti Spa & Wellness is a spa and holistic wellness centre in Thamel, Kathmandu, Nepal. Discover relaxing massage therapies, traditional Ayurvedic treatments, spa packages, body scrubs, sauna, steam bath, jacuzzi and yoga experiences.",

    image: [
      "https://www.shantispawellness.com/images/shanti-spa-hero.jpg",
    ],

    address: {
      "@type": "PostalAddress",
      streetAddress: "Thamel",
      addressLocality: "Kathmandu",
      addressRegion: "Bagmati Province",
      postalCode: "44600",
      addressCountry: "NP",
    },

    areaServed: [
      {
        "@type": "Place",
        name: "Thamel, Kathmandu, Nepal",
      },
      {
        "@type": "City",
        name: "Kathmandu",
      },
    ],

    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "20:00",
      },
    ],

    sameAs: [
      "https://www.facebook.com/p/Shanti-Spa-Wellness-61593022503201",
      "https://www.instagram.com/shanti_spa_wellness",
    ],

    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Shanti Spa & Wellness Services",

      itemListElement: services.map((service, index) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service,
          provider: {
            "@id": "https://www.shantispawellness.com/#spa",
          },
        },
        position: index + 1,
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
