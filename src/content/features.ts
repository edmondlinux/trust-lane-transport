import type { IconType } from "react-icons";
import {
  MdDirectionsBoat,
  MdDirectionsCar,
  MdFlight,
  MdLocalShipping,
  MdLoyalty,
  MdPinDrop,
  MdSupervisorAccount,
  MdTrain,
} from "react-icons/md";
import { HaulTruckIcon } from "@/components/ui/icons";

export type Feature = {
  icon: IconType;
  title: string;
  text: string;
  href?: string;
};

export const whyChooseUs: Feature[] = [
  {
    icon: MdSupervisorAccount,
    title: "People who know the rules",
    text: "Every kind of freight has its own, from vaccination dates to lifting points. We tell you early what you need.",
    href: "/what-we-transport",
  },
  {
    icon: MdPinDrop,
    title: "You always know where it is",
    text: "One tracking number shows every stop, from pick-up to delivery. When something changes, you get an email.",
    href: "/track",
  },
  {
    icon: MdLoyalty,
    title: "A price you can check",
    text: "You see what you pay us for, and which costs others may add, such as customs duties.",
    href: "/help/prices",
  },
];

export const tools: Feature[] = [
  {
    icon: MdDirectionsBoat,
    title: "Sea freight",
    text: "For large and heavy loads, in a container of your own or a shared one.",
    href: "/services/sea-freight",
  },
  {
    icon: MdFlight,
    title: "Air freight",
    text: "For animals, urgent goods and everything that can’t wait for a ship.",
    href: "/services/air-freight",
  },
  {
    icon: MdLocalShipping,
    title: "Road freight",
    text: "From your door to the port, across a border or across a continent.",
    href: "/services/road-freight",
  },
  {
    icon: MdTrain,
    title: "Rail freight",
    text: "Usually faster than a ship and cheaper than a plane, where the tracks go all the way.",
    href: "/services/rail-freight",
  },
  {
    icon: HaulTruckIcon,
    title: "Heavy machinery",
    text: "Excavators, tractors and parts that are too large for a container.",
    href: "/what-we-transport#machinery",
  },
  {
    icon: MdDirectionsCar,
    title: "Car shipping",
    text: "Driven onto the ship or locked in a container, with the papers for customs.",
    href: "/what-we-transport#cars",
  },
];
