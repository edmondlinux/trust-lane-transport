# Trust Lane Transport

The website of Trust Lane Transport (trustlanetransport.com), which ships pets, cars, cargo and parcels worldwide: the public pages, live shipment tracking, and an admin area where staff manage the shipments. Built with Next.js, TypeScript, Tailwind CSS and MongoDB.

## Run it

You need Node.js 20.9 or newer, and a MongoDB database: one at MongoDB Atlas, or the one in Docker that comes with this project.

```bash
npm install
cp .env.example .env.local   # skip this if .env.local is already there
npm run db:up                # only for the database in Docker
npm run user:create          # makes your login, see "Admin area"
npm run seed:demo            # adds three made-up shipments and prints their tracking numbers
npm run dev                  # http://localhost:3000
```

For the real thing, run `npm run build` and then `npm run start`. Before you change anything for good, also run `npm run lint` and `npx tsc --noEmit`.

**The database** is the one in `MONGODB_URI` in `.env.local`. Its name stands at the end of the address, such as `…mongodb.net/trustlane`. Without a name, everything goes into a database called `test`. After you change the address, stop `npm run dev` and start it again, because a running site keeps its old connection. A new database is empty: run `npm run user:create` before you log in. Shipments don't move there by themselves.

Without the database the public pages still work. `/track` says that tracking isn't available, and nobody can log in.

## Pages

| Address | What it is |
|---|---|
| `/` | Home |
| `/about`, `/what-we-transport`, `/services`, `/locations`, `/customer-care`, `/articles` | The other public pages |
| `/services/…`, `/articles/…`, `/help/…` | One service, one article, one help page |
| `/track` | Search for one or more tracking numbers |
| `/track?number=TLT-…` | One shipment: status, map, sender, receiver, route and what is being shipped. Customers can download its label here |
| `/login` | Login for staff |
| `/admin` | All shipments: search, filter and sort |
| `/admin/shipments/…` | One shipment: download its label, add updates, edit or delete it, resend its emails. Also the form for a new one |

An open tracking page updates by itself when the shipment changes.

Anyone who has a tracking number can see both names, companies and addresses, and everything about the package except the instructions. Phone numbers and email addresses are partly hidden, and that happens on the server, in `src/server/shipments/tree.ts`.

## Admin area

Go to `/login`, or use the Login button on any page. While you are logged in, that button says Dashboard and opens the shipments, also in the menu on phones. The first account is `ADMIN_EMAIL` with `ADMIN_PASSWORD`, both in `.env.local`. To change the password, or to add a person with another email address, change those two and run `npm run user:create` again.

