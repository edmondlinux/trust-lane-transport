import { statuses } from "@/lib/shipments";
import { site, supportEmail } from "./site";
import type { TextSection } from "./text";

export type HelpPage = {
  slug: string;
  title: string;
  /** One line about it, for lists of links. */
  summary: string;
  intro: string;
  sections: TextSection[];
  /** Shows how to reach Customer Care at the end. */
  contact?: boolean;
};

export const helpPages: HelpPage[] = [
  {
    slug: "prices",
    title: "What it costs",
    summary: "What decides the price, and what others may add to it",
    intro:
      "No two shipments cost the same. Here is what decides your price, and what we need to know to work it out.",
    sections: [
      {
        title: "What your price depends on",
        blocks: [
          {
            rows: [
              ["Size and weight", "Large or heavy things take up more of the truck, the ship or the plane."],
              [
                "Distance",
                "And how easy the place is to reach. Near a large port or airport it costs less than on a small island.",
              ],
              ["Speed", "A plane usually costs more than a train, and a train more than a ship."],
              [
                "What it is",
                "An animal needs a crate and a vet, a car needs a ramp and straps, a machine needs a special trailer.",
              ],
              ["Pick-up and delivery", "From door to door, or only from port to port."],
            ],
          },
        ],
      },
      {
        title: "Why a light box can cost more",
        blocks: [
          "A plane is often full before it’s heavy. That’s why large but light boxes are charged by their size. This is called volumetric weight.",
          "For air cargo, multiply length, width and height in centimetres and divide by 6,000. For express parcels the number is usually 5,000. A box of 50 × 40 × 30 cm then counts as 10 kg, or 12 kg by express. If it really weighs more than that, the real weight counts.",
        ],
      },
      {
        title: "What others may add",
        blocks: [
          "Some costs don’t come from us, and nobody can be sure of them in advance:",
          {
            list: [
              "Customs duties and taxes in the country you send to",
              "The vet, tests and permits for an animal",
              "Quarantine, if the country asks for it",
              "Storage at a port or airport, for example because a paper is missing",
            ],
          },
        ],
        links: [
          { label: "Customs duties", href: "/help/customs-duties" },
          { label: "The papers you need", href: "/help/papers" },
        ],
      },
      {
        title: "What we need to know",
        blocks: [
          "With these details we can work out a price:",
          {
            list: [
              "What it is, with its size and weight",
              "Where it is now and where it has to go",
              "When it has to be there",
              "For an animal: species, breed, age and weight",
              "For a vehicle: make, model and year, and whether it drives",
            ],
          },
        ],
      },
    ],
    contact: true,
  },
  {
    slug: "papers",
    title: "The papers you need",
    summary: "What each paper is for, and who gives it to you",
    intro:
      "Customs, vets and airlines all want to see something on paper. Here is what each paper is for, and who gives it to you.",
    sections: [
      {
        title: "For everything that crosses a border",
        blocks: [
          {
            rows: [
              [
                "Commercial invoice",
                "Says what is inside, what it’s worth, who sends it and who gets it. The seller writes it. If nothing is sold, you write one yourself, with the real value.",
              ],
              ["Packing list", "Says what is in which box, with sizes and weights."],
              [
                "Customs code",
                "The HS code tells customs what kind of goods it is, and that decides the duty. The seller often knows it.",
              ],
            ],
          },
        ],
        links: [{ label: "Customs duties", href: "/help/customs-duties" }],
      },
      {
        title: "For pets",
        blocks: [
          {
            rows: [
              ["Microchip", "Your vet puts it in, before the rabies vaccination."],
              [
                "Proof of the vaccination",
                "A pet passport or a vaccination record from your vet. The EU and Great Britain let your pet in 21 days after the vaccination, not earlier.",
              ],
              [
                "Health certificate",
                "An official vet signs it shortly before the trip. For the EU it may be no more than 10 days old when your pet arrives.",
              ],
              [
                "Blood test",
                "Some countries want proof that the vaccination works. Allow a few months for it.",
              ],
            ],
          },
          "Is your dog or cat going to the EU without you? It may travel up to five days before or after you, with someone who has your written permission. In all other cases the stricter rules for imports apply.",
        ],
        links: [
          {
            label: "How to get your dog ready for a flight",
            href: "/articles/get-your-dog-ready-for-a-flight",
          },
        ],
      },
      {
        title: "For reptiles and other protected animals",
        blocks: [
          {
            rows: [
              [
                "CITES permit",
                "Needed for protected species, such as most parrots, iguanas, chameleons, pythons, boas and land tortoises. The country you send from gives it, and some countries want an import permit as well. Allow at least 60 days.",
              ],
              [
                "Proof of origin",
                "A paper from the breeder or the shop. It shows that the animal was bred in captivity or brought in legally.",
              ],
            ],
          },
        ],
        links: [{ label: "How to send reptiles abroad", href: "/articles/send-reptiles-abroad" }],
      },
      {
        title: "For horses",
        blocks: [
          {
            rows: [
              [
                "Horse passport",
                "Says which horse it is and which vaccinations it has had. The EU and the UK ask for one.",
              ],
              ["Health certificate", "An official vet checks the horse shortly before the trip."],
            ],
          },
        ],
      },
      {
        title: "For cars, motorbikes and boats",
        blocks: [
          {
            rows: [
              ["Title or registration", "Shows that the vehicle is yours."],
              ["Bill of sale", "Shows what you paid for it. Customs uses it to work out the duty."],
              ["Copy of your ID", "The name has to be the same as on the title."],
            ],
          },
        ],
      },
      {
        title: "For household goods",
        blocks: [
          {
            rows: [
              [
                "List of your things",
                "With a date and values, and a note of what is new. In many countries used things are free of duty when you move.",
              ],
              ["Passport and visa", "Copies that show you are going to live there."],
            ],
          },
        ],
      },
      {
        title: "Check before you book",
        blocks: [
          "Every country has its own rules, and they change. The customs website or the embassy of the country you send to has the latest ones.",
        ],
      },
    ],
  },
  {
    slug: "what-cannot-be-sent",
    title: "What can’t be sent",
    summary: "What is banned, and what has rules of its own",
    intro:
      "Most things can travel if they’re packed well and have the right papers. These can’t, or only under special rules. The rules come from the law and from the airlines.",
    sections: [
      {
        title: "Never",
        blocks: [
          {
            list: [
              "Illegal drugs",
              "Stolen or counterfeit goods",
              "Explosives and fireworks",
              "Ivory, skins and other parts of protected animals without a permit",
            ],
          },
        ],
      },
      {
        title: "Only under special rules",
        blocks: [
          {
            rows: [
              [
                "Loose batteries and power banks",
                "Lithium batteries can catch fire. If you send them without a device, they aren’t allowed on passenger planes.",
              ],
              [
                "Phones and laptops",
                "They may travel with their battery inside. Switch them off completely.",
              ],
              [
                "Perfume, nail polish, paint and spray cans",
                "They burn easily, so they need a special label and can’t go on every flight.",
              ],
              [
                "Chemicals and cleaning products",
                "Their safety data sheet says how they have to travel. Send it to us first.",
              ],
              ["Weapons and ammunition", "Only with a licence from both countries."],
            ],
          },
        ],
      },
      {
        title: "Different in every country",
        blocks: [
          "Many countries stop these at the border, or let them in only with a permit:",
          {
            list: [
              "Food, above all meat and milk products",
              "Plants, seeds and soil",
              "Medicine",
              "Alcohol and tobacco",
              "Some breeds of dogs",
            ],
          },
        ],
        links: [{ label: "The papers you need", href: "/help/papers" }],
      },
      {
        title: "Animals that have to wait",
        blocks: [
          {
            list: [
              "Puppies and kittens that are too young. For the EU they have to be 12 weeks old for the rabies vaccination, and then wait another 21 days",
              "Animals that are ill or hurt",
              "Animals that are about to give birth",
              "Dogs and cats with a short nose, in hot weather",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "customs-duties",
    title: "Customs duties",
    summary: "What they are, who pays them and how",
    intro:
      "When a shipment enters a country, that country may ask for duty and tax. The money goes to the country, not to us.",
    sections: [
      {
        title: "How the amount is worked out",
        blocks: [
          "Customs looks at what it is, what it’s worth and where it was made. The customs code decides the percentage.",
          "VAT or sales tax often comes on top. Many countries also count the cost of the transport as part of the value.",
        ],
      },
      {
        title: "Who pays",
        blocks: [
          "Usually the receiver. The sender can also pay, so that there’s nothing left to pay at the door.",
          "Decide this together before the shipment leaves. On the way it’s hard to change. In contracts you find these two as DAP, where the receiver pays, and DDP, where the sender pays.",
        ],
      },
      {
        title: "When there is often nothing to pay",
        blocks: [
          {
            list: [
              "Between countries inside the EU",
              "In many countries, for your own used things when you move there",
              "In some countries, for goods below a certain value",
            ],
          },
        ],
      },
      {
        title: "How to pay",
        blocks: [
          `While customs is busy with your shipment, its tracking page says “${statuses.customs}”. If there is something to pay, we write there how much it is and how to pay it.`,
          "Did you get an email that asks for money instead? Check first whether it’s real.",
        ],
        links: [
          { label: "Track a shipment", href: "/track" },
          { label: "Is this email from us?", href: "/help/fake-emails" },
        ],
      },
    ],
  },
  {
    slug: "change-a-delivery",
    title: "Change a delivery",
    summary: "Another day, another address or someone else at the door",
    intro:
      "Not at home on the day, or moved in the meantime? The sooner we know, the more we can still change.",
    sections: [
      {
        title: "What we can change",
        blocks: [
          {
            list: [
              "The day of the delivery",
              "The address, as long as it stays in the same country. Another country needs new papers",
              "The name and phone number of the person who receives it",
            ],
          },
        ],
      },
      {
        title: "How to ask for it",
        blocks: [
          "Reply to any email we sent you about the shipment, and write what you want to change. The tracking number is in the subject, so we know which shipment you mean.",
          "Never had an email from us? Then ask the sender to tell us.",
        ],
      },
      {
        title: "When it’s too late",
        blocks: [
          `With the status “${statuses.out_for_delivery}” the courier is already on the way. If nobody opens the door, the status changes to “${statuses.delivery_failed}”, and we agree on a new day with you.`,
        ],
        links: [{ label: "Track a shipment", href: "/track" }],
      },
    ],
    contact: true,
  },
  {
    slug: "fake-emails",
    title: "Is this email from us?",
    summary: "How to tell a real email from a fake one",
    intro:
      "Criminals send emails that look like they come from a shipping company. They are after your money or your passwords. Here is how to tell the difference.",
    sections: [
      {
        title: "What our emails look like",
        blocks: [
          {
            list: [
              "The subject starts with your tracking number, and every tracking number starts with TLT",
              "They say what has changed, with the status, the route and the time",
              `Their button opens the tracking page on ${site.domain}`,
              "They never ask for a password or a card number",
            ],
          },
        ],
      },
      {
        title: "How to check one",
        blocks: [
          {
            steps: [
              "Don’t click anything in the email.",
              `Type ${site.domain} into your browser yourself, and open the Track page.`,
              "Enter the tracking number from the email. A real one shows your shipment, a made-up one finds nothing.",
            ],
          },
          `Still not sure? Forward the email to ${supportEmail}, and we check it for you.`,
        ],
        links: [{ label: "Track a shipment", href: "/track" }],
      },
      {
        title: "If you already clicked",
        blocks: [
          {
            list: [
              "Did you enter card details or pay something? Call your bank right away and have the card blocked",
              "Did you enter a password? Change it everywhere you use it",
              "Keep the email. The police can use it as proof",
            ],
          },
        ],
      },
    ],
  },
];
