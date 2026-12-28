import * as React from "react";
import { ArrowLeft, Check, Cookie, FileText, Mail, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { useCookieConsent } from "./ui/cookie-consent";
import { Footer } from "./Footer";
import { type ThemeMode } from "../utils/themeLogic";
import {
  COOKIE_POLICY_VERSION,
  RENGIV_COOKIE_CATEGORIES,
  getAcceptedCategoryIds,
} from "../utils/cookieConsentLogic";
import {
  CONTACT_PATH,
  COOKIE_POLICY_PATH,
  PRIVACY_PATH,
  PRIVACY_POLICY_VERSION,
  REGISTER_PATH,
  TERMS_PATH,
  TERMS_VERSION,
  validateContactForm,
} from "../utils/legalLogic";

interface LegalPageShellProps {
  title: string;
  eyebrow: string;
  summary: string;
  version?: string;
  icon: React.ReactNode;
  theme: ThemeMode;
  activePath: string;
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
  children: React.ReactNode;
}

function LegalPageShell({
  title,
  eyebrow,
  summary,
  version,
  icon,
  theme,
  activePath,
  onToggleTheme,
  onNavigate,
  children,
}: LegalPageShellProps) {
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [activePath]);

  const navLinks = [
    { label: "Privacy Policy", href: PRIVACY_PATH },
    { label: "Terms & Conditions", href: TERMS_PATH },
    { label: "Cookie Policy", href: COOKIE_POLICY_PATH },
    { label: "Contact Us", href: CONTACT_PATH },
    { label: "Create Account", href: REGISTER_PATH },
  ];

  return (
    <div
      data-theme={theme}
      className="flex min-h-screen flex-col bg-[#f6f4ef] text-[#141413] transition-colors duration-300 dark:bg-[#070709] dark:text-[#f3f0e8]"
    >
      <header className="sticky top-0 z-30 border-b border-[#141413]/10 bg-[#f6f4ef]/88 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#070709]/88">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/");
              }}
              className="text-[13px] font-bold uppercase tracking-[0.26em] text-[#141413] hover:opacity-80 dark:text-[#faf7f0]"
            >
              Rengiv
            </a>
            <span className="hidden text-[#141413]/20 sm:inline dark:text-white/20">/</span>
            <nav aria-label="Legal and support" className="hidden items-center gap-1 md:flex">
              {navLinks.slice(0, 4).map((item) => {
                const isActive = activePath === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.href);
                    }}
                    className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-[#141413]/8 text-[#141413] dark:bg-white/[0.1] dark:text-[#faf7f0]"
                        : "text-[#5e5950] hover:bg-[#141413]/[0.05] hover:text-[#141413] dark:text-[#a6a197] dark:hover:bg-white/[0.07] dark:hover:text-white"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="rg-liquid-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[#141413]/12 bg-white/60 px-3.5 text-[12.5px] font-medium text-[#141413] hover:bg-white/90 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.11] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Rengiv</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#1f5c45] dark:text-[#f2be72]">
            {icon}
            <span>{eyebrow}</span>
            {version && (
              <>
                <span aria-hidden="true">·</span>
                <span>v{version}</span>
              </>
            )}
          </div>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#141413] dark:text-[#faf7f0]">
            {title}
          </h1>
          <p className="mt-4 text-[15px] leading-[1.65] text-[#4b473f] dark:text-[#b2ada2]">
            {summary}
          </p>
        </div>

        <div className="mt-10 space-y-6">{children}</div>
      </main>

      <Footer theme={theme} onToggleTheme={onToggleTheme} onNavigate={onNavigate} />
    </div>
  );
}

