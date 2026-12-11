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
export type Video = { title: string; type: string; date: string; image: string };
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
  videosIntro: string;
  videos: Video[];
  socialsIntro: string;
  socials: Social[];
  contact: {
    kicker: string;
    title: string[];
    copy: string;
  };
};

const asset = (name: string) => `/assets/${name}`;

export const defaultPortfolioContent: PortfolioContent = {
  site: {
    email: "mirzaali5152@gmail.com",
    handle: "@ceoaliee",
    location: "Pakistan",
    year: "2026",
    available: "Open to projects",
  },
  hero: {
    topLine: "ALI / CREATIVE PORTFOLIO",
    locationLine: "PAKISTAN · 2026",
    word: "Portfolio",
    yearMark: "'26",
    sideNote: ["Frontend developer", "Digital creator", "Gamer"],
    name: "Ali",
    handle: "/ CEOALIEE",
    portrait: asset("avatar.png"),
    bioTitle: "Hello!",
    bio: "Hi, my name is Ali — a frontend developer and digital creator from Pakistan with a passion for thoughtful interfaces, technology, gaming and the stories behind the build.",
    focus: ["Frontend", "UI systems", "Creator content"],
    stack: ["React · Vite", "Firebase · Figma", "JavaScript"],
    contact: ["@ceoaliee", "Pakistan", "Open to projects"],
  },
  about: {
    intro: "A frontend developer from Pakistan with a camera nearby and a controller never too far away.",
    shortLabel: "The short version",
    statement: "I make the internet feel a little more",
    highlight: "human",
    body: "I'm interested in the space where useful technology meets a strong visual voice. My work moves between product interfaces, personal experiments and the stories creators tell while they build.",
    profileLabel: "Profile / 00—01",
    currently: ["Building / sharing", "/ playing"],
    outsideLabel: "Outside the browser",
    outsideTitle: ["Creator", "mindset."],
    outsideCopy: "Documenting the messy middle — not just the polished launch.",
    gameLabel: "Always curious",
    gameTitle: ["Tech / play", "/ repeat."],
    gameCopy: "The work is serious. The process doesn't have to be.",
  },
  services: [
    { number: "01", title: "Frontend development", copy: "Responsive websites and web apps with a point of view." },
    { number: "02", title: "Interface direction", copy: "Clear systems for digital products people actually enjoy using." },
    { number: "03", title: "Creator content", copy: "Tech, process and the honest behind-the-scenes of building online." },
    { number: "04", title: "Gaming stories", copy: "Play sessions, streams and the culture around the games I keep coming back to." },
  ],
  servicesIntro: "Four lanes, one consistent obsession: making things worth spending time with.",
  workIntro: "Things I've built, shaped or stayed up too late getting right.",
  projects: [
    { number: "01", title: "The Motion Edit", category: "Editorial web experience", description: "A cinematic editorial system for a culture publication where every scroll feels like turning a page.", image: asset("reference-editorial.png"), tags: ["React", "Motion", "Editorial"], featured: true },
    { number: "02", title: "Play / Pause", category: "Creator platform", description: "A focused home for long-form video, short clips and the ideas between uploads.", image: asset("reference-portfolio.png"), tags: ["Vite", "UI systems"] },
    { number: "03", title: "Grid Theory", category: "Design system", description: "A flexible visual language built from rhythm, contrast and a little controlled chaos.", image: asset("reference-graphic.png"), tags: ["Figma", "Tokens"] },
    { number: "04", title: "Signal / Noise", category: "Personal experiment", description: "An interactive study in attention, typography and the soft power of a really good interface.", image: asset("reference-designer.png"), tags: ["JavaScript", "Canvas"] },
  ],
  stack: [
    ["HTML / CSS", "FRONTEND"], ["JavaScript", "FRONTEND"], ["React", "FRONTEND"], ["Vite", "FRONTEND"],
    ["Tailwind CSS", "FRONTEND"], ["Firebase", "BACKEND"], ["Git / GitHub", "TOOLS"], ["Figma", "DESIGN"],
    ["VS Code", "TOOLS"], ["OBS Studio", "CONTENT"], ["DaVinci Resolve", "CONTENT"], ["Notion", "TOOLS"],
  ],
  gaming: {
    intro: "...I'm playing. Not for the leaderboard. For the feeling.",
    label: "The after-hours department",
    currentLabel: "Current rotation",
    title: ["Play", "mode."],
    copy: "A little Valorant. A little story mode. A lot of “one more round.”",
    favourite: "Valorant",
    ritual: "Headset",
  },
  rig: {
    intro: "The little room where ideas become interfaces, edits and very late uploads.",
    title: ["The", "machine."],
    copy: "Quiet enough to think. Fast enough to never be the excuse.",
  },
  rigItems: [
    ["CPU", "Ryzen 7 7700"], ["GPU", "RTX 4070 Super"], ["RAM", "32GB DDR5"], ["BOARD", "B650 WiFi"],
    ["DISPLAY", "27\" 165Hz"], ["KEYBOARD", "Keychron K2"], ["MOUSE", "Logitech G Pro"], ["AUDIO", "HyperX Cloud"],
  ],
  videosIntro: "Notes from the build, the desk and everywhere the camera comes along.",
  videos: [
    { title: "Building a portfolio that feels like you", type: "Build log", date: "08.06.24", image: asset("reference-editorial.png") },
    { title: "The setup tour: less gear, more focus", type: "Setup", date: "21.05.24", image: asset("reference-portfolio.png") },
    { title: "What I learned shipping in public", type: "Creator notes", date: "03.04.24", image: asset("reference-extra.png") },
  ],
  socialsIntro: "The good stuff lands here first.",
  socials: [
    { name: "Instagram", handle: "@ceoaliee", href: "https://instagram.com/ceoaliee" },
    { name: "YouTube", handle: "@ceoaliee", href: "https://youtube.com" },
    { name: "GitHub", handle: "@ceoaliee", href: "https://github.com" },
    { name: "LinkedIn", handle: "Ali / creator", href: "https://linkedin.com" },
  ],
  contact: {
    kicker: "10 / 10 — Your move",
    title: ["Let's build", "something", "great."],
    copy: "Have an idea, project or collaboration? Tell me the useful version of it.",
  },
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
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

function mergePortfolioContent(saved: Partial<PortfolioContent>): PortfolioContent {
  const { updatedAt: _updatedAt, updatedBy: _updatedBy, ...savedContent } = saved as Partial<PortfolioContent> & {
    updatedAt?: unknown;
    updatedBy?: unknown;
  };
  const normalizePairs = (value: unknown, fallback: [string, string][]) => {
    if (!Array.isArray(value)) return fallback;
    return value.map((item) => {
      if (Array.isArray(item)) return [String(item[0] ?? ""), String(item[1] ?? "")] as [string, string];
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        return [String(record.name ?? ""), String(record.category ?? record.value ?? "")] as [string, string];
      }
      return ["", ""] as [string, string];
    });
  };
  return {
    ...defaultPortfolioContent,
    ...savedContent,
    site: { ...defaultPortfolioContent.site, ...(savedContent.site ?? {}) },
    hero: { ...defaultPortfolioContent.hero, ...(savedContent.hero ?? {}) },
    about: { ...defaultPortfolioContent.about, ...(savedContent.about ?? {}) },
    gaming: { ...defaultPortfolioContent.gaming, ...(savedContent.gaming ?? {}) },
    rig: { ...defaultPortfolioContent.rig, ...(savedContent.rig ?? {}) },
    contact: { ...defaultPortfolioContent.contact, ...(savedContent.contact ?? {}) },
    services: Array.isArray(savedContent.services) ? savedContent.services : defaultPortfolioContent.services,
    projects: Array.isArray(savedContent.projects) ? savedContent.projects : defaultPortfolioContent.projects,
    stack: normalizePairs(savedContent.stack, defaultPortfolioContent.stack),
    rigItems: normalizePairs(savedContent.rigItems, defaultPortfolioContent.rigItems),
    videos: Array.isArray(savedContent.videos) ? savedContent.videos : defaultPortfolioContent.videos,
    socials: Array.isArray(savedContent.socials) ? savedContent.socials : defaultPortfolioContent.socials,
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

export async function loadPortfolioContent(): Promise<PortfolioContent> {
  if (!CONTENT_REF) return defaultPortfolioContent;
  const snapshot = await getDoc(CONTENT_REF);
  if (!snapshot.exists()) return defaultPortfolioContent;
  return mergePortfolioContent(snapshot.data() as Partial<PortfolioContent>);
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
  const savedContent = mergePortfolioContent(savedSnapshot.data() as Partial<PortfolioContent>);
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
