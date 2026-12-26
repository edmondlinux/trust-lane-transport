# Build prompt: Generix shipping and logistics website

You are building a complete, responsive, 5-page marketing website that visually matches a Figma design. Work through this file from top to bottom and do not stop until every item in "Definition of done" passes.

- **Figma file:** https://www.figma.com/design/QvVezkrsW4sV97ZOd40hwc/Shipping-and-Logistics-Company-Profile-Website-Design--Preview-?node-id=2-55
- **File key:** `QvVezkrsW4sV97ZOd40hwc`
- **Home desktop node:** `2:55` (1440 × 7992)
- **Reference captures:** `design-reference/` in this project

## 1. Read this before touching Figma

1. **The design is flattened.** Node `2:55` is a single rectangle with a picture of the whole page as its fill, and the other pages appear to be the same. There are no text layers, components, variables or separate photos. `get_design_context` will not return usable layout code. Do not retry it hoping for more, and do not ship the page picture as the website.
2. **Figma reads are limited.** A Starter plan or a View seat gets 20 MCP reads per month, and this account's were used up on 2026-12-25. If a call returns a limit error, do not retry. Continue with this file and `design-reference/`, which are enough to build the site.
3. **Order of trust when sources disagree:** full-resolution page images, then `design-reference/`, then the numbers in this file. The numbers were measured from 50% zoom captures: treat positions as accurate to about ±4px.

### If Figma access works

Load the Figma design-to-code skill (`figma-design-to-code`), call `create_session`, then spend as few calls as possible:

1. `get_metadata` on page `0:1` to list the 5 desktop and 5 mobile page nodes. If `0:1` is not a valid page, call it with no `nodeId` to get the page ID.
2. `download_assets` on that page node. It can return up to 20 original images in one call. If it refuses a page node, call it once for each of the 10 page images.
3. Save the results as `design-reference/full/<page>-desktop.png` and `<page>-mobile.png`. Download at once, because the URLs expire.

### If Figma access does not work

Look in `design-reference/full/` in case the user exported the pages by hand. If it is empty, build from the captures and this spec. The dark toolbar and the blue "Sign up" bar in the captures belong to Figma, not to the design.

| Capture files | Shows |
|---|---|
| `00-all-pages-overview.jpg` | All pages: desktop on the left, mobile on the right |
| `01-home-a` to `01-home-f` | Home desktop, top to bottom |
| `02-about-and-03-services-a` to `-c` | About (left) and Services (right) |
| `04-customer-care-top.png`, `04-customer-care-lower.jpg` | Customer Care desktop |
| `05-locations-and-04-care-right.jpg` | Locations desktop (center) and the right side of Customer Care |
| `06-mobile-all-a` to `-g` | Mobile, left to right: Home, About, Services, Customer Care, Locations |

Open and study every capture before writing code.

## 2. Stack

- Next.js (App Router), TypeScript and Tailwind CSS, current stable versions
- Inter through `next/font/google`
- Material-style filled icons (for example `react-icons/md`), which match the design's icon set
- No UI kit, and no backend: forms and tracking are front-end only

Create the app in this folder. `BUILD_PROMPT.md` and `design-reference/` already exist here, so if the generator refuses a non-empty folder, generate it in a temporary folder and move the files in. Do not delete those two items. Keep `design-reference/` out of `public/`.

| Route | Page | Desktop height | Mobile height |
|---|---|---|---|
| `/` | Home | 7992 | ~9764 |
| `/about` | About | ~4692 | ~5993 |
| `/services` | Services | ~3583 | ~3663 |
| `/customer-care` | Customer Care | ~2499 | ~3950 |
| `/locations` | Locations | ~2499 | ~3683 |

Heights are for a 1440px desktop and a 360px mobile viewport.

## 3. Design tokens

### Colors

Sampled from compressed captures. Re-sample from full-resolution images if you get them.

| Token | Value | Used for |
|---|---|---|
| `brand` | `#0B47CB` | Blue sections, buttons, links |
| `ink` | `#000000` | Headings, dark quote band, Search button |
| `body` | about `#666666` | Paragraphs, footer links |
| `surface` | `#FAFAFA` | Home hero, cards, CTA and footer |
| `white` | `#FFFFFF` | Page background |
| `line` | about `#E5E5E5` | Dividers and borders |
| `control` | `#F2F2F2` | FAQ round buttons |