function DraftNotice({ documentName, version }: { documentName: string; version: string }) {
  return (
    <div className="rounded-2xl border border-[#1f5c45]/20 bg-[#1f5c45]/[0.05] px-5 py-4 text-[13px] leading-[1.55] text-[#263831] dark:border-[#f2be72]/25 dark:bg-[#f2be72]/[0.06] dark:text-[#e6d5b8]">
      <strong className="font-semibold">Notice — Draft Framework (v{version}):</strong>{" "}
      This {documentName} page provides the structural template wired to Rengiv&apos;s consent and
      registration controls. It is not verified legal advice and does not claim regulatory
      certification. Replace bracketed sections with counsel-reviewed disclosures before production
      launch.
    </div>
  );
}

function PolicySectionCard({
  index,
  heading,
  body,
  bullets,
}: {
  index: string;
  heading: string;
  body: string;
  bullets?: readonly string[];
}) {
  return (
    <section className="rg-card-elevated rounded-2xl p-6 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6b665d] dark:text-[#868178]">
        Section {index}
      </p>
      <h2 className="mt-1.5 text-[1.2rem] font-semibold tracking-[-0.02em] text-[#141413] dark:text-[#faf7f0]">
        {heading}
      </h2>
      <p className="mt-2.5 text-[14px] leading-[1.65] text-[#4b473f] dark:text-[#b2ada2]">{body}</p>
      {bullets && bullets.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-[13.5px] leading-[1.55] text-[#4b473f] dark:text-[#b2ada2]">
          {bullets.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f5c45] dark:bg-[#f2be72]"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

interface SharedLegalPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
}

export function PrivacyPolicyPage({ theme, onToggleTheme, onNavigate }: SharedLegalPageProps) {
  const { openSettings } = useCookieConsent();

  return (
    <LegalPageShell
      title="Privacy Policy"
      eyebrow="Legal Documentation"
      version={PRIVACY_POLICY_VERSION}
      summary="How Rengiv intends to handle account information, marketplace activity, and cookie preferences. Final legal text must be reviewed and published by Rengiv prior to live operations."
      icon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
      theme={theme}
      activePath={PRIVACY_PATH}
      onToggleTheme={onToggleTheme}
      onNavigate={onNavigate}
    >
      <DraftNotice documentName="Privacy Policy" version={PRIVACY_POLICY_VERSION} />

      <PolicySectionCard
        index="01"
        heading="Information Collected"
        body="[Insert counsel-approved summary of personal data collected when visitors browse, register, rent, buy, sell, request transport, or inquire about properties on Rengiv.]"
      />
      <PolicySectionCard
        index="02"
        heading="How Information Is Used"
        body="[Insert lawful bases and specific purposes for operating the marketplace, preventing fraud, fulfilling requests, and communicating service updates.]"
      />
      <PolicySectionCard
        index="03"
        heading="Cookies & Consent Controls"
        body="Rengiv stores your cookie preferences under the key rengiv-cookie-consent with the active policy version and timestamp. Optional analytics and marketing scripts are blocked until explicitly enabled."
      />
      <PolicySectionCard
        index="04"
        heading="Your Rights & Withdrawal"
        body="[Insert applicable data access, correction, portability, deletion, and complaint procedures for your operating jurisdictions.] You may modify or withdraw optional cookie consent at any time using Cookie Settings."
      />

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={openSettings}
          className="rg-liquid-glass-solid inline-flex h-10 items-center gap-2 rounded-full bg-[#141413] px-5 text-[13px] font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0b0b0e] dark:hover:bg-white cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Open Cookie Settings</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(COOKIE_POLICY_PATH)}
          className="rg-liquid-glass inline-flex h-10 items-center gap-2 rounded-full border border-[#141413]/12 bg-white/60 px-5 text-[13px] font-medium text-[#141413] hover:bg-white/90 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.11] cursor-pointer"
        >
          <span>View Cookie Policy</span>
        </button>
      </div>
    </LegalPageShell>
  );
}

export function TermsPage({ theme, onToggleTheme, onNavigate }: SharedLegalPageProps) {
  return (
    <LegalPageShell
      title="Terms & Conditions"
      eyebrow="Legal Documentation"
      version={TERMS_VERSION}
      summary="Framework structure for Rengiv's marketplace terms governing rentals, purchases, listings, transport bookings, and property inquiries."
      icon={<FileText className="h-3.5 w-3.5" aria-hidden="true" />}
      theme={theme}
      activePath={TERMS_PATH}
      onToggleTheme={onToggleTheme}
      onNavigate={onNavigate}
    >
      <DraftNotice documentName="Terms & Conditions" version={TERMS_VERSION} />

      <PolicySectionCard
        index="01"
        heading="Marketplace Scope & Eligibility"
        body="[Insert operating legal entity name, governing jurisdiction, age eligibility requirements, and marketplace intermediary disclosures.]"
      />
      <PolicySectionCard
        index="02"
        heading="Listings, Rentals, Sales & Auctions"
        body="[Insert user obligations regarding item accuracy, pricing, deposits, handoffs, cancellations, returns, damage disputes, and auction settlement rules.]"
      />
      <PolicySectionCard
        index="03"
        heading="Transport & Property Listings"
        body="[Insert separate terms clarifying carrier responsibilities, insurance expectations, and property viewing/lease disclaimers.]"
      />
      <PolicySectionCard
        index="04"
        heading="Account Registration & Legal Acceptance"
        body="When registering an account, visitors must actively accept the active Terms & Conditions and Privacy Policy versions. Optional marketing communications remain strictly separate and unchecked by default."
      />

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate(REGISTER_PATH)}
          className="rg-liquid-glass-solid inline-flex h-10 items-center gap-2 rounded-full bg-[#141413] px-5 text-[13px] font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0b0b0e] dark:hover:bg-white cursor-pointer"
        >
          <span>Create Account Preview</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(PRIVACY_PATH)}
          className="rg-liquid-glass inline-flex h-10 items-center gap-2 rounded-full border border-[#141413]/12 bg-white/60 px-5 text-[13px] font-medium text-[#141413] hover:bg-white/90 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.11] cursor-pointer"
        >
          <span>View Privacy Policy</span>
        </button>
      </div>
    </LegalPageShell>
  );
}

export function CookiePolicyPage({ theme, onToggleTheme, onNavigate }: SharedLegalPageProps) {
  const { consent, openSettings, policyVersion, storageKey } = useCookieConsent();
  const accepted = getAcceptedCategoryIds(consent);

  return (
    <LegalPageShell
      title="Cookie Policy"
      eyebrow="Consent & Storage"
      version={COOKIE_POLICY_VERSION}
      summary="Overview of the cookie categories supported by Rengiv's consent system and your current saved preference state."
      icon={<Cookie className="h-3.5 w-3.5" aria-hidden="true" />}
      theme={theme}
      activePath={COOKIE_POLICY_PATH}
      onToggleTheme={onToggleTheme}
      onNavigate={onNavigate}
    >
      <DraftNotice documentName="Cookie Policy" version={COOKIE_POLICY_VERSION} />

      {/* Live Saved Preference Record */}
      <section
        data-testid="cookie-policy-status"
        className="rg-card-elevated rounded-2xl p-6 sm:p-7"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1f5c45] dark:text-[#f2be72]">
              Current Browser State
            </p>
            <h2 className="mt-1 text-[1.2rem] font-semibold text-[#141413] dark:text-[#faf7f0]">
              {consent ? "Consent preferences saved" : "No choice saved yet"}
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#4b473f] dark:text-[#b2ada2]">
              {consent
                ? `Active categories: ${accepted.join(", ")} · Policy v${policyVersion}`
                : "Only strictly necessary cookies and storage are allowed until you make a selection."}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#6b665d] dark:text-[#868178]">
              Storage key: {storageKey}
              {consent ? ` · Saved: ${new Date(consent.timestamp).toLocaleString()}` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={openSettings}
            data-testid="cookie-policy-open-settings"
            className="rg-liquid-glass-solid inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#141413] px-5 text-[13px] font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0b0b0e] dark:hover:bg-white cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Manage Cookie Settings</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {RENGIV_COOKIE_CATEGORIES.map((category, idx) => (
          <PolicySectionCard
            key={category.id}
            index={`0${idx + 1}`}
            heading={category.required ? `${category.label} (Always On)` : category.label}
            body={category.description}
            bullets={category.details}
          />
        ))}
      </div>
    </LegalPageShell>
  );
}

