import React, { useEffect, useState } from 'react';
import {
  X,
  Globe,
  Palette,
  LayoutTemplate,
  Image as ImageIcon,
  User,
  Award,
  Phone,
  Share2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Save,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import tenantsService from '../services/tenants.service';
import SocialMetaFields from './SocialMetaFields';
import LayoutAndPagesTab from './website-cms/LayoutAndPagesTab';
import MediaAndAboutTab from './website-cms/MediaAndAboutTab';
import SchemesAchievementsTab from './website-cms/SchemesAchievementsTab';
import {
  generateAboutHighlights,
  generateContactDefaults,
  generateHeaderFooterDefaults,
  generateHeroDefaults,
  generateHomeSectionsDefaults,
  generateIdentityDefaults,
  generateImpactStatsDefaults,
  generateInnerPagesDefaults,
  generateLeaderBiography,
  generateLeaderVision,
  generateMilestonesTimeline,
  generateStarterAchievements,
  generateStarterSchemes,
} from '../utils/websiteTemplates';
import { generateStandardPrivacyPolicy } from '../utils/legalTemplates';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://election.digicoders.in'
).replace(/\/+$/, '');

function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

const TABS = [
  { id: 'home', label: 'Theme & Hero', icon: Palette },
  { id: 'pages', label: 'Header, Footer & Pages', icon: LayoutTemplate },
  { id: 'media', label: 'Banners & Gallery', icon: ImageIcon },
  { id: 'about', label: 'About & Milestones', icon: User },
  { id: 'schemes', label: 'Schemes & Achievements', icon: Award },
  { id: 'contact', label: 'Contact, Links & Privacy', icon: Phone },
  { id: 'social', label: 'Meta Social Feed', icon: Share2 },
];

