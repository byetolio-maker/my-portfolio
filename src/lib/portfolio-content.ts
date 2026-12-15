import {
  doc,
  getDoc,
  getFirestore,
  initializeFirestore,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  getAuth,
  type Auth,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type User,
} from "firebase/auth";
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
} from "firebase/storage";
import { firebaseConfig } from "./firebase-config";

export type Project = {
  number: string;
  title: string;
  category: string;
  description: string;
  image: string;
  tags: string[];
  featured?: boolean;
};

export type Service = { number: string; title: string; copy: string };
export type Social = { name: string; handle: string; href: string };

export type PortfolioContent = {
  site: {
    email: string;
    handle: string;
    location: string;
    year: string;
    available: string;
  };
  hero: {
    topLine: string;
    locationLine: string;
    word: string;
    yearMark: string;
    sideNote: string[];
    name: string;
    handle: string;
    portrait: string;
    bioTitle: string;
    bio: string;
    focus: string[];
    stack: string[];
    contact: string[];
  };
  about: {
    intro: string;
    shortLabel: string;
    statement: string;
    highlight: string;
    body: string;
    profileLabel: string;
    currently: string[];
    outsideLabel: string;
    outsideTitle: string[];
    outsideCopy: string;
    gameLabel: string;
    gameTitle: string[];
    gameCopy: string;
  };
  services: Service[];
  servicesIntro: string;
  workIntro: string;
  projects: Project[];
  stack: [string, string][];
  gaming: {
    intro: string;
    label: string;
    currentLabel: string;
    title: string[];
    copy: string;
    favourite: string;
    ritual: string;
  };
  rig: {
    intro: string;
    title: string[];
    copy: string;
  };
  rigItems: [string, string][];
  socialsIntro: string;
  socials: Social[];
  contact: {
    kicker: string;
    title: string[];
    copy: string;
  };
};

/**
 * Blank content skeleton. The portfolio renders ONLY what is stored in the
 * Firebase `portfolio/content` document (editable from /admin) — there is no
 * demo content and no hardcoded fallback text anywhere in the app.
 */
export const emptyPortfolioContent: PortfolioContent = {
  site: { email: "", handle: "", location: "", year: "", available: "" },
  hero: {
    topLine: "",
    locationLine: "",
    word: "",
    yearMark: "",
    sideNote: [],
    name: "",
    handle: "",
    portrait: "",
    bioTitle: "",
    bio: "",
    focus: [],
    stack: [],
    contact: [],
  },
  about: {
    intro: "",
    shortLabel: "",
    statement: "",
    highlight: "",
    body: "",
    profileLabel: "",
    currently: [],
    outsideLabel: "",
    outsideTitle: [],
    outsideCopy: "",
    gameLabel: "",
    gameTitle: [],
    gameCopy: "",
  },
  services: [],
  servicesIntro: "",
  workIntro: "",
  projects: [],
  stack: [],
  gaming: {
    intro: "",
    label: "",
    currentLabel: "",
    title: [],
    copy: "",
    favourite: "",
    ritual: "",
  },
  rig: {
    intro: "",
    title: [],
    copy: "",
  },
  rigItems: [],
  socialsIntro: "",
  socials: [],
  contact: {
    kicker: "",
    title: [],
    copy: "",
  },
};

export const firebaseConfigured = Object.values(firebaseConfig).every(Boolean);
let firebaseApp: FirebaseApp | null = null;
if (firebaseConfigured) {
  try {
    firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  } catch {
    console.warn("Firebase client initialization failed. Check the Firebase Web App configuration.");
  }
}
let firebaseAuth: Auth | null = null;
try {
  firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null;
} catch {
  console.warn("Firebase Authentication could not initialize. Check the Firebase Web App API key.");
  firebaseAuth = null;
}
export { firebaseAuth };
export const firebaseReady = Boolean(firebaseApp && firebaseAuth);
let firestore = null;
if (firebaseApp) {
  try {
    firestore = initializeFirestore(firebaseApp, { experimentalForceLongPolling: true });
  } catch {
    firestore = getFirestore(firebaseApp);
  }
}
const storage = firebaseApp ? getStorage(firebaseApp) : null;

