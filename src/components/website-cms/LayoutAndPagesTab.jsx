import React from 'react';
import {
  Palette,
  LayoutTemplate,
  FileText,
  Sparkles,
  Plus,
  Trash2,
  Upload,
  Shield,
  Phone,
  Share2,
  Image as ImageIcon,
} from 'lucide-react';
import { generateStandardPrivacyPolicy } from '../../utils/legalTemplates';
import {
  generateContactDefaults,
  generateHeaderFooterDefaults,
  generateHeroDefaults,
  generateHomeSectionsDefaults,
  generateIdentityDefaults,
  generateImpactStatsDefaults,
  generateInnerPagesDefaults,
} from '../../utils/websiteTemplates';

function Field({ label, value, onChange, placeholder = '', multiline = false, rows = 2, mono = false }) {
  const baseCls = `w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none ${
    mono ? 'font-mono' : ''
  }`;
  return (
    <div>
      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={baseCls}
        />
      ) : (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={baseCls}
        />
      )}
    </div>
  );
}

export default function LayoutAndPagesTab({
  section,
  client,
  webConfig,
  setWebConfig,
  brandingForm,
  setBrandingForm,
  uploadingAsset,
  onUploadAsset,
  resolveAssetUrl,
}) {
  const buildTemplateCtx = () => ({
    name: client?.name,
    slug: client?.slug,
    mobileNumber: client?.mobileNumber,
    email: client?.email,
    portalName: identity.portalName || brandingForm.platformName || client?.name,
    portalEnglishName: identity.portalEnglishName || client?.name,
    leaderName: identity.leaderName || brandingForm.leaderName || client?.name,
    designation: identity.designation,
    party: identity.party,
    constituency: identity.constituency,
    phone: contact.phone || client?.mobileNumber,
    officeAddress: contact.officeAddress,
  });
  const updateSection = (group, key, value) => {
    setWebConfig((prev) => ({
      ...prev,
      [group]: {
        ...(prev[group] || {}),
        [key]: value,
      },
    }));
  };

  const identity = webConfig.identity || {};
  const layout = webConfig.layout || {};
  const navLabels = layout.navLabels || {};
  const home = webConfig.home || {};
  const contact = webConfig.contact || {};
  const socialLinks = webConfig.socialLinks || {};

  if (section === 'home') {
    const stats = Array.isArray(home.impactStats) ? home.impactStats : [];

    return (
      <div className="space-y-5">
        {/* Identity & Brand Colors */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-blue-600" /> Identity &amp; 2-Color Website Theme
            </h4>
            <button
              type="button"
              onClick={() => {
                const d = generateIdentityDefaults(buildTemplateCtx());
                setWebConfig((prev) => ({
                  ...prev,
                  identity: { ...(prev.identity || {}), ...d },
                }));
                setBrandingForm((b) => ({
                  ...b,
                  platformName: d.portalName,
                  title: d.portalName,
                  leaderName: d.leaderName,
                  tagline: d.tagline,
                  footerText: d.footerText,
                }));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Identity
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field
              label="Portal Title (Hindi / Primary)"
              value={identity.portalName}
              onChange={(v) => {
                updateSection('identity', 'portalName', v);
                setBrandingForm((b) => ({ ...b, platformName: v, title: v }));
              }}
              placeholder="e.g. जनसंकल्प"
            />
            <Field
              label="Portal English Badge"
              value={identity.portalEnglishName}
              onChange={(v) => updateSection('identity', 'portalEnglishName', v)}
              placeholder="e.g. JanSankalp"
            />
            <Field
              label="Leader / Candidate Name"
              value={identity.leaderName}
              onChange={(v) => {
                updateSection('identity', 'leaderName', v);
                setBrandingForm((b) => ({ ...b, leaderName: v }));
              }}
            />
            <Field
              label="Designation"
              value={identity.designation}
              onChange={(v) => updateSection('identity', 'designation', v)}
              placeholder="e.g. जनप्रतिनिधि / विधायक"
            />
            <Field
              label="Party / Mission Name"
              value={identity.party}
              onChange={(v) => updateSection('identity', 'party', v)}
            />
            <Field
              label="Constituency / Area"
              value={identity.constituency}
              onChange={(v) => updateSection('identity', 'constituency', v)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="Subtitle Line (Header & Card)"
              value={identity.subtitle}
              onChange={(v) => updateSection('identity', 'subtitle', v)}
            />
            <Field
              label="Tagline"
              value={identity.tagline}
              onChange={(v) => {
                updateSection('identity', 'tagline', v);
                setBrandingForm((b) => ({ ...b, tagline: v }));
              }}
            />
          </div>

          {/* Colors & Logos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-gray-200">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                Primary Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brandingForm.primaryColor || '#1E3A8A'}
                  onChange={(e) => setBrandingForm((b) => ({ ...b, primaryColor: e.target.value }))}
                  className="h-9 w-11 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={brandingForm.primaryColor || '#1E3A8A'}
                  onChange={(e) => setBrandingForm((b) => ({ ...b, primaryColor: e.target.value }))}
                  className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-mono bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                Accent / Secondary Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brandingForm.secondaryColor || '#EA580C'}
                  onChange={(e) =>
                    setBrandingForm((b) => ({
                      ...b,
                      secondaryColor: e.target.value,
                      accentColor: e.target.value,
                    }))
                  }
                  className="h-9 w-11 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={brandingForm.secondaryColor || '#EA580C'}
                  onChange={(e) =>
                    setBrandingForm((b) => ({
                      ...b,
                      secondaryColor: e.target.value,
                      accentColor: e.target.value,
                    }))
                  }
                  className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-mono bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                Website Footer Copyright
              </label>
              <input
                type="text"
                value={identity.footerText || ''}
                onChange={(e) => {
                  updateSection('identity', 'footerText', e.target.value);
                  setBrandingForm((b) => ({ ...b, footerText: e.target.value }));
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-gray-200">
            {[
              { field: 'logoUrl', label: 'Portal Logo' },
              { field: 'leaderPhotoUrl', label: 'Leader Photo' },
              { field: 'faviconUrl', label: 'Browser Favicon' },
            ].map(({ field, label }) => (
              <div key={field} className="p-3 rounded-lg bg-white border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-700 uppercase">{label}</span>
                  {brandingForm[field] && (
                    <img
                      src={resolveAssetUrl(brandingForm[field])}
                      alt={label}
                      className="h-8 w-8 rounded object-cover border"
                    />
                  )}
                </div>
                <input
                  type="text"
                  value={brandingForm[field] || ''}
                  onChange={(e) => setBrandingForm((b) => ({ ...b, [field]: e.target.value }))}
                  placeholder="/uploads/..."
                  className="w-full border border-gray-300 rounded px-2 py-1 text-[11px] font-mono"
                />
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3 h-3" />
                  <span>{uploadingAsset === field ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onUploadAsset(field, e.target.files?.[0])}
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Section & CTAs */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-blue-600" /> Home Hero Section &amp; Buttons
            </h4>
            <button
              type="button"
              onClick={() => {
                const d = generateHeroDefaults(buildTemplateCtx());
                setWebConfig((prev) => ({
                  ...prev,
                  home: { ...(prev.home || {}), ...d },
                }));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Hero Text
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field
              label="Top Badge / Kicker"
              value={home.heroKicker}
              onChange={(v) => updateSection('home', 'heroKicker', v)}
            />
            <Field
              label="Headline Part 1"
              value={home.heroTitle}
              onChange={(v) => updateSection('home', 'heroTitle', v)}
            />
            <Field
              label="Highlighted Accent Text"
              value={home.heroHighlight}
              onChange={(v) => updateSection('home', 'heroHighlight', v)}
            />
          </div>

          <Field
            label="Hero Subtitle / Description"
            multiline
            rows={2}
            value={home.heroDescription}
            onChange={(v) => updateSection('home', 'heroDescription', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="Primary CTA Button (Schemes)"
              value={home.heroPrimaryCta}
              onChange={(v) => updateSection('home', 'heroPrimaryCta', v)}
            />
            <Field
              label="Secondary CTA Button (Connect)"
              value={home.heroSecondaryCta}
              onChange={(v) => updateSection('home', 'heroSecondaryCta', v)}
            />
          </div>
        </div>

        {/* Impact Stats */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
              Hero Impact Counters ({stats.length})
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSection('home', 'impactStats', generateImpactStatsDefaults())
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
              >
                <Sparkles className="w-3.5 h-3.5" /> Auto-Add 4 Counters
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSection('home', 'impactStats', [
                    ...stats,
                    { prefix: '', value: 100, suffix: '+', label: 'New Stat' },
                  ])
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Counter
            </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {stats.map((st, idx) => (
              <div key={idx} className="p-2.5 bg-white rounded-lg border border-gray-200 flex items-center gap-2">
                <input
                  type="text"
                  value={st.prefix || ''}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...next[idx], prefix: e.target.value };
                    updateSection('home', 'impactStats', next);
                  }}
                  placeholder="₹"
                  className="w-12 border rounded px-2 py-1 text-xs text-center"
                />
                <input
                  type="number"
                  value={st.value ?? 0}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...next[idx], value: Number(e.target.value || 0) };
                    updateSection('home', 'impactStats', next);
                  }}
                  className="w-20 border rounded px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  value={st.suffix || ''}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...next[idx], suffix: e.target.value };
                    updateSection('home', 'impactStats', next);
                  }}
                  placeholder="+"
                  className="w-16 border rounded px-2 py-1 text-xs text-center"
                />
                <input
                  type="text"
                  value={st.label || ''}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...next[idx], label: e.target.value };
                    updateSection('home', 'impactStats', next);
                  }}
                  placeholder="Label"
                  className="flex-1 border rounded px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateSection(
                      'home',
                      'impactStats',
                      stats.filter((_, i) => i !== idx),
                    )
                  }
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'pages') {
    const aboutPage = webConfig.aboutPage || {};
    const galleryPage = webConfig.galleryPage || {};
    const schemesPage = webConfig.schemesPage || {};
    const socialPage = webConfig.socialPage || {};
    const connectPage = webConfig.connectPage || {};
    const privacyPage = webConfig.privacyPage || {};

    return (
      <div className="space-y-5">
        {/* Header & Footer Navigation + Pre-footer Desk */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <LayoutTemplate className="w-4 h-4 text-blue-600" /> Header Nav &amp; Footer Support Bar
            </h4>
            <button
              type="button"
              onClick={() => {
                const d = generateHeaderFooterDefaults(buildTemplateCtx());
                setWebConfig((prev) => ({
                  ...prev,
                  layout: { ...(prev.layout || {}), ...d },
                }));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Header &amp; Footer
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            {['home', 'about', 'gallery', 'schemes', 'social', 'connect'].map((k) => (
              <Field
                key={k}
                label={`Nav: ${k}`}
                value={navLabels[k]}
                onChange={(v) => updateSection('layout', 'navLabels', { ...navLabels, [k]: v })}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field
              label="Header Button Label"
              value={layout.headerCtaLabel}
              onChange={(v) => updateSection('layout', 'headerCtaLabel', v)}
            />
            <Field
              label="Mobile Menu Button Label"
              value={layout.mobileCtaLabel}
              onChange={(v) => updateSection('layout', 'mobileCtaLabel', v)}
            />
            <Field
              label="Support Bar Badge"
              value={layout.supportBarBadge}
              onChange={(v) => updateSection('layout', 'supportBarBadge', v)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="Footer Support Desk Heading"
              value={layout.supportBarTitle}
              onChange={(v) => updateSection('layout', 'supportBarTitle', v)}
            />
            <Field
              label="Footer Support Desk Button"
              value={layout.supportBarCtaLabel}
              onChange={(v) => updateSection('layout', 'supportBarCtaLabel', v)}
            />
          </div>
          <Field
            label="Footer Support Desk Subtitle"
            value={layout.supportBarSubtitle}
            onChange={(v) => updateSection('layout', 'supportBarSubtitle', v)}
          />

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <Field
              label="Footer Col 2 Title"
              value={layout.exploreHeading}
              onChange={(v) => updateSection('layout', 'exploreHeading', v)}
            />
            <Field
              label="Footer Col 3 Title"
              value={layout.schemesHeading}
              onChange={(v) => updateSection('layout', 'schemesHeading', v)}
            />
            <Field
              label="Footer Col 4 Title"
              value={layout.officeContactHeading}
              onChange={(v) => updateSection('layout', 'officeContactHeading', v)}
            />
            <Field
              label="Privacy Link Label"
              value={layout.privacyLinkLabel}
              onChange={(v) => updateSection('layout', 'privacyLinkLabel', v)}
            />
            <Field
              label="Support Link Label"
              value={layout.supportLinkLabel}
              onChange={(v) => updateSection('layout', 'supportLinkLabel', v)}
            />
          </div>
        </div>

        {/* Home Section Headings & Highlight Boxes */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
              Home Page Section Headings &amp; Highlight Boxes
            </h4>
            <button
              type="button"
              onClick={() => {
                const d = generateHomeSectionsDefaults(buildTemplateCtx());
                setWebConfig((prev) => ({
                  ...prev,
                  home: { ...(prev.home || {}), ...d },
                }));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Home Sections
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field
              label="About Section Kicker"
              value={home.aboutKicker}
              onChange={(v) => updateSection('home', 'aboutKicker', v)}
            />
            <Field
              label="About Section Heading"
              value={home.aboutTitle}
              onChange={(v) => updateSection('home', 'aboutTitle', v)}
            />
            <Field
              label="About Button Label"
              value={home.aboutCtaLabel}
              onChange={(v) => updateSection('home', 'aboutCtaLabel', v)}
            />
            <Field
              label="Highlight Card 1 Title"
              value={home.aboutHighlight1Title}
              onChange={(v) => updateSection('home', 'aboutHighlight1Title', v)}
            />
            <Field
              label="Highlight Card 1 Desc"
              value={home.aboutHighlight1Desc}
              onChange={(v) => updateSection('home', 'aboutHighlight1Desc', v)}
            />
            <Field
              label="Highlight Card 2 Title"
              value={home.aboutHighlight2Title}
              onChange={(v) => updateSection('home', 'aboutHighlight2Title', v)}
            />
            <Field
              label="Highlight Card 2 Desc"
              value={home.aboutHighlight2Desc}
              onChange={(v) => updateSection('home', 'aboutHighlight2Desc', v)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-200">
            <Field label="Achievements Kicker" value={home.achievementsKicker} onChange={(v) => updateSection('home', 'achievementsKicker', v)} />
            <Field label="Achievements Title" value={home.achievementsTitle} onChange={(v) => updateSection('home', 'achievementsTitle', v)} />
            <Field label="Achievements Subtitle" value={home.achievementsSubtitle} onChange={(v) => updateSection('home', 'achievementsSubtitle', v)} />
            <Field label="Timeline Kicker" value={home.timelineKicker} onChange={(v) => updateSection('home', 'timelineKicker', v)} />
            <Field label="Timeline Title" value={home.timelineTitle} onChange={(v) => updateSection('home', 'timelineTitle', v)} />
            <Field label="Timeline Subtitle" value={home.timelineSubtitle} onChange={(v) => updateSection('home', 'timelineSubtitle', v)} />
            <Field label="Gallery Kicker" value={home.galleryKicker} onChange={(v) => updateSection('home', 'galleryKicker', v)} />
            <Field label="Gallery Title" value={home.galleryTitle} onChange={(v) => updateSection('home', 'galleryTitle', v)} />
            <Field label="Gallery Button" value={home.galleryCtaLabel} onChange={(v) => updateSection('home', 'galleryCtaLabel', v)} />
            <Field label="Social Feed Kicker" value={home.socialKicker} onChange={(v) => updateSection('home', 'socialKicker', v)} />
            <Field label="Social Feed Title" value={home.socialTitle} onChange={(v) => updateSection('home', 'socialTitle', v)} />
            <Field label="Social Wall Button" value={home.socialCtaLabel} onChange={(v) => updateSection('home', 'socialCtaLabel', v)} />
            <Field label="Schemes Section Title" value={home.schemesTitle} onChange={(v) => updateSection('home', 'schemesTitle', v)} />
            <Field label="Schemes Help Card Title" value={home.schemesHelpTitle} onChange={(v) => updateSection('home', 'schemesHelpTitle', v)} />
            <Field label="Schemes Help Card Button" value={home.schemesHelpCta} onChange={(v) => updateSection('home', 'schemesHelpCta', v)} />
          </div>
        </div>

        {/* All Inner Page Banners */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" /> Inner Pages Headlines &amp; Text (/about, /gallery, /schemes, /social, /connect, /privacy-policy)
            </h4>
            <button
              type="button"
              onClick={() => {
                const d = generateInnerPagesDefaults(buildTemplateCtx());
                setWebConfig((prev) => ({
                  ...prev,
                  aboutPage: { ...(prev.aboutPage || {}), ...d.aboutPage },
                  galleryPage: { ...(prev.galleryPage || {}), ...d.galleryPage },
                  schemesPage: { ...(prev.schemesPage || {}), ...d.schemesPage },
                  socialPage: { ...(prev.socialPage || {}), ...d.socialPage },
                  connectPage: { ...(prev.connectPage || {}), ...d.connectPage },
                  privacyPage: { ...(prev.privacyPage || {}), ...d.privacyPage },
                }));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Fill All Inner Pages
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-white rounded-lg border space-y-2">
              <p className="text-[11px] font-extrabold text-blue-700 uppercase">About Page (/about)</p>
              <Field label="Banner Kicker" value={aboutPage.bannerKicker} onChange={(v) => updateSection('aboutPage', 'bannerKicker', v)} />
              <Field label="Bio Heading" value={aboutPage.bioHeading} onChange={(v) => updateSection('aboutPage', 'bioHeading', v)} />
              <Field label="Vision Title" value={aboutPage.visionTitle} onChange={(v) => updateSection('aboutPage', 'visionTitle', v)} />
              <Field label="Milestones Heading" value={aboutPage.milestonesHeading} onChange={(v) => updateSection('aboutPage', 'milestonesHeading', v)} />
            </div>

            <div className="p-3 bg-white rounded-lg border space-y-2">
              <p className="text-[11px] font-extrabold text-blue-700 uppercase">Gallery &amp; Schemes Pages</p>
              <Field label="Gallery Page Title" value={galleryPage.bannerTitle} onChange={(v) => updateSection('galleryPage', 'bannerTitle', v)} />
              <Field label="Gallery Page Subtitle" value={galleryPage.bannerSubtitle} onChange={(v) => updateSection('galleryPage', 'bannerSubtitle', v)} />
              <Field label="Schemes Page Title" value={schemesPage.bannerTitle} onChange={(v) => updateSection('schemesPage', 'bannerTitle', v)} />
              <Field label="Schemes Page Subtitle" value={schemesPage.bannerSubtitle} onChange={(v) => updateSection('schemesPage', 'bannerSubtitle', v)} />
            </div>

            <div className="p-3 bg-white rounded-lg border space-y-2">
              <p className="text-[11px] font-extrabold text-blue-700 uppercase">Social Page (/social)</p>
              <Field label="Social Banner Title" value={socialPage.bannerTitle} onChange={(v) => updateSection('socialPage', 'bannerTitle', v)} />
              <Field label="Social Banner Subtitle" value={socialPage.bannerSubtitle} onChange={(v) => updateSection('socialPage', 'bannerSubtitle', v)} />
              <Field label="Channels Prompt" value={socialPage.channelsPrompt} onChange={(v) => updateSection('socialPage', 'channelsPrompt', v)} />
            </div>

            <div className="p-3 bg-white rounded-lg border space-y-2">
              <p className="text-[11px] font-extrabold text-blue-700 uppercase">Connect &amp; Privacy Pages</p>
              <Field label="Connect Page Title" value={connectPage.bannerTitle} onChange={(v) => updateSection('connectPage', 'bannerTitle', v)} />
              <Field label="Connect Form Heading" value={connectPage.formHeading} onChange={(v) => updateSection('connectPage', 'formHeading', v)} />
              <Field label="Office Card Heading" value={connectPage.officeHeading} onChange={(v) => updateSection('connectPage', 'officeHeading', v)} />
              <Field label="Privacy Page Title" value={privacyPage.bannerTitle} onChange={(v) => updateSection('privacyPage', 'bannerTitle', v)} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // section === 'contact' (Office Contact, Social URLs, Privacy Policy)
  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-blue-600" /> Office Contact Info (/connect &amp; Header/Footer)
          </h4>
          <button
            type="button"
            onClick={() => {
              const c = generateContactDefaults(buildTemplateCtx());
              setWebConfig((prev) => ({
                ...prev,
                contact: {
                  officeAddress: c.officeAddress,
                  phone: c.phone,
                  whatsapp: c.whatsapp,
                  email: c.email,
                  mapUrl: c.mapUrl,
                },
              }));
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
          >
            <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Office Contact
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Phone" value={contact.phone} onChange={(v) => updateSection('contact', 'phone', v)} placeholder="+91 ..." />
          <Field label="WhatsApp Number / Link" value={contact.whatsapp} onChange={(v) => updateSection('contact', 'whatsapp', v)} placeholder="+91 ..." />
          <Field label="Official Email" value={contact.email} onChange={(v) => updateSection('contact', 'email', v)} placeholder="office@domain.in" />
          <Field label="Google Maps URL" value={contact.mapUrl} onChange={(v) => updateSection('contact', 'mapUrl', v)} placeholder="https://maps.google.com/?q=..." />
        </div>
        <Field label="Full Office Address" multiline rows={2} value={contact.officeAddress} onChange={(v) => updateSection('contact', 'officeAddress', v)} />
      </div>

      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
            <Share2 className="w-4 h-4 text-blue-600" /> Social Profile Links (Header, Footer &amp; Connect)
          </h4>
          <button
            type="button"
            onClick={() => {
              const c = generateContactDefaults(buildTemplateCtx());
              setWebConfig((prev) => ({
                ...prev,
                socialLinks: { ...(prev.socialLinks || {}), ...c.socialLinks },
              }));
              setBrandingForm((b) => ({
                ...b,
                socialLinks: { ...(b.socialLinks || {}), ...c.socialLinks },
              }));
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
          >
            <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Social Links
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {['facebook', 'instagram', 'twitter', 'youtube', 'whatsapp', 'website'].map((k) => (
            <Field
              key={k}
              label={`${k} URL`}
              value={socialLinks[k]}
              onChange={(v) => {
                updateSection('socialLinks', k, v);
                setBrandingForm((b) => ({
                  ...b,
                  socialLinks: { ...(b.socialLinks || {}), [k]: v },
                }));
              }}
              placeholder={`https://${k}.com/...`}
            />
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-purple-600" /> Full Privacy Policy Content (/privacy-policy)
          </h4>
          <button
            type="button"
            onClick={() => {
              const name = identity.leaderName || identity.portalName || 'Campaign Portal';
              setBrandingForm((b) => ({
                ...b,
                privacyPolicyContent: generateStandardPrivacyPolicy(name),
              }));
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
          >
            <Sparkles className="w-3.5 h-3.5" /> 1-Click Generate Template
          </button>
        </div>
        <textarea
          rows={7}
          value={brandingForm.privacyPolicyContent || ''}
          onChange={(e) => setBrandingForm((b) => ({ ...b, privacyPolicyContent: e.target.value }))}
          placeholder="Separate paragraphs with blank line to render each card neatly on /privacy-policy."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white leading-relaxed focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
    </div>
  );
}
