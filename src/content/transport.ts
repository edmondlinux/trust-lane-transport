/**
 * What we transport. The menu, the footer, the pictures on Home and the
 * page "What we transport" all read this list. To drop a category, delete its
 * block. To add one, copy a block and change it.
 */

export type TransportPhoto = {
  src: string;
  alt: string;
  caption: string;
  /** Width divided by height. */
  ratio: number;
};

export type TransportCategory = {
  /** Its address on the page: /what-we-transport#pets */
  id: string;
  title: string;
  /** Shorter, for the bar at the top of the page. */
  name: string;
  /** The line under its picture on Home. */
  summary: string;
  text: string;
  carry: string[];
  prepare: string[];
  /** The first one is also the picture on Home. */
  photos: TransportPhoto[];
  more: { label: string; href: string };
};

export const categories: TransportCategory[] = [
  {
    id: "pets",
    title: "Pets",
    name: "Pets",
    summary: "Dogs, cats, birds, rabbits and other small animals",
    text: "Your animal travels in a crate big enough to stand, turn and lie down in. We book its place, go through the papers with you and bring it to the door.",
    carry: [
      "Dogs of every size",
      "Cats",
      "Parrots and other birds",
      "Rabbits",
      "Guinea pigs, hamsters and other small pets",
    ],
    prepare: [
      "A microchip, put in before the rabies vaccination",
      "A rabies vaccination. The EU and Great Britain want it at least 21 days before the trip",
      "A health certificate from an official vet. For the EU it may be no more than 10 days old on arrival",
      "A crate your pet already knows",
    ],
    photos: [
      {
        src: "/images/transport/dog.jpg",
        alt: "A brown Labrador looking out of its open travel crate",
        caption: "Dogs",
        ratio: 1.5,
      },
      {
        src: "/images/transport/cat.jpg",
        alt: "A white cat sitting in a carrier with the door open",
        caption: "Cats",
        ratio: 0.8,
      },
      {
        src: "/images/transport/parrot.jpg",
        alt: "A green parrot with a blue and yellow head",
        caption: "Birds",
        ratio: 0.8,
      },
      {
        src: "/images/transport/rabbit.jpg",
        alt: "A small brown rabbit on a windowsill",
        caption: "Rabbits",
        ratio: 1.33,
      },
      {
        src: "/images/transport/guinea-pigs.jpg",
        alt: "Two guinea pigs eating strips of carrot",
        caption: "Guinea pigs",
        ratio: 1.5,
      },
    ],
    more: {
      label: "How to get your dog ready for a flight",
      href: "/articles/get-your-dog-ready-for-a-flight",
    },
  },
  {
    id: "reptiles",
    title: "Reptiles",
    name: "Reptiles",
    summary: "Snakes, lizards, tortoises and turtles",
    text: "What matters most for a reptile is its temperature. It travels in an insulated box, with heat or cold packs that suit the species and the weather.",
    carry: [
      "Snakes",
      "Geckos and bearded dragons",
      "Iguanas",
      "Chameleons",
      "Tortoises and turtles",
    ],
    prepare: [
      "The scientific name, age and size of each animal",
      "A CITES permit for protected species, such as iguanas, chameleons, pythons, boas and land tortoises",
      "Two months or more to get that permit",
      "Proof of where you got the animal, from the breeder or the shop",
    ],
    photos: [
      {
        src: "/images/transport/snake.jpg",
        alt: "A yellow ball python curled up on a white surface",
        caption: "Snakes",
        ratio: 1.5,
      },
      {
        src: "/images/transport/gecko.jpg",
        alt: "A spotted leopard gecko licking its nose on a piece of wood",
        caption: "Geckos",
        ratio: 0.8,
      },
      {
        src: "/images/transport/iguana.jpg",
        alt: "A green iguana among leaves",
        caption: "Iguanas",
        ratio: 1,
      },
      {
        src: "/images/transport/tortoise.jpg",
        alt: "A large tortoise walking over grass",
        caption: "Tortoises",
        ratio: 1.5,
      },
      {
        src: "/images/transport/bearded-dragon.jpg",
        alt: "A bearded dragon in the grass with a daisy on its head",
        caption: "Bearded dragons",
        ratio: 1.33,
      },
    ],
    more: { label: "How to send reptiles abroad", href: "/articles/send-reptiles-abroad" },
  },
  {
    id: "horses",
    title: "Horses",
    name: "Horses",
    summary: "Riding horses, foals, ponies and donkeys",
    text: "Horses travel standing up, side by side in a stall, on the road or in the cargo hold of a plane. We plan the route, the stops and the vet checks with you.",
    carry: ["Riding and sport horses", "Breeding horses and foals", "Ponies", "Donkeys"],
    prepare: [
      "A horse passport, if your country uses them",
      "A check and a health certificate from an official vet",
      "Time for quarantine. The country you send to decides how long",
      "A light halter that fits well, because it stays on for the whole trip",
    ],
    photos: [
      {
        src: "/images/transport/horses.jpg",
        alt: "Two brown horses looking out of a trailer window with hay",
        caption: "By road",
        ratio: 1.5,
      },
      {
        src: "/images/transport/horses-windows.jpg",
        alt: "Three horses, each at its own window of a white trailer",
        caption: "Every horse has its own stall",
        ratio: 1.6,
      },
    ],
    more: { label: "The papers you need", href: "/help/papers" },
  },
  {
    id: "cars",
    title: "Cars, motorbikes and boats",
    name: "Cars and boats",
    summary: "New, used and classic cars, motorbikes and boats",
    text: "A car can drive onto the ship by itself or travel in a locked container. The first is usually cheaper, the second protects better. We tell you which one suits yours.",
    carry: [
      "New and used cars",
      "Classic cars",
      "Motorbikes and scooters",
      "Vans and campers",
      "Boats on a trailer",
    ],
    prepare: [
      "The title or registration document",
      "The bill of sale or invoice",
      "A copy of the owner’s passport or ID",
      "A tank that is no more than a quarter full",
    ],
    photos: [
      {
        src: "/images/transport/car-trailer.jpg",
        alt: "A silver car standing in a covered trailer with its ramp down",
        caption: "In a closed trailer",
        ratio: 1.5,
      },
      {
        src: "/images/transport/car-containers.jpg",
        alt: "A black sports car in front of stacked containers",
        caption: "Cars",
        ratio: 0.8,
      },
      {
        src: "/images/transport/motorbike.jpg",
        alt: "A red and white motorbike and its rider in front of yellow containers",
        caption: "Motorbikes",
        ratio: 1.45,
      },
      {
        src: "/images/transport/boat.jpg",
        alt: "A wooden fishing boat on a trailer behind a tractor",
        caption: "Boats",
        ratio: 0.8,
      },
    ],
    more: { label: "How customs duties work", href: "/help/customs-duties" },
  },
  {
    id: "cargo",
    title: "Cargo",
    name: "Cargo",
    summary: "Pallets, crates and full containers",
    text: "From one pallet to a whole row of containers. A small load can share a container with others, so you only pay for the space you use.",
    carry: [
      "Pallets and crates",
      "Full containers of 20 and 40 feet",
      "Shared containers for smaller loads",
      "Stock for shops and factories",
      "Urgent goods by air",
    ],
    prepare: [
      "The size and weight of each piece",
      "A commercial invoice and a packing list",
      "The customs code (HS code) of the goods",
      "A safety data sheet for chemicals",
    ],
    photos: [
      {
        src: "/images/transport/cargo-deck.jpg",
        alt: "Rows of colourful containers on the deck of a ship at sea",
        caption: "Containers",
        ratio: 1.78,
      },
      {
        src: "/images/transport/forklift.jpg",
        alt: "A red forklift lifting a pallet of blue cans",
        caption: "Pallets",
        ratio: 0.8,
      },
      {
        src: "/images/transport/cargo-ship.jpg",
        alt: "A loaded container ship from above, leaving a white trail in green water",
        caption: "By sea",
        ratio: 2.35,
      },
    ],
    more: { label: "By air or by sea: how to choose", href: "/articles/by-air-or-by-sea" },
  },
  {
    id: "parcels",
    title: "Parcels and documents",
    name: "Parcels",
    summary: "Letters, gifts and orders from online shops",
    text: "Letters, gifts, samples and orders from your online shop. Each one gets a tracking number, so you can follow it to the door.",
    carry: [
      "Letters and documents",
      "Gifts and personal things",
      "Orders from online shops",
      "Fragile things that are well packed",
      "Phones and laptops",
    ],
    prepare: [
      "The full address and phone number of the receiver",
      "A strong box with at least 5 cm of padding on every side",
      "What is inside and what it is worth, for customs",
    ],
    photos: [
      {
        src: "/images/transport/fragile-box.jpg",
        alt: "A cardboard box sealed with tape that says fragile",
        caption: "Fragile things",
        ratio: 1.33,
      },
      {
        src: "/images/transport/handover.jpg",
        alt: "One person handing a cardboard box to another",
        caption: "From hand to hand",
        ratio: 0.8,
      },
    ],
    more: { label: "How to pack a box", href: "/articles/how-to-pack-a-box" },
  },
  {
    id: "household-goods",
    title: "Household goods",
    name: "Household goods",
    summary: "One room or a whole house",
    text: "One room or a whole house, by road or in a container. We load at your old address and unload at the new one.",
    carry: [
      "Furniture",
      "Beds and mattresses",
      "Boxes with books, clothes and kitchen things",
      "Fridges, washing machines and other appliances",
      "Bicycles and garden furniture",
    ],
    prepare: [
      "A list of everything you send, with what it is worth",
      "A copy of your passport, and your visa or residence permit",
      "A note of what is new. Used things are often free of duty, new ones usually aren’t",
    ],
    photos: [
      {
        src: "/images/transport/boxes.jpg",
        alt: "Moving boxes and house plants stacked against a wall",
        caption: "Boxes and plants",
        ratio: 1.5,
      },
      {
        src: "/images/transport/mattress.jpg",
        alt: "Someone carrying a folded mattress over their head",
        caption: "Beds and mattresses",
        ratio: 1,
      },
    ],
    more: { label: "The papers you need", href: "/help/papers" },
  },
  {
    id: "machinery",
    title: "Machinery",
    name: "Machinery",
    summary: "Excavators, tractors and other large machines",
    text: "Too heavy, too wide or too long for a container? Then it travels on a low trailer and an open deck. Its size comes first: it decides the route and the permits.",
    carry: [
      "Excavators, loaders and cranes",
      "Tractors and farm machines",
      "Generators and factory machines",
      "Large parts and steel frames",
    ],
    prepare: [
      "Length, width, height and weight",
      "Photos from all sides, or a drawing",
      "The points where it can be lifted",
      "A clean machine. Australia, for example, can send back one with soil on it",
    ],
    photos: [
      {
        src: "/images/transport/excavator.jpg",
        alt: "A yellow excavator tied down on a low trailer",
        caption: "Excavators",
        ratio: 1.6,
      },
      {
        src: "/images/transport/tractor.jpg",
        alt: "An old red tractor strapped onto a trailer",
        caption: "Tractors",
        ratio: 1.2,
      },
    ],
    more: { label: "About special transport", href: "/services/special-transport" },
  },
];