const CONTENT_REF = firestore ? doc(firestore, "portfolio", "content") : null;
export const ADMIN_EMAIL = "mirzaali5152@gmail.com";
const ADMIN_CONFIG_REF = firestore ? doc(firestore, "portfolio", "admin") : null;

/**
 * Normalize a Firestore document into a full PortfolioContent. Missing or
 * malformed fields degrade to the empty skeleton — never to demo text.
 */
function normalizePortfolioContent(saved: Partial<PortfolioContent>): PortfolioContent {
  // `updatedAt`/`updatedBy` are metadata, and `videos`/`videosIntro` are
  // leftovers from the removed video section — none of them belong in the
  // typed content, and dropping them here also removes them from the
  // document on the next admin save.
  const {
    updatedAt: _updatedAt,
    updatedBy: _updatedBy,
    videos: _videos,
    videosIntro: _videosIntro,
    ...savedContent
  } = saved as Partial<PortfolioContent> & {
    updatedAt?: unknown;
    updatedBy?: unknown;
    videos?: unknown;
    videosIntro?: unknown;
  };
  const normalizePairs = (value: unknown): [string, string][] => {
    if (!Array.isArray(value)) return [];
    return value.map((item) => {
      if (Array.isArray(item)) return [String(item[0] ?? ""), String(item[1] ?? "")] as [string, string];
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        return [String(record.name ?? ""), String(record.category ?? record.value ?? "")] as [string, string];
      }
      return ["", ""] as [string, string];
    });
  };
  const normalizeStrings = (value: unknown): string[] =>
    Array.isArray(value) ? value.map((item) => String(item ?? "")) : [];
  return {
    ...emptyPortfolioContent,
    ...savedContent,
    site: { ...emptyPortfolioContent.site, ...(savedContent.site ?? {}) },
    hero: {
      ...emptyPortfolioContent.hero,
      ...(savedContent.hero ?? {}),
      sideNote: normalizeStrings(savedContent.hero?.sideNote),
      focus: normalizeStrings(savedContent.hero?.focus),
      stack: normalizeStrings(savedContent.hero?.stack),
      contact: normalizeStrings(savedContent.hero?.contact),
    },
    about: {
      ...emptyPortfolioContent.about,
      ...(savedContent.about ?? {}),
      currently: normalizeStrings(savedContent.about?.currently),
      outsideTitle: normalizeStrings(savedContent.about?.outsideTitle),
      gameTitle: normalizeStrings(savedContent.about?.gameTitle),
    },
    gaming: { ...emptyPortfolioContent.gaming, ...(savedContent.gaming ?? {}), title: normalizeStrings(savedContent.gaming?.title) },
    rig: { ...emptyPortfolioContent.rig, ...(savedContent.rig ?? {}), title: normalizeStrings(savedContent.rig?.title) },
    contact: { ...emptyPortfolioContent.contact, ...(savedContent.contact ?? {}), title: normalizeStrings(savedContent.contact?.title) },
    services: Array.isArray(savedContent.services) ? savedContent.services : [],
    projects: Array.isArray(savedContent.projects) ? savedContent.projects : [],
    stack: normalizePairs(savedContent.stack),
    rigItems: normalizePairs(savedContent.rigItems),
    socials: Array.isArray(savedContent.socials) ? savedContent.socials : [],
  };
}

export function explainFirebaseError(reason: unknown, operation: string) {
  const message = reason instanceof Error ? reason.message.replace("Firebase: ", "") : "";
  const code = reason instanceof Error && "code" in reason ? String(reason.code) : "";
  const normalized = `${code} ${message}`.toLowerCase();
  if (normalized.includes("nested arrays")) {
    return "This content includes a Firestore-incompatible nested list. Refresh the editor and save again after the latest update.";
  }
  if (normalized.includes("offline") || normalized.includes("unavailable")) {
    return `Unable to ${operation} because Firestore is unreachable. Enable Firestore in Firebase Console, deploy firestore.rules, then reload the preview.`;
  }
  if (normalized.includes("permission-denied") || normalized.includes("missing or insufficient permissions")) {
    return `Firebase denied this ${operation}. Deploy firestore.rules and confirm the signed-in email matches the authorized admin email.`;
  }
  return message || `Unable to ${operation}.`;
}