Corners are square or nearly square (0 to 4px). There are no shadows and no gradients.

### Typography (Inter)

| Style | Desktop size / line height | Weight | Mobile |
|---|---|---|---|
| H1 and section H2 | 60 / 72 | 700 | H1 36 / 46, H2 about 24 / 34 |
| CTA heading | 48 / 58 | 700 | about 24 / 34 |
| Dark band quote | 48 / 58 | 600 | about 24 / 34 |
| Large stat | 72 | 700 | about 36 |
| Subheading, "Documents and Packages" | 32 | 600 | about 24 |
| Testimonial quote | 32 / 42 | 400 | about 18 / 28 |
| Card or feature title | 28 on Services list, otherwise 24 to 28 | 600 | about 18 |
| Article title | 24 / 34 | 500 | about 18 / 28 |
| Body | 18 / 28 | 400 | about 16 / 26 |
| Nav, footer links | 14 | 400 | 14 |

Use negative letter spacing only if an overlay comparison shows it is needed.

### Layout

- Desktop content width is **1140px**, centered, leaving 150px margins at 1440px.
- Three-column grid: 360px columns with 30px gutters.
- Header: 88px high, spanning the full page width with about 30px side padding.
- Mobile: 24px side margins, giving 312px of content at 360px wide.
- Choose sensible tablet layouts between the two. The design has none. Suggested breakpoints: 768 and 1200.

## 4. Shared components

Copy is reproduced below as it appears in the design. Keep the wording, but correct the design's typo "Lean More" to "Learn More". List any copy you could not read in your final report.

**Header.** Logo mark (a black circle cut by a horizontal wave-like band) plus "Generix". Center links: About, Services, Location (with a small dropdown arrow), Our Strength, Customer Care. Right: "Track" as text and "Login" as a button.
- Light version (Home, Customer Care): black text, blue Login button, `surface` background.
- Dark version (About over the photo, Services and Locations on blue): white text and logo, white Login button with black text, thin translucent bottom line.
- Mobile: menu icon on the left and the logo centered. The design does not show the open menu, so build a simple full-screen one in the same style.
- Link targets: About `/about`, Services `/services`, Location `/locations`, Our Strength `/#why-choose-us`, Customer Care `/customer-care`, Track `/customer-care#track`. Login is a placeholder with no form.

**CTA band** (`surface` background, flows straight into the footer). Heading on three lines: "Make sure you choose / the right expedition / services for your delivery". On the right, a blue button about 230 × 64 with "Contact Us" at the left and a long arrow at the right. It links to `/customer-care`. A thin divider follows. Mobile: centered heading, then the button.

**Footer** (`surface`). Four columns:
1. Logo, then "Generix Express provides customized services for customers around the world from 50+ leading industries. For more information please"
2. **Products**: Features, Enterprise, Security, Customer Stories, Pricing, Demo
3. **Company**: About Us, Leadership, News, Media Kit, Career, Documentation
4. **Office -** "123 Anywhere St., Any City, ST 12345", then **Contact us -** "support@designspace.io"

Bottom row: "© 2020 All rights reserved - Generix" on the left, and Instagram, Twitter and Dribbble icons on the right. Mobile: logo and text, then Products and Company side by side, then Office, Contact, copyright, and icons, all left-aligned.

The CTA band and footer together are about 944px tall on desktop.

## 5. Pages

`y` values are approximate distances from the top of the page at 1440px wide.

### 5.1 Home `/`

1. **Hero** (y 0 to 897, `surface`). H1 on three lines: "We provide logistics / solution tailor-made / for individual customer!". To the right, starting at the third grid column and aligned to the bottom of the H1: "Generix Express provides customized services for customers around the world from 50+ leading industries. For more information please". Below, a 1140 × 427 photo of stacked shipping containers at y 470, with a white circular play button (about 90px) in the center. The button opens an accessible modal with a placeholder, since there is no video.
2. **Why choose us?** (`id="why-choose-us"`, heading at y 1177). Three columns, each with an icon, title, text and blue "Learn More →":
   - Top Team (people icon), Customer Support (contact card icon), Competitive Rates (price tag with a heart icon)
   - Text for each: "Sometimes features require a short description. This can be detailed description or just a short text."
