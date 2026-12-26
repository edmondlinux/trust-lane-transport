import { site } from "./site";

export const hero = {
  lines: ["Shipping planned", "around what", "you send"],
  mobileLines: ["Shipping planned", "around what", "you send"],
  text: `${site.name} ships animals, vehicles, cargo and parcels to every part of the world.`,
};

/**
 * The address of a film, such as "/film.mp4" for a file in `public`. Without
 * one, there is no play button on the photo.
 */
export const film = "";

export const approach = {
  lines: ["What is inside", "decides everything"],
  paragraphs: [
    "A Labrador, a classic car and a pallet of shoes can all go to the same city. They can’t all go the same way.",
    "The dog needs a crate it knows, a vet and a short trip. The car needs a ramp, straps and an almost empty tank. The pallet just needs a dry place in a container.",
    "That’s why we don’t start with a truck or a ship. We start with what you send, and then look for the way that suits it.",
  ],
  link: { label: "What we transport", href: "/what-we-transport" },
};

/** In the order in which things happen. */
export const trip = {
  title: "How a shipment travels with us",
  steps: [
    {
      title: "You tell us what it is",
      text: "Its size and weight, where it is now and where it has to go. For an animal also its breed and age, for a car whether it drives.",
    },
    {
      title: "We plan the route",
      text: "By air, sea, road or rail, or a mix of them. You get a price and a list of the papers you need.",
    },
    {
      title: "We collect it",
      text: "At your door, your garage, your stable or your warehouse. From then on it has a tracking number.",
    },
    {
      title: "You follow the trip",
      text: "The tracking page shows every stop on a map. When something changes, you get an email.",
    },
    {
      title: "Customs has a look",
      text: "We hand in the papers. If something is missing or has to be paid, we tell you.",
    },
    {
      title: "It arrives",
      text: "We hand it over at the door, and the tracking page shows when.",
    },
  ],
};