/**
 * Hard ceiling for the first Firestore read. Firestore itself can hang for a
 * long time when the network is down; the page must never sit on the boot
 * screen forever, so after this window we render the empty layout instead.
 */
const FIRESTORE_READ_TIMEOUT_MS = 10_000;

/**
 * Load the portfolio content directly from the Firebase `portfolio/content`
 * document. There is no demo fallback: a missing document yields the empty
 * skeleton (fill it in from the /admin editor and refresh).
 */
export async function loadPortfolioContent(): Promise<PortfolioContent> {
  if (!CONTENT_REF) return emptyPortfolioContent;
  const snapshot = await Promise.race([
    getDoc(CONTENT_REF),
    new Promise<null>((resolve) => {
      window.setTimeout(() => resolve(null), FIRESTORE_READ_TIMEOUT_MS);
    }),
  ]);
  if (!snapshot || !snapshot.exists()) return emptyPortfolioContent;
  return normalizePortfolioContent(snapshot.data() as Partial<PortfolioContent>);
}

export async function savePortfolioContent(content: PortfolioContent): Promise<void> {
  if (!CONTENT_REF || !firebaseAuth?.currentUser) throw new Error("Firebase admin access is not connected.");
  const currentUser = firebaseAuth.currentUser;
  await setDoc(CONTENT_REF, {
    ...content,
    stack: content.stack.map(([name, category]) => ({ name, category })),
    rigItems: content.rigItems.map(([name, value]) => ({ name, value })),
    updatedAt: serverTimestamp(),
    updatedBy: currentUser.email ?? ADMIN_EMAIL,
  }, { merge: true });

  const savedSnapshot = await getDoc(CONTENT_REF);
  if (!savedSnapshot.exists()) {
    throw new Error("Firebase accepted the save, but the portfolio document could not be read back.");
  }
  const savedContent = normalizePortfolioContent(savedSnapshot.data() as Partial<PortfolioContent>);
  if (JSON.stringify(savedContent) !== JSON.stringify(content)) {
    throw new Error("Firebase save could not be verified. Reload the editor and try again.");
  }
}

export async function signInAdmin(password: string): Promise<User> {
  if (!firebaseAuth) throw new Error("Firebase configuration is missing.");
  const credential = await signInWithEmailAndPassword(firebaseAuth, ADMIN_EMAIL, password);
  if (credential.user.email?.toLowerCase() !== ADMIN_EMAIL) {
    await signOut(firebaseAuth);
    throw new Error("This account is not authorized.");
  }
  return credential.user;
}

export async function changeAdminPassword(user: User, nextPassword: string) {
  if (!firebaseAuth || !ADMIN_CONFIG_REF) throw new Error("Firebase configuration is missing.");
  await updatePassword(user, nextPassword);
  await setDoc(ADMIN_CONFIG_REF, { email: ADMIN_EMAIL, passwordChangedAt: serverTimestamp() }, { merge: true });
}

export async function signOutAdmin() {
  if (firebaseAuth) await signOut(firebaseAuth);
}

export async function uploadPortfolioImage(file: File) {
  if (!storage || !firebaseAuth?.currentUser) throw new Error("Sign in before uploading assets.");
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file to upload.");
  if (file.size === 0) throw new Error("The selected image is empty.");
  if (file.size >= 10 * 1024 * 1024) throw new Error("Images must be smaller than 10 MB.");
  const safeName = file.name.replace(/[^a-z0-9._-]/gi, "-").toLowerCase();
  const fileRef = ref(storage, `portfolio/${Date.now()}-${safeName}`);
  const result = await uploadBytes(fileRef, file);
  const url = await getDownloadURL(result.ref);
  if (!url) throw new Error("Firebase uploaded the image but did not return a download URL.");
  return url;
}