3. **The tools you need to win / and keep more clients** (heading at y 1823). A 3 × 2 grid using the same text and no links: Marine Cargo Services (ship), Air Cargo Services (plane), Inland Cargo Services (truck), Heavy Equipment Services (heavy vehicle), Car Shipping Services (car), Container Sea Cargo (cargo vessel).
4. **Map band** (y 2587 to 3947, full-width `brand`). Small label "Industry Knowledge". Heading "Powering innovation / across industries, globally." in white. A dotted world map 1140px wide in lighter blue, with small white dots and four white pins (North America, Europe, West Africa, Australia). Then four stats, each with a thin line under the number:
   - **$5b+** Equity value: "More than $5b USD in equity value created"
   - **932** Ventures: "We've built, invested in and accelerated hundreds of ventures, globally"
   - **81%** Successful pilots: "We have facilitated hundreds of pilots between corporates and startups with an unmatched success rate"
   - **85+** Fortune 500 partners: "Working with us to solve big challenges"
5. **Testimonial** (y 4068). A 360 × 369 photo of port cranes, joined to a 780px `surface` panel. Quote: "Designspace has consistently delivered above and beyond my expectations! Brilliant design work, incredible response time and a really friendly team". Then "Alan Dennis", "CEO of Amazon", and a grey Amazon logo at the right. Below, four tabs: Amazon, Creative Market, Airbnb, Shopify. The active tab is in full color with a blue underline and the others are grey. Selecting a tab changes the testimonial; use clearly marked placeholder text for the three the design does not show. On mobile the tabs scroll sideways.
6. **The latest articles / and industry insights** (heading at y 4880, "View All" underlined blue link at the right). Row 1 is one card two columns wide (750px) plus one 360px card. Row 2 is three 360px cards. Photos are about 218px high. Each card has a title and "Article — October 7, 2020":
   - Cdc Issues Health Alert Notice For Travelers To Usa From Hon (wide: container yard from above)
   - Cheap Airline Tickets Great Ways To Save (loaded container ship on calm water)
   - Global Resorts Network Grn Putting Timeshares To Shame (dark blue container against blue sky)
   - The Luxury Of Traveling With Yacht Charter Companies (tall stacks of wrapped cargo)
   - Family Safari Vacation To The Home Of The Gods (freight train in a misty forest)
7. **Frequently / Asked Questions** (heading at y 6040). A 943px accordion, centered, with rows about 129px apart and thin dividers. Questions are "What mostly people want to ask no.1 ?" through "no.5 ?". Round `control` buttons (about 64px) show plus or minus. The second item is open at first: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
8. **CTA band and footer** (y 7048).

### 5.2 About `/about`

1. **Hero** (0 to 747). Full-width photo of a red cargo ship on dark sea seen from above, with a dark overlay. Bottom-left H1: "Generix – supporting your / business with logistics". Right: "Sometimes features require a short description. This can be detailed description or just a short text."
2. **Stats** (y 913). Three columns with a thin line under each number: **320k +** People working at Generix, **1,035k** Parcels deliver per year, **409** Territories served.
3. **Intro** (y 1288). Left: "We are the digital / logistics company / for Indonesia". Right column, starting about 680px from the content's left edge:
   - Bold lead: "We want to lead the way towards sustainable DIGITAL logistics – we strive to run efficient operations by being a highly trusted company and partner that protect the environment, provide an ideal place to work for all."
   - "With well-working logistics, your business also runs smoother. This goal guides our everyday actions."
   - "We are a rapidly growing domestic family business, and one of Finland's largest businesses in the logistics field. We offer customised transportation, forwarding and storage services as well as versatile delivery chain management solutions everywhere in the world."
   - "Our workdays are filled with new transportations and logistics services, and new opportunities like your commission. We will handle it carefully and on time, together with our trusted partners."
