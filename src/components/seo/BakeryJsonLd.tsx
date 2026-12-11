import React from "react";

export function BakeryJsonLd() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const schema = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: "The Cakeist Hestia",
    description:
      "Homemade cakes, custom birthday cakes, eggless cakes, cupcakes, brownies, and desserts baked fresh with love in Theppakulam, Madurai, Tamil Nadu.",
    url: siteUrl,
    logo: `${siteUrl}/images/logo.png`,
    image: `${siteUrl}/images/logo.png`,
    telephone: "+91-9025658985",
    priceRange: "₹₹",
    servesCuisine: [
      "Bakery",
      "Homemade Cakes",
      "Birthday Cakes",
      "Custom Cakes",
      "Eggless Cakes",
      "Cupcakes",
      "Brownies",
      "Desserts",
    ],
    founder: {
      "@type": "Person",
      name: "Sasmitha",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road",
      addressLocality: "Madurai",
      addressRegion: "Tamil Nadu",
      postalCode: "625009",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 9.9114,
      longitude: 78.1489,
    },
    areaServed: [
      { "@type": "Place", name: "Theppakulam, Madurai" },
      { "@type": "Place", name: "Chinna Anuppanadi, Madurai" },
      { "@type": "Place", name: "Anna Nagar, Madurai" },
      { "@type": "Place", name: "KK Nagar, Madurai" },
      { "@type": "City", name: "Madurai" },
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
        opens: "09:00",
        closes: "21:00",
      },
    ],
    sameAs: ["https://www.youtube.com/@TheCakeistHestia"],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
