import type { IconType } from "react-icons";
import { MdInventory2 } from "react-icons/md";
import { FastParcelIcon } from "@/components/ui/icons";
import { helpPages } from "./help";
import type { NavLink } from "./site";

export const lookup = {
  title: "Where is your shipment?",
  help: "You can track up to 10 numbers at once. Put a comma between them.",
  noNumber: {
    title: "No tracking number?",
    text: "It’s in every email we send about your shipment. The sender has it too.",
    link: { label: "Where to find it", href: "/track#no-tracking-number" },
  },
};

const help = (slug: string) => {
  const page = helpPages.find((item) => item.slug === slug)!;
  return { title: page.title, text: page.summary, href: `/help/${slug}` };
};

export const quickLinks = [
  help("change-a-delivery"),
  help("customs-duties"),
  help("papers"),
  help("fake-emails"),
];

export const topics: { icon: IconType; title: string; text: string; links: NavLink[] }[] = [
  {
    icon: FastParcelIcon,
    title: "It’s already on its way",
    text: "Reply to any email we sent you about the shipment. The tracking number is in the subject, so we know which one you mean.",
    links: [
      {
        label: "What the tracking statuses mean",
        href: "/articles/what-the-tracking-statuses-mean",
      },
      { label: "Common questions", href: "/#faq" },
    ],
  },
  {
    icon: MdInventory2,
    title: "You want to send something",
    text: "First see what we carry and what you need to have ready. Then write to us, and you get a price.",
    links: [
      { label: "What we transport", href: "/what-we-transport" },
      { label: "What it costs", href: "/help/prices" },
      { label: "What can’t be sent", href: "/help/what-cannot-be-sent" },
      { label: "How to pack a box", href: "/articles/how-to-pack-a-box" },
    ],
  },
];
