import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  User,
  Video,
  Save,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import tenantsService from '../../services/tenants.service';
import {
  generateAboutHighlights,
  generateLeaderBiography,
  generateLeaderVision,
  generateMilestonesTimeline,
} from '../../utils/websiteTemplates';

export default function MediaAndAboutTab({
  section,
  client,
  banners,
  setBanners,
  gallery,
  setGallery,
  aboutForm,
  setAboutForm,
  webConfig,
  setWebConfig,
  resolveAssetUrl,
  onSaveAboutAndConfig,
  onNotify,
  onError,
  saving,
}) {
  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    linkUrl: '',
    desktopFile: null,
    mobileFile: null,
  });
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [newGallery, setNewGallery] = useState({
    title: '',
    description: '',
    type: 'photo',
    category: 'General',
    url: '',
    thumbnailUrl: '',
    mediaFile: null,
    thumbnailFile: null,
  });
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingAboutPhoto, setUploadingAboutPhoto] = useState(false);
  const [uploadingTimelineIdx, setUploadingTimelineIdx] = useState(null);

  async function handleAddBanner(e) {
    e.preventDefault();
    if (!newBanner.desktopFile) {
      onError('Please choose a desktop banner image first.');
      return;
    }
    try {
      setUploadingBanner(true);
      onError('');
      const fd = new FormData();
      fd.append('image', newBanner.desktopFile);
      if (newBanner.mobileFile) fd.append('mobileImage', newBanner.mobileFile);
      if (newBanner.title.trim()) fd.append('title', newBanner.title.trim());
      if (newBanner.subtitle.trim()) fd.append('subtitle', newBanner.subtitle.trim());
      if (newBanner.linkUrl.trim()) fd.append('linkUrl', newBanner.linkUrl.trim());
      fd.append('isActive', 'true');

      const created = await tenantsService.createWebsiteBanner(client._id, fd);
      setBanners((prev) => [created, ...prev]);
      setNewBanner({ title: '', subtitle: '', linkUrl: '', desktopFile: null, mobileFile: null });
      onNotify('Hero banner saved to MongoDB for this tenant.');
    } catch (err) {
      onError(err?.response?.data?.message || 'Banner upload failed');
    } finally {
      setUploadingBanner(false);
    }
  }

  async function handleToggleBanner(b) {
    try {
      await tenantsService.updateWebsiteBanner(client._id, b._id, { isActive: !b.isActive });
      setBanners((prev) =>
        prev.map((item) => (item._id === b._id ? { ...item, isActive: !item.isActive } : item)),
      );
    } catch (err) {
      onError(err?.response?.data?.message || 'Failed to toggle banner');
    }
  }

  async function handleDeleteBanner(bannerId) {
    try {
      await tenantsService.deleteWebsiteBanner(client._id, bannerId);
      setBanners((prev) => prev.filter((b) => b._id !== bannerId));
      onNotify('Banner removed.');
    } catch (err) {
      onError(err?.response?.data?.message || 'Delete banner failed');
    }
  }

  async function handleAddGallery(e) {
    e.preventDefault();
    if (!newGallery.title.trim()) {
      onError('Gallery item title is required.');
      return;
    }
    if (!newGallery.mediaFile && !newGallery.url.trim()) {
      onError('Upload a photo/video file OR paste a media URL.');
      return;
    }
    try {
      setUploadingGallery(true);
      onError('');
      const fd = new FormData();
      fd.append('title', newGallery.title.trim());
      fd.append('type', newGallery.type);
      fd.append('category', newGallery.category.trim() || 'General');
      if (newGallery.description.trim()) fd.append('description', newGallery.description.trim());
      if (newGallery.mediaFile) {
        fd.append('file', newGallery.mediaFile);
      } else {
        fd.append('url', newGallery.url.trim());
      }
      if (newGallery.thumbnailFile) {
        fd.append('thumbnail', newGallery.thumbnailFile);
      } else if (newGallery.thumbnailUrl.trim()) {
        fd.append('thumbnailUrl', newGallery.thumbnailUrl.trim());
      }
      fd.append('isPublished', 'true');

      const created = await tenantsService.createWebsiteGallery(client._id, fd);
      setGallery((prev) => [created, ...prev]);
      setNewGallery({
        title: '',
        description: '',
        type: 'photo',
        category: 'General',
        url: '',
        thumbnailUrl: '',
        mediaFile: null,
        thumbnailFile: null,
      });
      onNotify('Gallery media item added to MongoDB.');
    } catch (err) {
      onError(err?.response?.data?.message || 'Gallery upload failed');
    } finally {
      setUploadingGallery(false);
    }
  }

  async function handleToggleGallery(item) {
    try {
      await tenantsService.updateWebsiteGallery(client._id, item._id, {
        isPublished: !item.isPublished,
      });
      setGallery((prev) =>
        prev.map((g) => (g._id === item._id ? { ...g, isPublished: !g.isPublished } : g)),
      );
    } catch (err) {
      onError(err?.response?.data?.message || 'Update gallery item failed');
    }
  }

  async function handleDeleteGallery(itemId) {
    try {
      await tenantsService.deleteWebsiteGallery(client._id, itemId);
      setGallery((prev) => prev.filter((g) => g._id !== itemId));
      onNotify('Gallery item deleted.');
    } catch (err) {
      onError(err?.response?.data?.message || 'Delete gallery failed');
    }
  }

  if (section === 'media') {
    return (
      <div className="space-y-6">
        {/* Hero Carousel Banners */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-blue-600" /> Hero Carousel Banners ({banners.length})
            </h4>
            <button
              type="button"
              onClick={() =>
                setNewBanner((b) => ({
                  ...b,
                  title: `${webConfig.identity?.portalName || client?.name || 'जनसेवा'} — पारदर्शी विकास का नया अध्याय`,
                  subtitle: 'बूथ से लेकर विधानसभा तक हर नागरिक की आवाज़ का डिजिटल मंच',
                  linkUrl: '/schemes',
                }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Sample Text
            </button>
          </div>

          <form onSubmit={handleAddBanner} className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Banner Headline / Title"
                value={newBanner.title}
                onChange={(e) => setNewBanner((b) => ({ ...b, title: e.target.value }))}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Banner Subtitle"
                value={newBanner.subtitle}
                onChange={(e) => setNewBanner((b) => ({ ...b, subtitle: e.target.value }))}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Optional Link (/schemes or https://...)"
                value={newBanner.linkUrl}
                onChange={(e) => setNewBanner((b) => ({ ...b, linkUrl: e.target.value }))}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
              <label className="text-[11px] font-medium text-gray-700">
                Desktop Image *
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setNewBanner((b) => ({ ...b, desktopFile: e.target.files?.[0] || null }))
                  }
                  className="block mt-1 text-[11px]"
                />
              </label>
              <label className="text-[11px] font-medium text-gray-700">
                Mobile Image (Optional)
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setNewBanner((b) => ({ ...b, mobileFile: e.target.files?.[0] || null }))
                  }
                  className="block mt-1 text-[11px]"
                />
              </label>
              <button
                type="submit"
                disabled={uploadingBanner}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>{uploadingBanner ? 'Uploading...' : 'Add Hero Banner'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {banners.map((b) => (
              <div
                key={b._id}
                className="p-3 rounded-xl bg-white border border-gray-200 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={resolveAssetUrl(b.fullImageUrl || b.imageUrl)}
                    alt={b.title || 'Banner'}
                    className="h-14 w-24 rounded-lg object-cover border shrink-0 bg-gray-100"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">
                      {b.title || 'Homepage Banner'}
                    </p>
                    {b.subtitle && (
                      <p className="text-[11px] text-gray-500 truncate">{b.subtitle}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleBanner(b)}
                      className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                        b.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {b.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {b.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteBanner(b._id)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Media Gallery (Photos & Videos) */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <Video className="w-4 h-4 text-indigo-600" /> Media Gallery (/gallery Page — {gallery.length})
            </h4>
            <button
              type="button"
              onClick={() =>
                setNewGallery((g) => ({
                  ...g,
                  title: 'जनसंपर्क एवं नागरिक संवाद कार्यक्रम',
                  category: 'जनसंपर्क',
                  description: `${client?.name || 'क्षेत्रीय'} नागरिकों एवं कार्यकर्ताओं के साथ विशेष संवाद सभा।`,
                  url: g.url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
                }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Sample Gallery
            </button>
          </div>

          <form onSubmit={handleAddGallery} className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                placeholder="Media Title *"
                value={newGallery.title}
                onChange={(e) => setNewGallery((g) => ({ ...g, title: e.target.value }))}
                className="sm:col-span-2 border rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Category (Events, Youth...)"
                value={newGallery.category}
                onChange={(e) => setNewGallery((g) => ({ ...g, category: e.target.value }))}
                className="border rounded-lg px-2.5 py-1.5 text-xs"
              />
              <select
                value={newGallery.type}
                onChange={(e) => setNewGallery((g) => ({ ...g, type: e.target.value }))}
                className="border rounded-lg px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="photo">Photo</option>
                <option value="video">Video</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Description (optional)"
                value={newGallery.description}
                onChange={(e) => setNewGallery((g) => ({ ...g, description: e.target.value }))}
                className="border rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Media URL (or upload file below)"
                value={newGallery.url}
                onChange={(e) => setNewGallery((g) => ({ ...g, url: e.target.value }))}
                className="border rounded-lg px-2.5 py-1.5 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
              <label className="text-[11px] font-medium text-gray-700">
                Upload Photo / Video File
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) =>
                    setNewGallery((g) => ({ ...g, mediaFile: e.target.files?.[0] || null }))
                  }
                  className="block mt-1 text-[11px]"
                />
              </label>
              <label className="text-[11px] font-medium text-gray-700">
                Video Poster Thumbnail (Optional)
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setNewGallery((g) => ({ ...g, thumbnailFile: e.target.files?.[0] || null }))
                  }
                  className="block mt-1 text-[11px]"
                />
              </label>
              <button
                type="submit"
                disabled={uploadingGallery}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>{uploadingGallery ? 'Uploading...' : 'Add Gallery Item'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {gallery.map((g) => (
              <div key={g._id} className="p-2.5 bg-white rounded-xl border border-gray-200 flex items-center gap-2.5">
                <img
                  src={resolveAssetUrl(g.thumbnailUrl || g.url)}
                  alt={g.title}
                  className="h-14 w-16 rounded-lg object-cover border shrink-0 bg-gray-100"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-800 truncate">{g.title}</p>
                  <p className="text-[10px] text-gray-500">
                    {g.type} • {g.category || 'General'}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleToggleGallery(g)}
                    className={`mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                      g.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {g.isPublished ? 'Published' : 'Draft'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteGallery(g._id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // section === 'about'
  const highlights = Array.isArray(webConfig.aboutPage?.highlights)
    ? webConfig.aboutPage.highlights
    : [];
  const timeline = Array.isArray(aboutForm.timeline) ? aboutForm.timeline : [];

  const updateAboutPage = (key, val) => {
    setWebConfig((prev) => ({
      ...prev,
      aboutPage: { ...(prev.aboutPage || {}), [key]: val },
    }));
  };

  const getAboutCtx = () => ({
    name: client?.name,
    portalName: webConfig.identity?.portalName || client?.name,
    leaderName: aboutForm.fullName || webConfig.identity?.leaderName || client?.name,
    designation: aboutForm.designation || webConfig.identity?.designation,
    party: aboutForm.party || webConfig.identity?.party,
    constituency: aboutForm.constituency || webConfig.identity?.constituency,
  });

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-4 h-4 text-blue-600" /> Leader Bio, Vision &amp; About Highlights
          </h4>
          <button
            type="button"
            onClick={() => {
              const ctx = getAboutCtx();
              const vis = generateLeaderVision(ctx);
              setAboutForm((a) => ({
                ...a,
                fullName: a.fullName || ctx.leaderName,
                designation: a.designation || ctx.designation,
                party: a.party || ctx.party,
                constituency: a.constituency || ctx.constituency,
                bio: generateLeaderBiography(ctx),
                message: vis.message,
                timeline: generateMilestonesTimeline(ctx),
              }));
              updateAboutPage('visionTitle', vis.visionTitle);
              updateAboutPage('highlights', generateAboutHighlights());
            }}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
          >
            <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Complete About Page
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ['fullName', 'Full Name'],
            ['designation', 'Designation'],
            ['party', 'Party / Organization'],
            ['constituency', 'Constituency'],
          ].map(([k, lbl]) => (
            <div key={k}>
              <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                {lbl}
              </label>
              <input
                type="text"
                value={aboutForm[k] || ''}
                onChange={(e) => setAboutForm((a) => ({ ...a, [k]: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-white border">
          {aboutForm.profileImageUrl && (
            <img
              src={resolveAssetUrl(aboutForm.profileImageUrl)}
              alt="Leader"
              className="h-14 w-14 rounded-lg object-cover border"
            />
          )}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
              About Profile Photo URL
            </label>
            <input
              type="text"
              value={aboutForm.profileImageUrl || ''}
              onChange={(e) => setAboutForm((a) => ({ ...a, profileImageUrl: e.target.value }))}
              className="w-full border rounded-lg px-2.5 py-1.5 text-xs font-mono"
            />
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploadingAboutPhoto ? 'Uploading...' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploadingAboutPhoto(true);
                try {
                  const url = await tenantsService.uploadWebsiteAsset(client._id, file);
                  setAboutForm((a) => ({ ...a, profileImageUrl: url }));
                } catch (err) {
                  onError(err?.response?.data?.message || 'Upload failed');
                } finally {
                  setUploadingAboutPhoto(false);
                }
              }}
            />
          </label>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <label className="block text-[11px] font-bold text-gray-700 uppercase">
              Full Biography (Blank line separates paragraphs on Home &amp; About page)
            </label>
            <button
              type="button"
              onClick={() =>
                setAboutForm((a) => ({ ...a, bio: generateLeaderBiography(getAboutCtx()) }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3 h-3" /> Auto-Generate Full Biography
            </button>
          </div>
          <textarea
            rows={6}
            value={aboutForm.bio || ''}
            onChange={(e) => setAboutForm((a) => ({ ...a, bio: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white leading-relaxed"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-700 uppercase">
              Vision &amp; Citizen Message
            </span>
            <button
              type="button"
              onClick={() => {
                const vis = generateLeaderVision(getAboutCtx());
                updateAboutPage('visionTitle', vis.visionTitle);
                setAboutForm((a) => ({ ...a, message: vis.message }));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3 h-3" /> Auto-Fill Vision
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                Vision Heading
              </label>
              <input
                type="text"
                value={webConfig.aboutPage?.visionTitle || ''}
                onChange={(e) => updateAboutPage('visionTitle', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                Citizen Message
              </label>
              <textarea
                rows={2}
                value={aboutForm.message || ''}
                onChange={(e) => setAboutForm((a) => ({ ...a, message: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white"
              />
            </div>
          </div>
        </div>

        {/* Highlight Stat Pills */}
        <div className="pt-2 border-t border-gray-200 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-gray-700 uppercase">
              About Sidebar Highlights ({highlights.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateAboutPage('highlights', generateAboutHighlights())}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold cursor-pointer hover:bg-purple-100"
              >
                <Sparkles className="w-3 h-3" /> Auto-Add 4 Highlights
              </button>
              <button
                type="button"
                onClick={() => updateAboutPage('highlights', [...highlights, { label: '', value: '' }])}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 text-white text-[11px] font-bold cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Highlight
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {highlights.map((h, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-white p-2 rounded border">
                <input
                  type="text"
                  placeholder="Value (15+ वर्ष)"
                  value={h.value || ''}
                  onChange={(e) => {
                    const next = [...highlights];
                    next[idx] = { ...next[idx], value: e.target.value };
                    updateAboutPage('highlights', next);
                  }}
                  className="w-28 border rounded px-2 py-1 text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Label"
                  value={h.label || ''}
                  onChange={(e) => {
                    const next = [...highlights];
                    next[idx] = { ...next[idx], label: e.target.value };
                    updateAboutPage('highlights', next);
                  }}
                  className="flex-1 border rounded px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateAboutPage(
                      'highlights',
                      highlights.filter((_, i) => i !== idx),
                    )
                  }
                  className="p-1 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Journey Timeline */}
      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
            Journey &amp; Milestones Timeline ({timeline.length})
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setAboutForm((a) => ({
                  ...a,
                  timeline: generateMilestonesTimeline(getAboutCtx()),
                }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Add 3 Milestones
            </button>
            <button
              type="button"
              onClick={() =>
                setAboutForm((a) => ({
                  ...a,
                  timeline: [
                    ...(a.timeline || []),
                    { year: '2026', periodLabel: '2026', title: '', description: '', imageUrl: '' },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Milestone
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {timeline.map((tl, idx) => (
            <div key={idx} className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Year (2026)"
                  value={tl.year || ''}
                  onChange={(e) => {
                    const next = [...timeline];
                    next[idx] = { ...next[idx], year: e.target.value };
                    setAboutForm((a) => ({ ...a, timeline: next }));
                  }}
                  className="border rounded px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  placeholder="Period Badge (2021 - Present)"
                  value={tl.periodLabel || tl.year || ''}
                  onChange={(e) => {
                    const next = [...timeline];
                    next[idx] = { ...next[idx], periodLabel: e.target.value };
                    setAboutForm((a) => ({ ...a, timeline: next }));
                  }}
                  className="border rounded px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Milestone Title"
                  value={tl.title || ''}
                  onChange={(e) => {
                    const next = [...timeline];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setAboutForm((a) => ({ ...a, timeline: next }));
                  }}
                  className="border rounded px-2.5 py-1.5 text-xs font-bold"
                />
                <div className="flex items-center justify-end gap-2">
                  <label className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 text-[11px] font-bold cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>{uploadingTimelineIdx === idx ? '...' : 'Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingTimelineIdx(idx);
                        try {
                          const url = await tenantsService.uploadWebsiteAsset(client._id, file);
                          const next = [...timeline];
                          next[idx] = { ...next[idx], imageUrl: url };
                          setAboutForm((a) => ({ ...a, timeline: next }));
                        } catch (err) {
                          onError(err?.response?.data?.message || 'Upload failed');
                        } finally {
                          setUploadingTimelineIdx(null);
                        }
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setAboutForm((a) => ({
                        ...a,
                        timeline: timeline.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-1.5 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Milestone details"
                value={tl.description || ''}
                onChange={(e) => {
                  const next = [...timeline];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setAboutForm((a) => ({ ...a, timeline: next }));
                }}
                className="w-full border rounded px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={onSaveAboutAndConfig}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save About & Milestones'}</span>
        </button>
      </div>
    </div>
  );
}