4. **Life inside Generix** (y 2175). Three top-aligned photos with 30px gaps: 457 × 446 (three colleagues laughing at a table), 358 × 497 (person holding boxes with a drawn face), 264 × 331 (two people handling a parcel). Below: "We're part of the world's / leading logistics group" on the left, and from the second photo's left edge: "We are an international team of over 400,000 shipping professionals, united by a passion for logistics. And we work in a unique environment. DHL is as innovative as a start-up, with the power of an international organization."
   Mobile: the first photo is full width and the other two sit side by side below it.
5. **Get more info about us** (32px heading). Four `surface` cards, 264 × 314, from y 3318: Team and Company structure (briefcase), Generix Branches (building), Award and Certification (certificate), Official Clients (people). Each has "Learn More →" at the bottom.
6. **CTA band and footer** (y 3751).

### 5.3 Services `/services`

1. **Hero** (0 to 747, `brand`). Bottom-left H1: "Together with our carefully / selected partners, we offer / you global service". Right: "We provide customised transportations, forwarding and storage services as well as versatile delivery management solutions everywhere in the world."
2. **Transportation and / special services** (y 906). Right: "Whatever your transportation needs, you can rest assured that we will ensure timely delivery together with our competent partners, while you focus on your core business." Then a 1140 × 602 photo of a loaded container ship under port cranes (y 1082).
3. **Service list.** Two columns covering about the right 80% of the content width. Each row has a grey arrow, a title and a bottom line. Left: Air freight, Sea freight, Road transportations. Right: Rail freights, Outsourcing logistics and storage, Other specialised services. Mobile: one full-width column.
4. **Quote band** (y 2117 to 2641, black). White text: "Logistics and customs are not my core business, and not my favourite thing to take care of. It's a relief to get help from CHS' contact people." Then "**Harvey Mitchell,** Office Manager of Designspace" and previous/next arrows on the right. Build a working slider and mark any extra slides as placeholders.
5. **CTA band and footer** (y 2641).

### 5.4 Customer Care `/customer-care`

1. **Top section** (0 to 788, `surface`). H1 "Customer Care". Left, a white card about 555px wide (`id="track"`):
   - "Contact Lookup", an input with the placeholder "Enter your tracking number(s)" and a blue "Track" button, then the helper text "Your tracking number lets us find the right division contact to answer your questions." (small in the captures, so verify it)
   - Divider, then "No tracking number?", "If you have other shipping reference numbers...", "Learn More →"

   Right, a 2 × 2 grid of white cards, each with an arrow at top right:
   - Generix for business: "Shipping regularly? Request a business account and profit from exclusive benefits"
   - Reschedule a Delivery: "This can be detailed description or just a short text"
   - Pay Custom Duties: "Sometimes features require a short or complete description."
   - Do you suspect you received a fraudulent email?: "Let us know"
2. **Documents and Packages** (32px heading, bordered panel from y 1018 to 1441, split into two halves by a vertical line):
   - **Generix Express** (blue fast-parcel icon): "Express courier delivered parcel and documents service for your shipping needs. Sometimes features require a short or complete description." Divider. "Shipment Tracking and Status": phone (269) 546-1951, Send Email, FAQ, Tips and Advice
   - **Generix eCommerce Solutions** (blue store icon): "Standard international and domestic parcel services. Available to private and business customers." Divider. "Consumers :" phone (269) 546-1951, Send Email, Chatbot. "Business :" phone (903) 391-2392, Send Email, FAQs. Phone numbers are small in the captures, so verify them.
3. **CTA band and footer** (y 1559).

### 5.5 Locations `/locations`

1. **Hero** (0 to 578, `brand`, centered). H1 "Find Generix locations / in the Indonesia". A white search bar about 555 × 64 with the placeholder "Find location near" and a black "Search" button.
2. **In-store shipping services near you** (centered 32px heading). Text: "We are here to help. We'd like to remind you of all the ways we can help you safely print, pack and ship. Find Generix services when and where you need them." Three 360px cards from y 879 with 360 × 240 photos:
   - **Generix Office** (glass building with palm trees): "Choose from over 2,000 locations, many open later than The UPS Store, offering packing and domestic and international shipping services", "Conveniently hold packages for pickup at our locations", "Get printing services for posters, presentations and more"
   - **Generix Ship Center** (red brick building): "Ship domestic or international packages with Generix Express® packages, including some approved dangerous goods", "Drop off Generix Ground packages, hold your Generix Express package for pickup", "Get later cutoff times for Generix Express shipments"
   - **Generix Authorized ShipCenter** (modern blue and silver building), plain text with no bullets: "Visit independently owned and operated stores for your packing needs and to select Generix services for your domestic and international shipments."