export function ContactPage({ theme, onToggleTheme, onNavigate }: SharedLegalPageProps) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [topic, setTopic] = React.useState("Privacy & Cookies");
  const [message, setMessage] = React.useState("");
  const [errors, setErrors] = React.useState<
    Partial<Record<"name" | "email" | "message", string>>
  >({});
  const [submittedAt, setSubmittedAt] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateContactForm({ name, email, message });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmittedAt(new Date().toISOString());
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <LegalPageShell
      title="Contact Us"
      eyebrow="Support & Privacy Requests"
      summary="Reach Rengiv regarding marketplace questions, privacy disclosures, or cookie preference inquiries. Verified legal contact details should be inserted before production release."
      icon={<Mail className="h-3.5 w-3.5" aria-hidden="true" />}
      theme={theme}
      activePath={CONTACT_PATH}
      onToggleTheme={onToggleTheme}
      onNavigate={onNavigate}
    >
      <section className="rg-card-elevated rounded-2xl p-6 sm:p-7">
        {submittedAt ? (
          <div
            role="status"
            data-testid="contact-confirmation"
            className="flex items-start gap-3 rounded-xl border border-[#1f5c45]/25 bg-[#1f5c45]/[0.06] p-4 dark:border-[#f2be72]/30 dark:bg-[#f2be72]/[0.08]"
          >
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1f5c45] dark:text-[#f2be72]" aria-hidden="true" />
            <div>
              <p className="text-[14px] font-semibold text-[#141413] dark:text-[#faf7f0]">
                Inquiry recorded locally
              </p>
              <p className="mt-1 text-[13px] text-[#4b473f] dark:text-[#b2ada2]">
                Topic: {topic}. No external email service is configured in this preview environment.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedAt(null)}
                className="mt-3 text-[12.5px] font-medium text-[#1f5c45] underline underline-offset-3 dark:text-[#f2be72] cursor-pointer"
              >
                Send another message
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[12.5px] font-medium text-[#141413] dark:text-[#f3f0e8]"
                >
                  Full name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-[14px]"
                  placeholder="Your name"
                />
                {errors.name && (
                  <p role="alert" className="mt-1 text-[12px] text-rose-600 dark:text-rose-400">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[12.5px] font-medium text-[#141413] dark:text-[#f3f0e8]"
                >
                  Email address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-[14px]"
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p role="alert" className="mt-1 text-[12px] text-rose-600 dark:text-rose-400">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-topic"
                className="block text-[12.5px] font-medium text-[#141413] dark:text-[#f3f0e8]"
              >
                Topic
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-[14px]"
              >
                <option value="Privacy & Cookies">Privacy &amp; Cookies</option>
                <option value="Terms & Legal">Terms &amp; Legal</option>
                <option value="Marketplace Support">Marketplace Support</option>
                <option value="Transport & Properties">Transport &amp; Properties</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[12.5px] font-medium text-[#141413] dark:text-[#f3f0e8]"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="rg-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-[14px]"
                placeholder="How can we help?"
              />
              {errors.message && (
                <p role="alert" className="mt-1 text-[12px] text-rose-600 dark:text-rose-400">
                  {errors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              data-testid="contact-submit"
              className="rg-liquid-glass-solid inline-flex h-10.5 items-center justify-center rounded-full bg-[#141413] px-6 text-[13px] font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0b0b0e] dark:hover:bg-white cursor-pointer"
            >
              Send Message
            </button>
          </form>
        )}
      </section>
    </LegalPageShell>
  );
}
