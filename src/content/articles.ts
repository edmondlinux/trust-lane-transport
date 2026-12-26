import { statuses } from "@/lib/shipments";
import type { TextSection } from "./text";

export type Article = {
  slug: string;
  title: string;
  intro: string;
  image: string;
  alt: string;
  /** Which part of the photo stays visible in the wide card of the first article. */
  position?: string;
  sections: TextSection[];
};

/** The first one gets the widest card. */
export const articles: Article[] = [
  {
    slug: "get-your-dog-ready-for-a-flight",
    title: "How to get your dog ready for a flight",
    intro:
      "A dog that knows its crate travels better. Start weeks before the flight, and do the papers in the right order.",
    image: "/images/hero/pets.jpg",
    alt: "A brown Labrador stepping out of an open travel crate on the back of a truck",
    position: "50% 22%",
    sections: [
      {
        title: "Choose the right crate",
        blocks: [
          "Airlines look at the crate before they accept a dog. Yours has to be able to stand, sit up straight, turn around and lie down in it. Measure your dog while it’s standing:",
          {
            rows: [
              [
                "Length",
                "From the tip of the nose to the start of the tail, plus half the length of a front leg up to the elbow.",
              ],
              ["Width", "Twice the width of the shoulders."],
              ["Height", "From the floor to the top of the head or ears, plus the bedding."],
            ],
          },
          "A dog with a short nose, such as a pug or a bulldog, needs a crate that is 10% larger, and shouldn’t fly in the hot months. A dog of more than 14 kg always gets a crate to itself.",
        ],
      },
      {
        title: "Let your dog get used to it",
        blocks: [
          "Put the crate in the living room weeks before the trip, with the door open and a blanket inside. Feed your dog in it. Then close the door for a few minutes, and for a little longer every day.",
        ],
      },
      {
        title: "Do the papers in this order",
        blocks: [
          {
            steps: [
              "Microchip. Without it, the vaccination after it doesn’t count.",
              "Rabies vaccination. For the EU, a dog has to be at least 12 weeks old for it.",
              "Waiting. The EU and Great Britain let your dog in after 21 days, not earlier.",
              "Blood test, if the country asks for one. This can take months, so find out early.",
              "Health certificate from an official vet. For the EU, your dog has to arrive within 10 days after it was signed.",
            ],
          },
        ],
        links: [{ label: "The papers you need", href: "/help/papers" }],
      },
      {
        title: "On the day of the flight",
        blocks: [
          {
            list: [
              "Give a light meal a few hours before, and water until you hand over the crate",
              "Go for a good walk just before",
              "Don’t give anything to calm your dog down. It’s risky during a flight, and airlines can refuse the dog",
              "Write your dog’s name, your phone number and the address on the crate",
            ],
          },
        ],
        links: [{ label: "How we transport pets", href: "/what-we-transport#pets" }],
      },
    ],
  },
  {
    slug: "what-the-tracking-statuses-mean",
    title: "What the tracking statuses mean",
    intro:
      "Your tracking page always shows one status. Here is what each one tells you, and whether you have to do something.",
    image: "/images/hero/parcels.jpg",
    alt: "A courier carrying two boxes and a bag across a city street",
    sections: [
      {
        title: "While all goes well",
        blocks: [
          {
            rows: [
              [statuses.pending, "We know about your shipment and are planning the pick-up."],
              [statuses.picked_up, "We have it. From now on you can follow every stop."],
              [statuses.in_transit, "It’s travelling to the next stop on its route."],
              [
                statuses.customs,
                "Customs is checking it. That can be done in a few hours or take several days. If we need something from you, it says so on the page.",
              ],
              [statuses.out_for_delivery, "The courier is on the way. Make sure someone is there."],
              [statuses.delivered, "It was handed over. The page shows when."],
            ],
          },
        ],
      },
      {
        title: "When something is in the way",
        blocks: [
          {
            rows: [
              [
                statuses.on_hold,
                "It’s waiting for something, such as a missing paper or a vet check. Read the note on the page.",
              ],
              [
                statuses.delivery_failed,
                "The courier came, but nobody could take it. We agree on a new day with you.",
              ],
              [statuses.returned, "It went back to the person who sent it."],
              [statuses.cancelled, "The shipment was stopped and won’t be delivered."],
            ],
          },
        ],
        links: [{ label: "Change a delivery", href: "/help/change-a-delivery" }],
      },
      {
        title: "Why nothing changes for days",
        blocks: [
          "The page changes when a shipment reaches or leaves a stop. A ship can be at sea for weeks without passing one, so a quiet page doesn’t mean that something is wrong.",
          "The day we expect to arrive is at the top. If it moves, you see it there first.",
        ],
        links: [{ label: "Track a shipment", href: "/track" }],
      },
    ],
  },
  {
    slug: "by-air-or-by-sea",
    title: "By air or by sea: how to choose",
    intro: "A plane is fast and a ship is cheap. Most of the time that settles it, but not always.",
    image: "/images/article-container-ship.jpg",
    alt: "Loaded container ship reflected in calm water",
    sections: [
      {
        title: "Take a plane when time counts",
        blocks: [
          "Where a ship needs weeks, a plane needs days. That makes it the right choice for live animals, for goods that spoil or go out of fashion, and for a part that a whole factory is waiting for.",
        ],
        links: [{ label: "Air freight", href: "/services/air-freight" }],
      },
      {
        title: "Take a ship for size and weight",
        blocks: [
          "For large loads a ship costs much less, and some things don’t fit in a plane at all. A container of 20 feet holds about 33 m³, one of 40 feet about 67 m³. You don’t have to fill it, because small loads can share one.",
        ],
        links: [{ label: "Sea freight", href: "/services/sea-freight" }],
      },
      {
        title: "Count from door to door",
        blocks: [
          "Don’t only compare the days on the water with the hours in the air. Loading, the port and customs come on top of both. A crossing of 24 days can easily become five weeks from door to door.",
        ],
      },
      {
        title: "Look at the size of your boxes",
        blocks: [
          "In a plane, large but light boxes are charged by their size. A box of 50 × 40 × 30 cm counts as 10 kg, even if only pillows are inside. By sea, light things are often a much better deal.",
        ],
        links: [{ label: "What it costs", href: "/help/prices" }],
      },
      {
        title: "Or take the train",
        blocks: [
          "On some routes, such as between China and Europe, there is something in between. The train is usually faster than a ship and cheaper than a plane.",
        ],
        links: [{ label: "Rail freight", href: "/services/rail-freight" }],
      },
    ],
  },
  {
    slug: "send-reptiles-abroad",
    title: "How to send reptiles abroad",
    intro:
      "Reptiles travel well when two things are right: the temperature and the papers. The papers take the longest.",
    image: "/images/hero/reptiles.jpg",
    alt: "A green and brown chameleon on a branch",
    sections: [
      {
        title: "Find out whether your animal is protected",
        blocks: [
          "Many reptiles fall under CITES, an agreement between almost all countries about trade in wild animals. Among them are iguanas, chameleons, monitor lizards, pythons, boas and land tortoises. Pets that were bred at home count too.",
          "For these you need a permit before they leave the country, and often one to enter the next. Allow at least 60 days. Without the permit, customs can take the animal away.",
        ],
        links: [{ label: "The papers you need", href: "/help/papers" }],
      },
      {
        title: "Prepare the box",
        blocks: [
          {
            list: [
              "A snake travels in a cloth bag that lets air through, tied shut",
              "Lizards and tortoises each get a box of their own, with air holes and something soft",
              "All of it goes into an insulated box, with heat packs in the cold and cold packs in the heat",
              "The label says what is inside, which side is up and that it’s alive",
            ],
          },
        ],
      },
      {
        title: "Stop feeding in time",
        blocks: [
          "A reptile with a full stomach travels badly. For adult snakes, three to seven days without food before the trip is common. Small and young animals need less, so ask your vet or breeder.",
        ],
      },
      {
        title: "Choose a good day",
        blocks: [
          "Not during a heat wave or hard frost. The best trip ends on a normal working day, when the vet at the border is there and someone can open the box straight away.",
        ],
      },
      {
        title: "After the trip",
        blocks: [
          "Unpack in a warm, quiet room. Offer water first, and wait with food until the animal has settled in.",
        ],
        links: [{ label: "How we transport reptiles", href: "/what-we-transport#reptiles" }],
      },
    ],
  },
  {
    slug: "how-to-pack-a-box",
    title: "How to pack a box",
    intro:
      "Most things break because they could move inside the box. A few minutes and enough padding prevent that.",
    image: "/images/transport/fragile-box.jpg",
    alt: "A cardboard box sealed with tape that says fragile",
    sections: [
      {
        title: "The basics",
        blocks: [
          {
            steps: [
              "Take a new, strong box. An old one has lost much of its strength.",
              "Put at least 5 cm of padding on the bottom.",
              "Wrap everything separately, and leave 5 cm between your things and each side.",
              "Fill all the gaps. Then shake the box gently. If something moves, add more.",
              "Close it with strong packing tape, along the middle and along both edges.",
              "Stick the address on the largest side, and put a second one inside.",
            ],
          },
        ],
      },
      {
        title: "Glass and other fragile things",
        blocks: [
          "Use two boxes. Pack your things well in the first one, and put it in a larger one with about 8 cm of padding all around.",
          "A sticker that says “fragile” helps, but it doesn’t replace the padding.",
        ],
      },
      {
        title: "Phones, laptops and batteries",
        blocks: [
          "Leave the battery in the device and switch it off completely. Loose batteries and power banks have rules of their own.",
        ],
        links: [{ label: "What can’t be sent", href: "/help/what-cannot-be-sent" }],
      },
      {
        title: "What to leave at home",
        blocks: [
          "Don’t use duct tape, masking tape or string. They come loose or get caught in machines. Wrapping paper around the box tears off, and the address goes with it.",
        ],
        links: [{ label: "How we transport parcels", href: "/what-we-transport#parcels" }],
      },
    ],
  },
];