3. **CTA band and footer** (y 1556).

## 6. Mobile rules (360px)

- Section headings, hero text, Home features, tools and stats are **centered**, in one column. About's intro, article cards, Customer Care cards, location cards and the footer stay **left-aligned**.
- The Home testimonial stacks the photo above the quote panel.
- "View All" moves below the articles and is centered.
- The quote band arrows sit at opposite edges.
- No sideways page scroll at 320, 360, 390, 768, 1024 or 1440px.

## 7. Images

Work down this list for each photo:

1. **From Figma.** If you have full-resolution page images, crop each photo at its position. Use the crop only when it is at least as large as its display size and has no text, button or overlay baked in. The Home hero has a play button over it and the About hero has a heading over it, so those two need a replacement.
2. **Free stock.** Search Unsplash, then Pexels, then Pixabay for the closest match in subject, angle, color and crop. Check that the photo's own page shows a free license that allows commercial use. Skip Unsplash+ and other paid images.

Then:

- Download into `public/images/` with clear names. Never hotlink, and leave no temporary Figma URLs in the code.
- Never use the low-resolution captures in `design-reference/` as site images.
- Record every image in `IMAGE_CREDITS.md`: file name, source URL, photographer, license.
- Use `next/image` with correct sizes and useful alt text.
- Build the Generix logo as an SVG. For the dotted map, use a freely licensed SVG or generate one from public-domain map data.
- The Amazon, Creative Market, Airbnb and Shopify logos are trademarks, and the design's testimonial is sample content. Keep them in one data file so they are easy to replace, and tell the user to replace them before launch.

## 8. Behavior and quality

- Working: navigation, mobile menu, Location dropdown (links to `/locations`), FAQ accordion, testimonial tabs, quote slider, video modal, tracking form and location search. The forms validate empty input and show a clear demo message. They must not invent real tracking results.
- Links without a page in this design must not lead to a 404.
- Subtle hover and visible focus states. Respect `prefers-reduced-motion`.
- Semantic HTML, one H1 per page, labelled inputs, full keyboard use, and correct ARIA on the menu, accordion, tabs and modal.
- A title and description for every page.
- Reusable components, with page copy in data files.

## 9. Order of work

1. Study the captures and try Figma once, as described in section 1.
2. Set up the project, tokens, fonts, Header, CTA band and Footer.
3. Gather the images and write `IMAGE_CREDITS.md`.
4. Build Home, then compare and fix it before moving on.
5. Build About, Services, Customer Care and Locations, comparing each one.
6. Do the mobile pass, then the interaction and accessibility pass.

**How to compare:** screenshot each page in a real browser at 1440px and 360px wide, put it beside the matching capture, and check section order, line breaks, sizes, spacing, colors and image crops. Fix the differences and repeat. If you have full-resolution images, overlay them at 50% opacity.

## 10. Definition of done

- [ ] All 5 routes match the design at 1440px and 360px
- [ ] Desktop headings break onto the same lines as the design
- [ ] Section positions are within about 10px of the values here, or the difference is explained
- [ ] Every photo is local, sharp and listed in `IMAGE_CREDITS.md`
- [ ] No sideways scroll at any width in section 6
- [ ] Every interaction in section 8 works by mouse and keyboard
- [ ] Lint, type check and production build all pass, with no browser console errors
- [ ] Final report covers: how to run the site, which images were replaced, any unreadable copy, placeholders, and any known differences from the design

Do not claim a match you have not checked with a screenshot.

---

## Short prompt to paste into the AI agent

> Read `BUILD_PROMPT.md` in this project completely and follow it exactly. Study every image in `design-reference/` first. Use your Figma design-to-code skill only as section 1 describes, and if Figma reports a call limit, continue without it. Build all 5 pages for desktop and mobile, get the images as section 7 describes, compare your work with the design in a real browser, and keep going until every item in "Definition of done" passes.
