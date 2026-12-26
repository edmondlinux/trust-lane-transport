import type { TextSection } from "./text";

export const hero = {
  lines: ["Air, sea, road or rail:", "we find the way", "that fits"],
  mobileLines: ["Air, sea, road", "or rail: we find", "the way that fits"],
  text: "Often the best route is a mix. We plan it, book it and bring your shipment to the door.",
};

export const overview = {
  lines: ["Transport and", "special services"],
  text: "Each way to travel has its strong side. Pick one to see when it makes sense, how it goes and what to look out for.",
};

export type Service = {
  slug: string;
  title: string;
  intro: string;
  image: string;
  alt: string;
  sections: TextSection[];
};

/** The first three fill the left column on desktop, the rest fill the right one. */
export const services: Service[] = [
  {
    slug: "air-freight",
    title: "Air freight",
    intro:
      "The fastest way over a long distance. For animals, urgent goods and everything that can’t wait for a ship.",
    image: "/images/hero/air-freight.jpg",
    alt: "A plane on the apron of an airport at sunset",
    sections: [
      {
        title: "When it’s the right choice",
        blocks: [
          {
            list: [
              "Live animals, because their trip should be short",
              "Goods that spoil, sell out or go out of fashion",
              "Small things that are worth a lot",
              "A part that a factory or a ship is waiting for",
            ],
          },
        ],
      },
      {
        title: "How it goes",
        blocks: [
          {
            steps: [
              "We collect your shipment, or you bring it to the airport.",
              "It’s weighed, measured and checked for security.",
              "It flies to its destination, sometimes with a change of planes.",
              "Customs checks the papers.",
              "We bring it to the door, or someone collects it at the airport.",
            ],
          },
        ],
      },
      {
        title: "Good to know",
        blocks: [
          "Large but light boxes are charged by their size. Loose batteries, perfume and spray cans have rules of their own.",
        ],
        links: [
          { label: "By air or by sea: how to choose", href: "/articles/by-air-or-by-sea" },
          { label: "What can’t be sent", href: "/help/what-cannot-be-sent" },
        ],
      },
    ],
  },
  {
    slug: "sea-freight",
    title: "Sea freight",
    intro:
      "The cheapest way to send a lot over a long distance. It takes weeks, so it’s best to plan ahead.",
    image: "/images/services-container-ship.jpg",
    alt: "Loaded blue container ship moored under a row of port cranes",
    sections: [
      {
        title: "When it’s the right choice",
        blocks: [
          {
            list: [
              "Heavy or large loads that aren’t urgent",
              "Stock that you order again and again",
              "Cars, boats and machines",
              "Everything from your old house to your new one",
            ],
          },
        ],
      },
      {
        title: "How much space you need",
        blocks: [
          {
            rows: [
              ["Shared container", "For a few boxes or pallets. You only pay for your part."],
              ["20-foot container", "About 33 m³ for you alone."],
              ["40-foot container", "About 67 m³. The high version holds 76 m³."],
              ["Car ferry", "Cars, trucks and machines drive on board by themselves."],
              ["Open deck", "For loads that are too high or too wide for a container."],
            ],
          },
        ],
      },
      {
        title: "How it goes",
        blocks: [
          {
            steps: [
              "We collect your goods, or bring you an empty container to load yourself.",
              "The container goes to the port, and customs lets it out of the country.",
              "It crosses the sea, sometimes with a change of ships.",
              "Customs in the other country checks the papers.",
              "We bring it to the door, or someone collects it at the port.",
            ],
          },
        ],
      },
      {
        title: "Good to know",
        blocks: [
          "Count from door to door. With loading, the port and customs, a crossing of 24 days can easily become five weeks.",
        ],
        links: [
          { label: "By air or by sea: how to choose", href: "/articles/by-air-or-by-sea" },
          { label: "Customs duties", href: "/help/customs-duties" },
        ],
      },
    ],
  },
  {
    slug: "road-freight",
    title: "Road freight",
    intro:
      "From your door to the port, across one border or across a whole continent. A truck gets to places where ships and planes can’t.",
    image: "/images/services/road-freight.jpg",
    alt: "A truck on a wet road through snowy hills",
    sections: [
      {
        title: "What we drive with",
        blocks: [
          {
            rows: [
              ["Van", "Parcels and small loads."],
              ["Truck", "Pallets, crates and household goods."],
              ["Car carrier or closed trailer", "Cars and motorbikes."],
              ["Horse trailer", "Horses, side by side, each in its own stall."],
              ["Low loader", "Machines that are too high for a normal trailer."],
            ],
          },
        ],
      },
      {
        title: "How it goes",
        blocks: [
          {
            steps: [
              "We agree on a day and a time.",
              "The driver loads your shipment and ties everything down.",
              "You follow each stop on the tracking page.",
              "At a border outside a customs union, customs checks the papers.",
              "The driver hands it over to the receiver.",
            ],
          },
        ],
      },
      {
        title: "Good to know",
        blocks: [
          "Tell us beforehand if your street is narrow, has a low bridge or no place to stop. Then we send a truck that fits.",
        ],
        links: [
          { label: "What it costs", href: "/help/prices" },
          { label: "Where we collect and deliver", href: "/locations" },
        ],
      },
    ],
  },
  {
    slug: "rail-freight",
    title: "Rail freight",
    intro:
      "Usually faster than a ship and cheaper than a plane, on routes where the tracks go all the way.",
    image: "/images/article-freight-train.jpg",
    alt: "Freight train passing through a misty forest",
    sections: [
      {
        title: "When it’s the right choice",
        blocks: [
          {
            list: [
              "Heavy loads over a long distance on land",
              "Goods that travel the same way every week or month",
              "Containers for which a ship is too slow and a plane too expensive",
              "When you want to use less fuel. A train needs less of it than trucks with the same load",
            ],
          },
        ],
      },
      {
        title: "How it goes",
        blocks: [
          {
            steps: [
              "A truck brings your container to the nearest terminal.",
              "The train leaves on a fixed day.",
              "At some borders the container moves to another train, because the tracks there have a different width.",
              "A truck takes it from the last terminal to the door.",
            ],
          },
        ],
      },
      {
        title: "Good to know",
        blocks: [
          "Trains run between fixed terminals. The further you are from one, the more the trucks at both ends add to the price.",
        ],
        links: [{ label: "What it costs", href: "/help/prices" }],
      },
    ],
  },
  {
    slug: "storage",
    title: "Storage",
    intro:
      "Not everything can leave on the day it’s ready. Until then, your goods wait in a dry, locked place.",
    image: "/images/services/storage.jpg",
    alt: "An aisle between high warehouse shelves full of boxes",
    sections: [
      {
        title: "When you need it",
        blocks: [
          {
            list: [
              "The ship or the plane only leaves next week",
              "Your new home isn’t ready yet",
              "You sell in small amounts and want to send your stock in parts",
              "A paper is still missing",
            ],
          },
        ],
      },
      {
        title: "What can stay",
        blocks: [
          "Pallets, boxes, furniture, cars and machines. Live animals never do. They travel on, or go to a place that is made for them.",
        ],
      },
      {
        title: "How it goes",
        blocks: [
          {
            steps: [
              "We count what comes in, and tell you if something is damaged.",
              "It gets its own place on the shelf or on the floor.",
              "You tell us when it has to leave, all at once or in parts.",
            ],
          },
        ],
        links: [
          { label: "What it costs", href: "/help/prices" },
          { label: "How we transport household goods", href: "/what-we-transport#household-goods" },
        ],
      },
    ],
  },
  {
    slug: "special-transport",
    title: "Special transport",
    intro:
      "Some things don’t go in a box or a container. They need their own vehicle, their own papers and a plan.",
    image: "/images/transport/excavator.jpg",
    alt: "A yellow excavator tied down on a low trailer",
    sections: [
      {
        title: "What this is for",
        blocks: [
          {
            rows: [
              ["Animals", "Pets, reptiles and horses, with the right crate, vet checks and breaks."],
              ["Machines", "Excavators, tractors and cranes, on a low loader or an open deck."],
              ["Boats", "On their own trailer, or in a frame that is made for them."],
              ["Oversized loads", "Steel frames, tanks and parts of factories."],
            ],
          },
        ],
        links: [{ label: "What we transport", href: "/what-we-transport" }],
      },
      {
        title: "How it goes",
        blocks: [
          {
            steps: [
              "You send us the measurements, the weight and a few photos.",
              "We look for a route without low bridges and tight corners.",
              "We ask for the permits, and for an escort where the law wants one.",
              "Your load is lifted on, tied down and checked.",
              "It travels at the hours when that is allowed, often at night.",
            ],
          },
        ],
      },
      {
        title: "Good to know",
        blocks: [
          "Start early. The permit for a wide load or a protected animal can take weeks or months.",
        ],
        links: [{ label: "The papers you need", href: "/help/papers" }],
      },
    ],
  },
];

/** Only the first quote is in the design. REPLACE the placeholders before launch. */
export const quotes = [
  {
    text: "Logistics and customs are not my core business, and not my favourite thing to take care of. It’s a relief to get help from CHS’ contact people.",
    author: "Harvey Mitchell",
    role: "Office Manager of Designspace",
  },
  {
    text: "Placeholder quote. Put a second approved customer quote here before the site goes live.",
    author: "Customer name",
    role: "Job title and company",
  },
  {
    text: "Placeholder quote. Put a third approved customer quote here before the site goes live.",
    author: "Customer name",
    role: "Job title and company",
  },
];
