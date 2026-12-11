import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import type { User } from "firebase/auth";
import {
  ADMIN_EMAIL,
  changeAdminPassword,
  defaultPortfolioContent,
  explainFirebaseError,
  firebaseAuth,
  firebaseConfigured,
  firebaseReady,
  loadPortfolioContent,
  savePortfolioContent,
  signInAdmin,
  signOutAdmin,
  uploadPortfolioImage,
  type PortfolioContent,
  type Project,
  type Service,
  type Social,
  type Video,
} from "@/lib/portfolio-content";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  FileUp,
  ImagePlus,
  KeyRound,
  LockKeyhole,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
};

function TextField({ label, value, onChange, multiline = false, placeholder }: TextFieldProps) {
  return <label className="admin-field"><span>{label}</span>{multiline ? <textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} rows={4} /> : <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />}</label>;
}

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <TextField label={label} value={value} onChange={onChange} />;
}

function TagList({ label, items, onChange, addLabel = "Add item" }: { label: string; items: string[]; onChange: (items: string[]) => void; addLabel?: string }) {
  return <div className="admin-tag-list"><div className="admin-field-label">{label}</div>{items.map((item, index) => <div className="admin-inline-row" key={`${label}-${index}`}><input value={item} onChange={(event) => onChange(items.map((current, itemIndex) => itemIndex === index ? event.target.value : current))} /><button type="button" className="admin-icon-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${label} item`}><Trash2 size={14} /></button></div>)}<button type="button" className="admin-add-link" onClick={() => onChange([...items, ""])}><Plus size={14} /> {addLabel}</button></div>;
}

function RepeaterActions({ index, count, onMove, onRemove }: { index: number; count: number; onMove: (direction: -1 | 1) => void; onRemove: () => void }) {
  return <div className="admin-repeater-actions"><button type="button" className="admin-icon-button" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move item up"><ArrowUp size={14} /></button><button type="button" className="admin-icon-button" disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move item down"><ArrowDown size={14} /></button><button type="button" className="admin-icon-button is-danger" onClick={onRemove} aria-label="Remove item"><Trash2 size={14} /></button></div>;
}

function SectionCard({ eyebrow, title, children, open = false }: { eyebrow: string; title: string; children: ReactNode; open?: boolean }) {
  return <details className="admin-form-section admin-card" open={open}><summary><div><span className="admin-kicker">{eyebrow}</span><h2>{title}</h2></div><span className="admin-section-toggle">Edit</span></summary><div className="admin-section-body">{children}</div></details>;
}

function AssetField({ label, value, onChange, onUpload, status }: { label: string; value: string; onChange: (value: string) => void; onUpload: (event: ChangeEvent<HTMLInputElement>) => void; status: string }) {
  return <div className="admin-asset-field"><TextField label={label} value={value} onChange={onChange} placeholder="https://…" /><label className="admin-upload admin-upload-small"><ImagePlus size={14} /> Upload image<input type="file" accept="image/*" onChange={onUpload} /></label>{status && <span className="admin-field-help">{status}</span>}</div>;
}

function validateContent(content: PortfolioContent) {
  if (!content.site.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.site.email.trim())) return "Add a valid contact email in Site settings.";
  if (!content.site.handle.trim() || !content.site.location.trim()) return "Site handle and location cannot be empty.";
  if (!content.hero.name.trim() || !content.hero.portrait.trim()) return "Hero name and portrait image are required.";
  if (content.hero.sideNote.some((item) => !item.trim()) || content.hero.focus.some((item) => !item.trim()) || content.hero.stack.some((item) => !item.trim()) || content.hero.contact.some((item) => !item.trim())) return "Remove empty items from the hero lists or fill them in.";
  if (content.services.some((service) => !service.title.trim() || !service.copy.trim())) return "Every service needs a title and description.";
  if (content.projects.some((project) => !project.title.trim() || !project.image.trim() || project.tags.some((tag) => !tag.trim()))) return "Every project needs a title, image, and non-empty tags.";
  if (content.videos.some((video) => !video.title.trim() || !video.image.trim())) return "Every video needs a title and thumbnail image.";
  if (content.socials.some((social) => !social.name.trim() || !social.handle.trim() || !/^https?:\/\/\S+/i.test(social.href.trim()))) return "Every social link needs a name, handle, and valid http(s) URL.";
  if (content.contact.title.length === 0 || content.contact.title.some((line) => !line.trim())) return "Contact headline lines cannot be empty.";
  return "";
}

export default function AdminApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigured);
  const [content, setContent] = useState<PortfolioContent>(defaultPortfolioContent);
  const [contentLoading, setContentLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [passwordForm, setPasswordForm] = useState({ next: "", confirm: "" });
  const [loginForm, setLoginForm] = useState({ email: ADMIN_EMAIL, password: "" });

  useEffect(() => {
    if (!firebaseAuth) {
      setAuthReady(true);
      return;
    }
    return firebaseAuth.onAuthStateChanged((nextUser) => {
      setUser(nextUser?.email?.toLowerCase() === ADMIN_EMAIL ? nextUser : null);
      setAuthReady(true);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    setContentLoading(true);
    loadPortfolioContent()
      .then((nextContent) => setContent(nextContent))
      .catch((reason: Error) => {
        setError(explainFirebaseError(reason, "load portfolio content"));
        setStatus("");
      })
      .finally(() => setContentLoading(false));
  }, [user]);

  const updateSite = (key: keyof PortfolioContent["site"], value: string) => setContent((current) => ({ ...current, site: { ...current.site, [key]: value } }));
  const updateHero = (key: keyof PortfolioContent["hero"], value: string | string[]) => setContent((current) => ({ ...current, hero: { ...current.hero, [key]: value } }));
  const updateAbout = (key: keyof PortfolioContent["about"], value: string | string[]) => setContent((current) => ({ ...current, about: { ...current.about, [key]: value } }));
  const updateGaming = (key: keyof PortfolioContent["gaming"], value: string | string[]) => setContent((current) => ({ ...current, gaming: { ...current.gaming, [key]: value } }));
  const updateRig = (key: keyof PortfolioContent["rig"], value: string | string[]) => setContent((current) => ({ ...current, rig: { ...current.rig, [key]: value } }));
  const updateContact = (key: keyof PortfolioContent["contact"], value: string | string[]) => setContent((current) => ({ ...current, contact: { ...current.contact, [key]: value } }));

  const updateService = (index: number, patch: Partial<Service>) => setContent((current) => ({ ...current, services: current.services.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  const updateProject = (index: number, patch: Partial<Project>) => setContent((current) => ({ ...current, projects: current.projects.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  const updateVideo = (index: number, patch: Partial<Video>) => setContent((current) => ({ ...current, videos: current.videos.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  const updateSocial = (index: number, patch: Partial<Social>) => setContent((current) => ({ ...current, socials: current.socials.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));

  const moveItem = (key: "services" | "projects" | "videos" | "socials", index: number, direction: -1 | 1) => setContent((current) => {
    const items = [...current[key]];
    const target = index + direction;
    if (target < 0 || target >= items.length) return current;
    [items[index], items[target]] = [items[target], items[index]];
    return { ...current, [key]: items };
  });

  const movePair = (key: "stack" | "rigItems", index: number, direction: -1 | 1) => setContent((current) => {
    const items = current[key].map((item) => [...item] as [string, string]);
    const target = index + direction;
    if (target < 0 || target >= items.length) return current;
    [items[index], items[target]] = [items[target], items[index]];
    return { ...current, [key]: items };
  });

  const updatePair = (key: "stack" | "rigItems", index: number, side: 0 | 1, value: string) => setContent((current) => {
    const items = current[key].map((item) => [...item] as [string, string]);
    items[index][side] = value;
    return { ...current, [key]: items };
  });

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setStatus("");
    if (loginForm.email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError("Use the authorized admin email.");
      return;
    }
    if (loginForm.password.length < 6) {
      setError("Enter the Firebase password for the authorized account.");
      return;
    }
    try {
      await signInAdmin(loginForm.password);
      setStatus("Unlocked.");
    } catch (reason) {
      const code = reason instanceof Error && "code" in reason ? String(reason.code) : "";
      if (code.includes("auth/invalid-credential") || code.includes("auth/user-not-found") || code.includes("auth/wrong-password")) {
        setError("Invalid password or the authorized Firebase user does not exist. Add mirzaali5152@gmail.com in Firebase Authentication → Users, then use that account password here.");
      } else if (code.includes("auth/operation-not-allowed")) {
        setError("Enable Email/Password under Firebase Authentication → Sign-in method.");
      } else if (code.includes("auth/too-many-requests")) {
        setError("Firebase temporarily blocked login attempts. Wait a few minutes, then try again.");
      } else {
        setError(reason instanceof Error ? reason.message.replace("Firebase: ", "") : "Unable to unlock admin.");
      }
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    const validationError = validateContent(content);
    if (validationError) {
      setError(validationError);
      setStatus("");
      return;
    }
    setSaving(true);
    setError("");
    setStatus("");
    try {
      await savePortfolioContent(content);
      setStatus("All changes saved to Firebase.");
    } catch (reason) {
      setError(explainFirebaseError(reason, "save portfolio content"));
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>, onUrl: (url: string) => void) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    setUploading(file.name);
    setError("");
    setStatus("Uploading image to Firebase Storage…");
    try {
      const url = await uploadPortfolioImage(file);
      onUrl(url);
      setStatus("Image uploaded. Save changes to publish it.");
    } catch (reason) {
      setError(explainFirebaseError(reason, "upload this image"));
    } finally {
      setUploading("");
      event.target.value = "";
    }
  };

  const handlePasswordChange = async () => {
    if (!user) return;
    if (passwordForm.next.length < 6 || passwordForm.next !== passwordForm.confirm) {
      setError("Passwords must match and contain at least 6 characters.");
      return;
    }
    try {
      await changeAdminPassword(user, passwordForm.next);
      await signOutAdmin();
      setPasswordForm({ next: "", confirm: "" });
      setStatus("Password changed. Sign in again with your new password.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message.replace("Firebase: ", "") : "Unable to change password.");
    }
  };

  if (!authReady) return <AdminLoading />;
  if (!firebaseConfigured || !firebaseReady) return <AdminShell><AdminNotice title="Firebase setup required" copy="The Firebase Web App configuration is present but the client SDK could not validate it. Check the API key, project ID, and enabled Authentication provider in Firebase Console." /></AdminShell>;
  if (!user) return <AdminShell><LoginCard form={loginForm} setForm={setLoginForm} onSubmit={handleLogin} error={error} status={status} /></AdminShell>;
  if (contentLoading) return <AdminShell><AdminLoading /></AdminShell>;

  return <AdminShell>
    <div className="admin-topbar">
      <div><span className="admin-kicker">ALI / CONTENT STUDIO</span><h1>Admin panel<span>.</span></h1><p className="admin-subtitle">Update your portfolio with fields — no code required.</p></div>
      <div className="admin-top-actions"><a href={import.meta.env.BASE_URL} className="admin-link"><ArrowLeft size={15} /> View site</a><button onClick={() => void signOutAdmin()} className="admin-link"><LogOut size={15} /> Lock</button></div>
    </div>
    <form className="admin-form-layout" onSubmit={handleSave}>
      <div className="admin-form-main">
        <SectionCard eyebrow="01 / Identity" title="Site settings" open>
          <div className="admin-field-grid"><TextField label="Contact email" value={content.site.email} onChange={(value) => updateSite("email", value)} /><TextField label="Public handle" value={content.site.handle} onChange={(value) => updateSite("handle", value)} /><TextField label="Location" value={content.site.location} onChange={(value) => updateSite("location", value)} /><TextField label="Year" value={content.site.year} onChange={(value) => updateSite("year", value)} /><TextField label="Availability label" value={content.site.available} onChange={(value) => updateSite("available", value)} /></div>
        </SectionCard>

        <SectionCard eyebrow="02 / Opening poster" title="Hero content" open>
          <div className="admin-field-grid"><TextField label="Top line" value={content.hero.topLine} onChange={(value) => updateHero("topLine", value)} /><TextField label="Location line" value={content.hero.locationLine} onChange={(value) => updateHero("locationLine", value)} /><TextField label="Large poster word" value={content.hero.word} onChange={(value) => updateHero("word", value)} /><TextField label="Year marker" value={content.hero.yearMark} onChange={(value) => updateHero("yearMark", value)} /><TextField label="Name" value={content.hero.name} onChange={(value) => updateHero("name", value)} /><TextField label="Handle mark" value={content.hero.handle} onChange={(value) => updateHero("handle", value)} /><TextField label="Greeting" value={content.hero.bioTitle} onChange={(value) => updateHero("bioTitle", value)} /><TextField label="Hero introduction" value={content.hero.bio} onChange={(value) => updateHero("bio", value)} multiline /><AssetField label="Portrait image URL" value={content.hero.portrait} onChange={(value) => updateHero("portrait", value)} onUpload={(event) => void handleUpload(event, (url) => updateHero("portrait", url))} status={uploading || ""} /></div>
          <div className="admin-three-col"><TagList label="Side note lines" items={content.hero.sideNote} onChange={(items) => updateHero("sideNote", items)} /><TagList label="Focus lines" items={content.hero.focus} onChange={(items) => updateHero("focus", items)} /><TagList label="Stack lines" items={content.hero.stack} onChange={(items) => updateHero("stack", items)} /><TagList label="Contact lines" items={content.hero.contact} onChange={(items) => updateHero("contact", items)} /></div>
        </SectionCard>

        <SectionCard eyebrow="03 / Story" title="About section">
          <div className="admin-field-grid"><TextField label="Section intro" value={content.about.intro} onChange={(value) => updateAbout("intro", value)} multiline /><TextField label="Short version label" value={content.about.shortLabel} onChange={(value) => updateAbout("shortLabel", value)} /><TextField label="Statement" value={content.about.statement} onChange={(value) => updateAbout("statement", value)} /><TextField label="Highlighted word" value={content.about.highlight} onChange={(value) => updateAbout("highlight", value)} /><TextField label="Body copy" value={content.about.body} onChange={(value) => updateAbout("body", value)} multiline /><TextField label="Profile label" value={content.about.profileLabel} onChange={(value) => updateAbout("profileLabel", value)} /><TextField label="Outside label" value={content.about.outsideLabel} onChange={(value) => updateAbout("outsideLabel", value)} /><TextField label="Outside copy" value={content.about.outsideCopy} onChange={(value) => updateAbout("outsideCopy", value)} multiline /><TextField label="Always curious label" value={content.about.gameLabel} onChange={(value) => updateAbout("gameLabel", value)} /><TextField label="Gaming card copy" value={content.about.gameCopy} onChange={(value) => updateAbout("gameCopy", value)} multiline /></div>
          <div className="admin-three-col"><TagList label="Currently lines" items={content.about.currently} onChange={(items) => updateAbout("currently", items)} /><TagList label="Outside title lines" items={content.about.outsideTitle} onChange={(items) => updateAbout("outsideTitle", items)} /><TagList label="Tech/play title lines" items={content.about.gameTitle} onChange={(items) => updateAbout("gameTitle", items)} /></div>
        </SectionCard>

        <SectionCard eyebrow="04 / Offer" title="Services">
          <TextField label="Services section intro" value={content.servicesIntro} onChange={(value) => setContent((current) => ({ ...current, servicesIntro: value }))} multiline />
          <div className="admin-repeaters">{content.services.map((service, index) => <article className="admin-repeater-card" key={`${service.number}-${index}`}><div className="admin-repeater-heading"><span className="admin-repeater-index">{service.number || String(index + 1).padStart(2, "0")}</span><h3>Service {index + 1}</h3><RepeaterActions index={index} count={content.services.length} onMove={(direction) => moveItem("services", index, direction)} onRemove={() => setContent((current) => ({ ...current, services: current.services.filter((_, itemIndex) => itemIndex !== index) }))} /></div><div className="admin-field-grid"><NumberField label="Number" value={service.number} onChange={(value) => updateService(index, { number: value })} /><TextField label="Title" value={service.title} onChange={(value) => updateService(index, { title: value })} /><TextField label="Description" value={service.copy} onChange={(value) => updateService(index, { copy: value })} multiline /></div></article>)}</div>
          <button type="button" className="admin-add-button" onClick={() => setContent((current) => ({ ...current, services: [...current.services, { number: String(current.services.length + 1).padStart(2, "0"), title: "New service", copy: "Describe this service." }] }))}><Plus size={16} /> Add service</button>
        </SectionCard>

        <SectionCard eyebrow="05 / Selected work" title="Projects" open>
          <TextField label="Work section intro" value={content.workIntro} onChange={(value) => setContent((current) => ({ ...current, workIntro: value }))} multiline />
          <div className="admin-repeaters">{content.projects.map((project, index) => <article className="admin-repeater-card" key={`${project.number}-${index}`}><div className="admin-repeater-heading"><span className="admin-repeater-index">{project.number || String(index + 1).padStart(2, "0")}</span><h3>{project.title || `Project ${index + 1}`}</h3><RepeaterActions index={index} count={content.projects.length} onMove={(direction) => moveItem("projects", index, direction)} onRemove={() => setContent((current) => ({ ...current, projects: current.projects.filter((_, itemIndex) => itemIndex !== index) }))} /></div><div className="admin-field-grid"><NumberField label="Number" value={project.number} onChange={(value) => updateProject(index, { number: value })} /><TextField label="Project title" value={project.title} onChange={(value) => updateProject(index, { title: value })} /><TextField label="Category" value={project.category} onChange={(value) => updateProject(index, { category: value })} /><TextField label="Description" value={project.description} onChange={(value) => updateProject(index, { description: value })} multiline /><AssetField label="Project image URL" value={project.image} onChange={(value) => updateProject(index, { image: value })} onUpload={(event) => void handleUpload(event, (url) => updateProject(index, { image: url }))} status={uploading || ""} /><TagList label="Project tags" items={project.tags} onChange={(tags) => updateProject(index, { tags })} /></div></article>)}</div>
          <button type="button" className="admin-add-button" onClick={() => setContent((current) => ({ ...current, projects: [...current.projects, { number: String(current.projects.length + 1).padStart(2, "0"), title: "New project", category: "Project category", description: "Describe the project.", image: current.hero.portrait, tags: [] }] }))}><Plus size={16} /> Add project</button>
        </SectionCard>

        <SectionCard eyebrow="06 / Toolkit" title="Stack and rig">
          <div className="admin-subsection"><div className="admin-subsection-heading"><h3>Technology stack</h3><button type="button" className="admin-add-link" onClick={() => setContent((current) => ({ ...current, stack: [...current.stack, ["New tool", "CATEGORY"]] }))}><Plus size={14} /> Add technology</button></div>{content.stack.map(([name, category], index) => <div className="admin-pair-row" key={`${name}-${index}`}><input value={name} onChange={(event) => updatePair("stack", index, 0, event.target.value)} placeholder="Tool name" /><input value={category} onChange={(event) => updatePair("stack", index, 1, event.target.value)} placeholder="Category" /><RepeaterActions index={index} count={content.stack.length} onMove={(direction) => movePair("stack", index, direction)} onRemove={() => setContent((current) => ({ ...current, stack: current.stack.filter((_, itemIndex) => itemIndex !== index) }))} /></div>)}</div>
          <div className="admin-subsection"><div className="admin-subsection-heading"><h3>Rig intro</h3></div><div className="admin-field-grid"><TextField label="Section intro" value={content.rig.intro} onChange={(value) => updateRig("intro", value)} multiline /><TextField label="Machine copy" value={content.rig.copy} onChange={(value) => updateRig("copy", value)} multiline /></div><TagList label="Rig title lines" items={content.rig.title} onChange={(items) => updateRig("title", items)} /><div className="admin-subsection-heading"><h3>Rig items</h3><button type="button" className="admin-add-link" onClick={() => setContent((current) => ({ ...current, rigItems: [...current.rigItems, ["NEW", "Value"]] }))}><Plus size={14} /> Add rig item</button></div>{content.rigItems.map(([name, value], index) => <div className="admin-pair-row" key={`${name}-${index}`}><input value={name} onChange={(event) => updatePair("rigItems", index, 0, event.target.value)} placeholder="Label" /><input value={value} onChange={(event) => updatePair("rigItems", index, 1, event.target.value)} placeholder="Value" /><RepeaterActions index={index} count={content.rigItems.length} onMove={(direction) => movePair("rigItems", index, direction)} onRemove={() => setContent((current) => ({ ...current, rigItems: current.rigItems.filter((_, itemIndex) => itemIndex !== index) }))} /></div>)}</div>
        </SectionCard>

        <SectionCard eyebrow="07 / After hours" title="Gaming">
          <div className="admin-field-grid"><TextField label="Section intro" value={content.gaming.intro} onChange={(value) => updateGaming("intro", value)} multiline /><TextField label="Main card label" value={content.gaming.label} onChange={(value) => updateGaming("label", value)} /><TextField label="Current rotation label" value={content.gaming.currentLabel} onChange={(value) => updateGaming("currentLabel", value)} /><TextField label="Main card copy" value={content.gaming.copy} onChange={(value) => updateGaming("copy", value)} multiline /><TextField label="Favourite game" value={content.gaming.favourite} onChange={(value) => updateGaming("favourite", value)} /><TextField label="Ritual" value={content.gaming.ritual} onChange={(value) => updateGaming("ritual", value)} /></div><div className="admin-three-col"><TagList label="Gaming title lines" items={content.gaming.title} onChange={(items) => updateGaming("title", items)} /></div>
        </SectionCard>

        <SectionCard eyebrow="08 / Channel" title="Videos">
          <TextField label="Videos section intro" value={content.videosIntro} onChange={(value) => setContent((current) => ({ ...current, videosIntro: value }))} multiline />
          <div className="admin-repeaters">{content.videos.map((video, index) => <article className="admin-repeater-card" key={`${video.title}-${index}`}><div className="admin-repeater-heading"><span className="admin-repeater-index">0{index + 1}</span><h3>{video.title || `Video ${index + 1}`}</h3><RepeaterActions index={index} count={content.videos.length} onMove={(direction) => moveItem("videos", index, direction)} onRemove={() => setContent((current) => ({ ...current, videos: current.videos.filter((_, itemIndex) => itemIndex !== index) }))} /></div><div className="admin-field-grid"><TextField label="Title" value={video.title} onChange={(value) => updateVideo(index, { title: value })} /><TextField label="Type" value={video.type} onChange={(value) => updateVideo(index, { type: value })} /><TextField label="Date label" value={video.date} onChange={(value) => updateVideo(index, { date: value })} /><AssetField label="Video thumbnail URL" value={video.image} onChange={(value) => updateVideo(index, { image: value })} onUpload={(event) => void handleUpload(event, (url) => updateVideo(index, { image: url }))} status={uploading || ""} /></div></article>)}</div>
          <button type="button" className="admin-add-button" onClick={() => setContent((current) => ({ ...current, videos: [...current.videos, { title: "New video", type: "Video", date: "DD.MM.YY", image: current.hero.portrait }] }))}><Plus size={16} /> Add video</button>
        </SectionCard>

        <SectionCard eyebrow="09 / Network" title="Social links">
          <TextField label="Social section intro" value={content.socialsIntro} onChange={(value) => setContent((current) => ({ ...current, socialsIntro: value }))} multiline />
          <div className="admin-repeaters">{content.socials.map((social, index) => <article className="admin-repeater-card" key={`${social.name}-${index}`}><div className="admin-repeater-heading"><span className="admin-repeater-index">0{index + 1}</span><h3>{social.name || `Social ${index + 1}`}</h3><RepeaterActions index={index} count={content.socials.length} onMove={(direction) => moveItem("socials", index, direction)} onRemove={() => setContent((current) => ({ ...current, socials: current.socials.filter((_, itemIndex) => itemIndex !== index) }))} /></div><div className="admin-field-grid"><TextField label="Platform name" value={social.name} onChange={(value) => updateSocial(index, { name: value })} /><TextField label="Handle" value={social.handle} onChange={(value) => updateSocial(index, { handle: value })} /><TextField label="Profile URL" value={social.href} onChange={(value) => updateSocial(index, { href: value })} /></div></article>)}</div>
          <button type="button" className="admin-add-button" onClick={() => setContent((current) => ({ ...current, socials: [...current.socials, { name: "New platform", handle: "@handle", href: "https://" }] }))}><Plus size={16} /> Add social link</button>
        </SectionCard>

        <SectionCard eyebrow="10 / Contact" title="Contact section">
          <div className="admin-field-grid"><TextField label="Kicker" value={content.contact.kicker} onChange={(value) => updateContact("kicker", value)} /><TextField label="Copy" value={content.contact.copy} onChange={(value) => updateContact("copy", value)} multiline /></div><TagList label="Contact headline lines" items={content.contact.title} onChange={(items) => updateContact("title", items)} />
        </SectionCard>
      </div>
      <aside className="admin-form-side">
        <div className="admin-save-card"><div className="admin-save-icon"><Save size={18} /></div><span className="admin-kicker">FIREBASE / DRAFT</span><h2>Ready to publish?</h2><p>Make your changes in the fields, then save once. Your public portfolio will load the new content after refresh.</p><button type="submit" className="admin-primary admin-save-button" disabled={saving}><Save size={15} /> {saving ? "Saving…" : "Save all changes"}</button></div>
        <section className="admin-card"><div className="admin-card-heading"><div><span className="admin-kicker">FIREBASE STORAGE</span><h2>Asset uploads</h2></div><FileUp size={20} /></div><p className="admin-muted">Images uploaded in project, video, or hero fields are stored in Firebase Storage. You can also paste any public image URL directly into a field.</p><div className="admin-asset-preview"><img src={content.hero.portrait} alt="Current hero portrait" /><span>{uploading ? `Uploading ${uploading}` : "Current hero portrait"}</span></div></section>
        <section className="admin-card"><div className="admin-card-heading"><div><span className="admin-kicker">SECURITY</span><h2>Change password</h2></div><KeyRound size={20} /></div><p className="admin-muted">The password is managed securely by Firebase Authentication and is never stored in portfolio content.</p><div className="admin-pin-form"><input type="password" minLength={6} placeholder="NEW PASSWORD" value={passwordForm.next} onChange={(event) => setPasswordForm({ ...passwordForm, next: event.target.value })} autoComplete="new-password" /><input type="password" minLength={6} placeholder="CONFIRM PASSWORD" value={passwordForm.confirm} onChange={(event) => setPasswordForm({ ...passwordForm, confirm: event.target.value })} autoComplete="new-password" /><button type="button" className="admin-secondary" onClick={() => void handlePasswordChange()}><KeyRound size={14} /> Change password</button></div></section>
      </aside>
    </form>
    {(error || status) && <div className={`admin-toast ${error ? "is-error" : ""}`} role={error ? "alert" : "status"}>{error ? <LockKeyhole size={15} /> : <Sparkles size={15} />}{error || status}</div>}
  </AdminShell>;
}

function AdminShell({ children }: { children: ReactNode }) {
  return <main className="admin-shell"><div className="admin-background-mark" aria-hidden="true">EDIT</div>{children}<footer className="admin-footer"><span>Private workspace / Firebase secured</span><span>© 2026 Ali Creative Portfolio</span></footer></main>;
}

function AdminLoading() {
  return <AdminShell><div className="admin-loading">Loading secure workspace…</div></AdminShell>;
}

function AdminNotice({ title, copy }: { title: string; copy: string }) {
  return <div className="admin-auth-card"><ShieldCheck size={28} /><span className="admin-kicker">ADMIN SETUP</span><h1>{title}</h1><p>{copy}</p></div>;
}

function LoginCard({ form, setForm, onSubmit, error, status }: { form: { email: string; password: string }; setForm: (value: { email: string; password: string }) => void; onSubmit: (event: FormEvent) => void; error: string; status: string }) {
  return <div className="admin-auth-card"><div className="admin-auth-mark">ALI<span>.</span></div><span className="admin-kicker">PRIVATE CONTENT STUDIO</span><h1>Unlock<br /><em>admin.</em></h1><p>Sign in with the authorized Firebase email and password to edit the portfolio.</p><form onSubmit={onSubmit} className="admin-login-form"><label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" required /></label><label>Password<input type="password" minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} autoComplete="current-password" placeholder="Firebase account password" required /></label><button className="admin-primary">Unlock panel <ExternalLink size={15} /></button></form>{error && <div className="admin-form-error" role="alert">{error}</div>}{status && <div className="admin-form-status" role="status">{status}</div>}<div className="admin-auth-note">Create this authorized user once in Firebase Authentication → Users.</div></div>;
}