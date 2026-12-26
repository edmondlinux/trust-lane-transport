import type { NavLink } from "./site";
import { exampleNumber } from "./tracking";

export const faqs: { question: string; answer: string; more?: NavLink }[] = [
  {
    question: "How do I track my shipment?",
    answer: `Open the Track page and enter your tracking number. It’s in every email we send you about the shipment, and it looks like ${exampleNumber}. You see the route, every stop and the day we expect to arrive.`,
    more: { label: "Track a shipment", href: "/track" },
  },
  {
    question: "Which countries do you deliver to?",
    answer:
      "All over the world. A few places have limits, for example because of a war, or because the country doesn’t let something in. Then we tell you before you pay.",
    more: { label: "Where we collect and deliver", href: "/locations" },
  },
  {
    question: "How long does it take?",
    answer:
      "By air, count on days. By sea, count on weeks. Road and rail are in between. Papers, vet checks and customs can add time, and your tracking page shows the day we expect to arrive.",
    more: { label: "By air or by sea: how to choose", href: "/articles/by-air-or-by-sea" },
  },
  {
    question: "Can my pet travel without me?",
    answer:
      "Yes. It travels in its own crate, and we look after the trip from door to door. Most countries ask for a microchip, a rabies vaccination and a health certificate. For the EU, stricter rules apply if you travel more than five days before or after your pet.",
    more: { label: "How we transport pets", href: "/what-we-transport#pets" },
  },
  {
    question: "What does it cost?",
    answer:
      "That depends on size, weight and distance, and on how fast it has to be there. Animals, cars and machines also need their own crate, ramp or trailer.",
    more: { label: "What decides the price", href: "/help/prices" },
  },
  {
    question: "Who pays the customs duties?",
    answer:
      "Usually the receiver. The sender can also pay them, so that nothing is left to pay at the door. Decide that together before the shipment leaves.",
    more: { label: "Customs duties", href: "/help/customs-duties" },
  },
  {
    question: "What does “On hold” mean?",
    answer:
      "Your shipment is waiting for something, such as a missing paper, a vet check or a free place on the next ship. If we need something from you, the tracking page says what.",
    more: {
      label: "What the tracking statuses mean",
      href: "/articles/what-the-tracking-statuses-mean",
    },
  },
];
