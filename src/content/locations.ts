export const hero = {
  lines: ["We come to you,", "anywhere in the world"],
  mobileLines: ["We come to you,", "anywhere", "in the world"],
  text: "You don’t have to look for an office. Tell us where your shipment is and where it has to go.",
};

export const places = {
  title: "Three ways to hand it over",
  text: "Choose what suits you. The receiver at the other end can choose as well.",
};

export const placeTypes: {
  id: string;
  title: string;
  image: string;
  alt: string;
  points: string[];
}[] = [
  {
    id: "at-your-door",
    title: "At your door",
    image: "/images/parcel-handover.jpg",
    alt: "Two people wearing masks handling a parcel",
    points: [
      "For parcels, pets, furniture and cars",
      "We agree on a day and a time before we come",
      "Someone has to be there to hand it over or take it in",
    ],
  },
  {
    id: "at-a-port-or-airport",
    title: "At a port or airport",
    image: "/images/article-container-yard.jpg",
    alt: "Container yard seen from above, with rows of stacked containers and cranes",
    points: [
      "You bring it or collect it yourself, and pay for less transport",
      "Handy for cars, boats and full containers",
      "Take your ID and the papers with you",
    ],
  },
  {
    id: "at-your-warehouse-or-site",
    title: "At your warehouse or site",
    image: "/images/services/storage.jpg",
    alt: "An aisle between high warehouse shelves full of boxes",
    points: [
      "For pallets, containers and machines",
      "Tell us whether there is a ramp, a forklift or a crane",
      "A truck needs room to turn and to unload",
    ],
  },
];
