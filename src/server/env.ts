import { site } from "@/content/site";

/** Read when needed, so a missing key never stops the rest of the app. */
const read = (name: string) => process.env[name]?.trim() || undefined;

export const env = {
  get mongoUri() {
    const uri = read("MONGODB_URI");
    if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local.");
    return uri;
  },
  get appUrl() {
    return (read("APP_URL") ?? "http://localhost:3000").replace(/\/+$/, "");
  },
  /** For links on paper. Nobody else can open a website that runs on this computer. */
  get publicUrl() {
    const isHere = /^https?:\/\/(localhost|127\.)/.test(env.appUrl);
    return isHere ? `https://${site.domain}` : env.appUrl;
  },
  get gmail() {
    const user = read("GMAIL_USER");
    // Google shows app passwords in groups of four with spaces.
    const pass = read("GMAIL_APP_PASSWORD")?.replace(/\s+/g, "");
    return user && pass ? { user, pass } : undefined;
  },
  get mapboxToken() {
    return read("MAPBOX_ACCESS_TOKEN");
  },
  /** Photon finds street addresses while staff type. Its own public server is free. */
  get photonUrl() {
    return (read("PHOTON_URL") ?? "https://photon.komoot.io").replace(/\/+$/, "");
  },
  get trackerKey() {
    return read("TRACKER_API_KEY");
  },
};
