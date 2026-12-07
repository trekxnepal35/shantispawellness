
export default function LocalBusinessSchema() {
    const schema = {
      "@context": "https://schema.org",
      "@type": "DaySpa",
  
      "@id": "https://www.shantispawellness.com/#spa",
  
      name: "Shanti Spa & Wellness",
  
      url: "https://www.shantispawellness.com",
  
      logo: "https://www.shantispawellness.com/images/shantilogo.png",
  
      image: [
        "https://www.shantispawellness.com/images/shanti-spa-hero.jpg",
      ],
  
      description:
        "Shanti Spa & Wellness is a spa and wellness centre in Thamel, Kathmandu, Nepal, offering relaxing spa treatments, massage therapies and holistic wellness experiences.",
  
      address: {
        "@type": "PostalAddress",
        streetAddress: "Thamel",
        addressLocality: "Kathmandu",
        addressRegion: "Bagmati Province",
        addressCountry: "NP",
      },
  
      areaServed: {
        "@type": "City",
        name: "Kathmandu",
      },
  
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Spa & Wellness Services",
        itemListElement: [
          {
            "@type": "OfferCatalog",
            name: "Spa Treatments",
          },
          {
            "@type": "OfferCatalog",
            name: "Massage Therapies",
          },
          {
            "@type": "OfferCatalog",
            name: "Holistic Wellness",
          },
        ],
      },
    };
  
    return (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema),
        }}
      />
    );
  }
  