- **Every change shows on the customer's tracking page within seconds.** Private notes and the package's instructions stay with staff. The value of the package doesn't.
- **A wrong step can be taken back.** Choose the last step that was right under "Add an update". The history keeps what was recorded, marked "No longer counts".
- **Choosing an address fills in all of it.** Start typing a street address, or paste a whole one, then choose a match from the list. That sets the street, city, state or region, postal code and country. A long street is in the list once for each of its postal codes. When only the street was found, the form asks you to check the house number and the postal code. Without a match, type the address yourself.
- **Those addresses come from [Photon](https://photon.komoot.io)**, a free public server with the map data of OpenStreetMap. It receives what is typed into "Street address", but not who typed it or for which shipment. It is only meant for a few searches now and then, and nobody promises that it always answers. For many shipments a day, run your own Photon server and set `PHOTON_URL` in `.env.local`.
- **Cities are found without a key**, in a built-in list of 48,882 places. Choosing one also fills in the country, and the state or province in the United States, Canada and Australia. Without a match, a stop is still saved, but the customer's map leaves it out.
- **Weight and size can be in any unit.** Choose kilograms, grams, tonnes, pounds or ounces, and centimetres, metres, inches or feet. Customers read both in the units of their own region: pounds and inches in the United States, Liberia and Myanmar, kilograms and centimetres everywhere else. The time zone of their device tells which.
- **Every shipment has a label.** "Download shipment label" makes a PDF of 4 × 6 inches, the paper of label printers. Yours has everything about the shipment, with the value, the instructions, and the phone numbers and email addresses in full. Customers have the same button on their tracking page, but their label only has what that page shows: no instructions, and phone numbers and email addresses partly hidden. The QR code opens the tracking page at `APP_URL`. While that is `localhost`, the code opens trustlanetransport.com, because a phone can't open a website on your computer.
- **The package types** are `packageGroups` in `src/lib/shipments.ts`. Add your own there, but keep the short names that shipments already use.
- **Emails wait for Gmail.** Until `GMAIL_USER` and `GMAIL_APP_PASSWORD` are set in `.env.local`, they are listed on the shipment's page but not sent. Afterwards, "Send again" sends them.
- **Every email has the label attached**, as a PDF. It is the customers' label, so it shows no instructions and only parts of the phone numbers and email addresses. It has the details at the moment of sending, also with "Send again".
- **The tracking number is there before the shipment.** The form for a new shipment shows it at the top, and it opens the tracking page once the shipment is created. Then a window shows it again, with a button to copy it.
- **Deleting hides a shipment**, for staff and customers. Its record stays in the database.

Nobody gets in without logging in: the API checks it, and so does every function in `src/lib/admin/data.ts` that reads shipments for a page.

## Name, contact and logo

The name, the domain and the email address are at the top of `src/content/site.ts`. All pages and emails take them from there.

The folder `brand` has the logo for everything outside this website, such as invoices and social media: `logo` for light backgrounds, `logo-white` for dark ones, and `icon` for profile pictures. The SVG files stay sharp at any size, and the PNG files open everywhere.

On the website the logo is `src/components/ui/Logo.tsx`. Its shapes are in `src/content/logo.ts`, and the shipment label uses them too. In `src/app`, `icon.svg` and `favicon.ico` are for the browser tab, `apple-icon.png` for the home screen of a phone and `opengraph-image.jpg` for shared links. The tracking page has a different one, in `src/app/track`. After changing the headline, the logo or the photos, `npm run images:share` draws both again. The emails use `public/images/email-logo.png`.

### As an app

People can install the website on a phone or computer. `src/app/manifest.ts` has its name, colours and shortcuts. `npm run images:icons` draws its icons in `public/icons` from the logo. `public/sw.js` shows `public/offline.html` when there is no internet, and keeps nothing else on the device. It only runs after `npm run build`, and installing needs `https` (or `localhost`).

The Docker container and the local database still have the project's first name, `generix`. No customer sees it.

## Support chat

The chat in the corner of the public pages comes from [Smartsupp](https://www.smartsupp.com). Answer customers and change its colour and texts in your account there. Its key is `smartsuppKey` in `src/content/site.ts`. The login page and the admin area don't have the chat.

## The pictures at the top of Home

They change like the pages of a book. The list is `heroPictures` in `src/content/home.ts`: add one, or change the order, the name or the part that stays visible. `light` sets how dark a photo gets, so that the white text on it stays readable. The time between two turns is `SECONDS` in `src/components/hero/HeroBook.tsx`.

In browsers without WebGL the pictures fade into each other. On devices set to less motion they also wait until somebody chooses one.

## Map

The tracking page draws the route on a dotted map, which needs no key. To show a Mapbox map in its place, put a public token (it starts with `pk.`) in `.env.local` as `NEXT_PUBLIC_MAPBOX_TOKEN`, then restart `npm run dev` or build again. If Mapbox can't be reached, the dotted map stays.

## Where things are

| Folder | What is in it |
|---|---|
| `src/content` | All the text on the pages. Start here to change words, links or quotes |
| `src/app` | One folder for each page. `globals.css` has the colours, text sizes and animations |
| `src/components` | The parts the pages are made of |
| `src/lib/tracking` | What the tracking page works out: route, map, labels and texts |
| `src/components/admin`, `src/lib/admin` | The admin area: its forms, and what it reads and works out |
| `src/lib/label`, `src/fonts` | The shipment label and its font. `contents.ts` says what is on it for staff and for customers |
| `src/server`, `src/app/api` | The API and the database. See [BACKEND.md](BACKEND.md) for the API, email and keys |
| `public/images` | Photos. Where each came from is in [IMAGE_CREDITS.md](IMAGE_CREDITS.md) |

## Before launch

**Fill in.** What is empty stays hidden.

- `socialLinks` in `src/content/site.ts`: your own profiles. Their icons show in the footer as soon as they are there.
- `film` in `src/content/about.ts`, if you have one. It gets a play button at the top of `/about`.

**Replace.** This is sample content from the design:

- The customer quotes on the Services page: `quotes` at the end of `src/content/services.ts`. Two of them say "Placeholder quote" on the website.
- The partner logos in `src/components/sections/BrandLogos.tsx` are redrawn. Put the official files there, as your partners want their logos shown. The list of partners is `src/content/partners.ts`.

**Check.** The texts say what you ship, how it works, what customers have to do and what can't be sent. Make sure that you can keep all of it:

- `transport.ts`, `services.ts` and `locations.ts` in `src/content`: what you ship, and how it is collected and delivered.
- `help.ts`, `faqs.ts` and `customer-care.ts`: customs, papers, prices, delays, damage and claims.
- `articles.ts`: advice for customers.

**Also:**

- Make the mailbox `support@trustlanetransport.com` and read it. The website shows it on every page, and replies to the emails about a shipment go there too.
- Set `APP_URL` to `https://trustlanetransport.com` on the server. The links and the logo in the emails and the QR codes on the labels need it.
- Make a login with your own email address, in place of the first account.
- In MongoDB Atlas, allow the IP address of your server. Also give the website a database user that can only read and write its own database, not an administrator.
- Write a privacy notice, because the website has none yet. It should also say that street addresses go to Photon while staff type them, and that the support chat comes from Smartsupp, which sets cookies and sees which pages somebody visits, with the tracking number in the address.