export default function TenantWebsiteManagerModal({ client, onClose, onSaved }) {
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [webConfig, setWebConfig] = useState({});
  const [brandingForm, setBrandingForm] = useState({
    primaryColor: '#1E3A8A',
    secondaryColor: '#EA580C',
    accentColor: '#EA580C',
    logoUrl: '',
    leaderPhotoUrl: '',
    faviconUrl: '',
    privacyPolicyContent: '',
    socialLinks: {},
  });
  const [aboutForm, setAboutForm] = useState({
    fullName: '',
    designation: '',
    party: '',
    constituency: '',
    profileImageUrl: '',
    bio: '',
    message: '',
    timeline: [],
  });
  const [banners, setBanners] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [works, setWorks] = useState([]);

  const [socialForm, setSocialForm] = useState({
    enabled: false,
    graphVersion: 'v27.0',
    facebookPageId: '',
    instagramBusinessId: '',
    metaAccessToken: '',
    syncIntervalMs: 60000,
    accessTokenConfigured: false,
    tokenHint: null,
    clearAccessToken: false,
  });
  const [socialStatus, setSocialStatus] = useState(null);
  const [syncingSocial, setSyncingSocial] = useState(false);
  const [syncResult, setSyncResult] = useState(null);
  const [socialFieldKey, setSocialFieldKey] = useState(0);

  const hydrateSnapshot = (snap) => {
    const fullClient = snap?.tenant || client;
    const b = snap?.branding || fullClient?.branding || {};
    const wc = snap?.websiteConfig || {};
    const ab = snap?.aboutLeader || {};
    const soc = fullClient?.socialIntegration || {};

    setWebConfig(wc);
    setBrandingForm({
      platformName: b.platformName || wc.identity?.portalName || fullClient?.name || '',
      leaderName: b.leaderName || wc.identity?.leaderName || '',
      tagline: b.tagline || wc.identity?.tagline || '',
      primaryColor: b.primaryColor || '#1E3A8A',
      secondaryColor: b.secondaryColor || '#EA580C',
      accentColor: b.accentColor || b.secondaryColor || '#EA580C',
      logoUrl: b.logoUrl || b.logo || '',
      leaderPhotoUrl: b.leaderPhotoUrl || '',
      faviconUrl: b.faviconUrl || '',
      footerText: b.footerText || wc.identity?.footerText || '',
      privacyPolicyContent: b.privacyPolicyContent || '',
      socialLinks: wc.socialLinks || b.socialLinks || {},
    });
    setAboutForm({
      fullName: ab.fullName || wc.identity?.leaderName || b.leaderName || '',
      designation: ab.designation || wc.identity?.designation || '',
      party: ab.party || wc.identity?.party || '',
      constituency: ab.constituency || wc.identity?.constituency || '',
      profileImageUrl: ab.profileImageUrl || b.leaderPhotoUrl || '',
      bio: ab.bio || (Array.isArray(wc.aboutPage?.fullParagraphs) ? wc.aboutPage.fullParagraphs.join('\n\n') : ''),
      message: ab.message || wc.aboutPage?.visionText || '',
      timeline: Array.isArray(ab.timeline) ? ab.timeline : [],
    });
    setBanners(Array.isArray(snap?.banners) ? snap.banners : []);
    setGallery(Array.isArray(snap?.gallery) ? snap.gallery : []);
    setWorks(Array.isArray(snap?.works) ? snap.works : []);
    setSocialForm({
      enabled: Boolean(soc.enabled),
      graphVersion: soc.graphVersion || 'v27.0',
      facebookPageId: soc.facebookPageId || '',
      instagramBusinessId: soc.instagramBusinessId || '',
      metaAccessToken: '',
      syncIntervalMs: soc.syncIntervalMs || 60000,
      accessTokenConfigured: Boolean(soc.accessTokenConfigured),
      tokenHint: soc.tokenHint || null,
      clearAccessToken: false,
    });
    setSocialStatus(snap?.socialStatus || null);
  };

  useEffect(() => {
    if (!client?._id) return;
    let active = true;

    async function loadSnapshot() {
      setLoading(true);
      setError('');
      setSuccessMsg('');
      try {
        const snap = await tenantsService.getWebsiteSnapshot(client._id);
        if (!active) return;
        hydrateSnapshot(snap);
      } catch (e) {
        if (active) setError(e?.response?.data?.message || 'Failed to load website CMS snapshot');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSnapshot();
    return () => {
      active = false;
    };
  }, [client?._id]);

  const notifySuccess = (msg) => {
    setError('');
    setSuccessMsg(msg);
    if (onSaved) onSaved();
  };

  async function handleUploadBrandingAsset(field, file) {
    if (!file) return;
    try {
      setUploadingAsset(field);
      const url = await tenantsService.uploadWebsiteAsset(client._id, file);
      setBrandingForm((prev) => ({ ...prev, [field]: url }));
    } catch (e) {
      setError(e?.response?.data?.message || 'Asset upload failed');
    } finally {
      setUploadingAsset('');
    }
  }

  async function handleSaveAllWebsiteCms() {
    try {
      setSaving(true);
      setError('');
      const updatedSnap = await tenantsService.updateWebsiteConfig(client._id, {
        branding: brandingForm,
        websiteConfig: webConfig,
        aboutLeader: {
          ...aboutForm,
          contactInfo: webConfig.contact,
          socialLinks: webConfig.socialLinks,
        },
      });
      hydrateSnapshot(updatedSnap);
      notifySuccess('All website texts, pages, schemes, theme & contact saved to MongoDB.');
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to save website configuration');
    } finally {
      setSaving(false);
    }
  }

  async function handleSeedDefaults() {
    try {
      setSeeding(true);
      setError('');
      const ctx = {
        name: client?.name,
        slug: client?.slug,
        mobileNumber: client?.mobileNumber,
        email: client?.email,
        portalName: webConfig.identity?.portalName || brandingForm.platformName || client?.name,
        portalEnglishName: webConfig.identity?.portalEnglishName || client?.name,
        leaderName: aboutForm.fullName || webConfig.identity?.leaderName || brandingForm.leaderName || client?.name,
        designation: aboutForm.designation || webConfig.identity?.designation,
        party: aboutForm.party || webConfig.identity?.party,
        constituency: aboutForm.constituency || webConfig.identity?.constituency,
      };
      const idData = generateIdentityDefaults(ctx);
      const heroData = generateHeroDefaults(ctx);
      const homeSections = generateHomeSectionsDefaults(ctx);
      const layoutData = generateHeaderFooterDefaults(ctx);
      const innerData = generateInnerPagesDefaults(ctx);
      const visData = generateLeaderVision(ctx);
      const contactData = generateContactDefaults(ctx);
      const bioText = generateLeaderBiography(ctx);
      const timelineItems = generateMilestonesTimeline(ctx);
      const achievementsList = generateStarterAchievements();
      const schemesList = generateStarterSchemes();
      const impactList = generateImpactStatsDefaults();
      const highlightsList = generateAboutHighlights();
      const privacyText = generateStandardPrivacyPolicy(ctx.leaderName || ctx.portalName);

      const nextWebConfig = {
        ...webConfig,
        identity: idData,
        layout: { ...(webConfig.layout || {}), ...layoutData },
        home: {
          ...(webConfig.home || {}),
          ...heroData,
          ...homeSections,
          impactStats: impactList,
          achievements: achievementsList,
          schemes: schemesList,
        },
        aboutPage: {
          ...(webConfig.aboutPage || {}),
          ...innerData.aboutPage,
          visionTitle: visData.visionTitle,
          visionText: visData.message,
          highlights: highlightsList,
        },
        galleryPage: innerData.galleryPage,
        schemesPage: innerData.schemesPage,
        socialPage: innerData.socialPage,
        connectPage: innerData.connectPage,
        privacyPage: { ...(webConfig.privacyPage || {}), ...innerData.privacyPage },
        contact: {
          officeAddress: contactData.officeAddress,
          phone: contactData.phone,
          whatsapp: contactData.whatsapp,
          email: contactData.email,
          mapUrl: contactData.mapUrl,
        },
        socialLinks: contactData.socialLinks,
      };

      const nextBranding = {
        ...brandingForm,
        platformName: idData.portalName,
        title: idData.portalName,
        leaderName: idData.leaderName,
        tagline: idData.tagline,
        footerText: idData.footerText,
        privacyPolicyContent: brandingForm.privacyPolicyContent || privacyText,
        socialLinks: contactData.socialLinks,
      };

      const nextAbout = {
        ...aboutForm,
        fullName: idData.leaderName,
        designation: idData.designation,
        party: idData.party,
        constituency: idData.constituency,
        bio: bioText,
        message: visData.message,
        timeline: timelineItems,
        contactInfo: nextWebConfig.contact,
        socialLinks: contactData.socialLinks,
      };

      const snap = await tenantsService.updateWebsiteConfig(client._id, {
        branding: nextBranding,
        websiteConfig: nextWebConfig,
        aboutLeader: nextAbout,
      });
      hydrateSnapshot(snap);
      notifySuccess(`Complete website data auto-filled & saved for ${client.name}!`);
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to seed defaults');
    } finally {
      setSeeding(false);
    }
  }

  async function handleSaveSocial(runSyncAfter = true) {
    try {
      setSyncingSocial(true);
      setError('');
      const payload = {
        enabled: socialForm.enabled,
        graphVersion: socialForm.graphVersion || 'v27.0',
        facebookPageId: socialForm.facebookPageId.trim(),
        instagramBusinessId: socialForm.instagramBusinessId.trim(),
        syncIntervalMs: Number(socialForm.syncIntervalMs || 60000),
        clearAccessToken: Boolean(socialForm.clearAccessToken),
      };
      if (socialForm.metaAccessToken.trim()) {
        payload.metaAccessToken = socialForm.metaAccessToken.trim();
      }
      const res = await tenantsService.updateSocialIntegration(client._id, payload);
      const updatedSoc = res?.tenant?.socialIntegration;
      if (updatedSoc) {
        setSocialForm((prev) => ({
          ...prev,
          enabled: Boolean(updatedSoc.enabled),
          facebookPageId: updatedSoc.facebookPageId || '',
          instagramBusinessId: updatedSoc.instagramBusinessId || '',
          accessTokenConfigured: Boolean(updatedSoc.accessTokenConfigured),
          tokenHint: updatedSoc.tokenHint || null,
          metaAccessToken: '',
          clearAccessToken: false,
        }));
        setSocialFieldKey((k) => k + 1);
      }
      if (runSyncAfter && res?.syncResult) {
        setSyncResult(res.syncResult);
      }
      const stData = await tenantsService.getSocialStatus(client._id).catch(() => null);
      setSocialStatus(stData);
      notifySuccess('Tenant Meta social settings updated & synced.');
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to save Meta social settings');
    } finally {
      setSyncingSocial(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[120] flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 py-3.5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-600" />
              <span>Full Website &amp; Social CMS — {client.name}</span>
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-500">
              <span className="font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200">
                ?tenant={client.slug}
              </span>
              {client.customDomain && (
                <span className="font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  {client.customDomain}
                </span>
              )}
              <span>Har page ka har ek data direct MongoDB se control hota hai.</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={seeding || loading}
              onClick={handleSeedDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{seeding ? 'Seeding...' : 'Seed Full Starter Data'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 pt-2.5 pb-2 border-b border-gray-200 flex items-center gap-1.5 overflow-x-auto bg-white shrink-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setError('');
                  setSuccessMsg('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span>Loading all pages &amp; MongoDB content...</span>
            </div>
          ) : (
            <>
              {(activeTab === 'home' || activeTab === 'pages' || activeTab === 'contact') && (
                <>
                  <LayoutAndPagesTab
                    section={activeTab}
                    client={client}
                    webConfig={webConfig}
                    setWebConfig={setWebConfig}
                    brandingForm={brandingForm}
                    setBrandingForm={setBrandingForm}
                    uploadingAsset={uploadingAsset}
                    onUploadAsset={handleUploadBrandingAsset}
                    resolveAssetUrl={resolveAssetUrl}
                  />
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveAllWebsiteCms}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saving ? 'Saving...' : 'Save Website Config to MongoDB'}</span>
                    </button>
                  </div>
                </>
              )}

              {(activeTab === 'media' || activeTab === 'about') && (
                <MediaAndAboutTab
                  section={activeTab}
                  client={client}
                  banners={banners}
                  setBanners={setBanners}
                  gallery={gallery}
                  setGallery={setGallery}
                  aboutForm={aboutForm}
                  setAboutForm={setAboutForm}
                  webConfig={webConfig}
                  setWebConfig={setWebConfig}
                  resolveAssetUrl={resolveAssetUrl}
                  onSaveAboutAndConfig={handleSaveAllWebsiteCms}
                  onNotify={notifySuccess}
                  onError={setError}
                  saving={saving}
                />
              )}

              {activeTab === 'schemes' && (
                <SchemesAchievementsTab
                  client={client}
                  webConfig={webConfig}
                  setWebConfig={setWebConfig}
                  works={works}
                  setWorks={setWorks}
                  resolveAssetUrl={resolveAssetUrl}
                  onSaveConfig={handleSaveAllWebsiteCms}
                  onNotify={notifySuccess}
                  onError={setError}
                  saving={saving}
                />
              )}

              {activeTab === 'social' && (
                <div className="space-y-4">
                  <SocialMetaFields
                    key={socialFieldKey}
                    value={socialForm}
                    onChange={setSocialForm}
                    onTestSync={() => handleSaveSocial(true)}
                    syncing={syncingSocial}
                    syncResult={syncResult}
                  />

                  {socialStatus && (
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-2">
                      <div className="flex items-center justify-between font-bold text-gray-800">
                        <span>Live Synced Feed Status ({client.slug})</span>
                        <span className="text-blue-700">
                          Cached Posts: {socialStatus.counts?.total ?? 0} (FB:{' '}
                          {socialStatus.counts?.facebook ?? 0}, IG:{' '}
                          {socialStatus.counts?.instagram ?? 0})
                        </span>
                      </div>
                      {socialStatus.lastSyncSuccessAt && (
                        <p className="text-gray-600">
                          Last Successful Sync:{' '}
                          {new Date(socialStatus.lastSyncSuccessAt).toLocaleString()}
                        </p>
                      )}
                      {socialStatus.lastError && (
                        <p className="text-rose-600 font-medium">
                          Last Error: {socialStatus.lastError}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={syncingSocial}
                      onClick={() => handleSaveSocial(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-4 h-4 ${syncingSocial ? 'animate-spin' : ''}`} />
                      <span>{syncingSocial ? 'Saving & Syncing...' : 'Save Social Credentials & Sync'}</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
