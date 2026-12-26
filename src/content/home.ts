import type { IconType } from "react-icons";
import { MdAccountBalance, MdBlock, MdDescription, MdPayments } from "react-icons/md";
import type { HeroPicture } from "@/components/hero/HeroBook";
import { site } from "./site";
import { categories } from "./transport";

export const hero = {
  lines: ["From pets to parcels,", "delivered worldwide"],
  mobileLines: ["From pets to", "parcels, delivered", "worldwide"],
  text: "Dogs, reptiles, cars, containers and whole households. We collect, handle the papers and deliver to the door.",
};

/** They follow each other in this order. The first one loads with the page. */
export const heroPictures: HeroPicture[] = [
  {
    name: "Cargo",
    src: "/images/red-tanker.jpg",
    phone: "/images/hero/cargo-phone.jpg",
    alt: "A red tanker at sea, seen from straight above",
    light: 0.59,
    position: ["50% 50%", "50% 65%"],
  },
  {
    name: "Pets",
    src: "/images/hero/pets.jpg",
    alt: "A brown Labrador stepping out of an open travel crate on the back of a truck",
    light: 0.7,
    position: ["52% 50%", "50% 15%"],
  },
  {
    name: "Cars",
    src: "/images/hero/cars.jpg",
    phone: "/images/hero/cars-phone.jpg",
    alt: "A green off-road car between a white and a black car on a car carrier",
    light: 0.66,
    position: ["50% 50%", "50% 45%"],
  },
  {
    name: "Reptiles",
    src: "/images/hero/reptiles.jpg",
    alt: "A green and brown chameleon on a branch",
    light: 0.67,
    position: ["62% 50%", "50% 35%"],
  },
  {
    name: "Air freight",
    src: "/images/hero/air-freight.jpg",
    alt: "A plane on the apron of an airport at sunset",
    light: 0.7,
    position: ["62% 50%", "50% 45%"],
  },
  {
    name: "Parcels",
    src: "/images/hero/parcels.jpg",
    alt: "A courier carrying two boxes and a bag across a city street",
    light: 0.65,
    position: ["58% 50%", "50% 30%"],
  },
];

export const stats = [
  { value: String(categories.length), label: "Kinds of freight, from pets to machinery" },
  { value: "4", label: "Ways to travel: by air, sea, road and rail" },
  { value: "1", label: "Tracking number for the whole trip" },
];

export const intro = {
  lines: ["We move the things", "you can’t put", "in a suitcase"],
  lead: `${site.name} is a shipping company for living things, large things and everything in between.`,
  paragraphs: [
    "A Labrador, a classic car and a pallet of shoes each need a different trip. So we first look at what is inside, and then plan the way that suits it: by air, sea, road or rail.",
    "We collect your shipment, book the transport, go through the papers with you and deliver to the door, in every part of the world. You follow it all with one tracking number, and get an email when something changes.",
  ],
  link: { label: "More about us", href: "/about" },
};

export const life = {
  title: `Life inside ${site.name}`,
  captionLines: ["A dog in the morning,", "a car in the afternoon"],
  text: "No two days are the same when you ship almost everything. One person moves house, another sends a horse, and a third is just waiting for a letter. We like it that way.",
};

export const beforeYouSend: { icon: IconType; title: string; href: string }[] = [
  { icon: MdPayments, title: "What it costs", href: "/help/prices" },
  { icon: MdDescription, title: "The papers you need", href: "/help/papers" },
  { icon: MdBlock, title: "What can’t be sent", href: "/help/what-cannot-be-sent" },
  { icon: MdAccountBalance, title: "Customs duties", href: "/help/customs-duties" },
];
