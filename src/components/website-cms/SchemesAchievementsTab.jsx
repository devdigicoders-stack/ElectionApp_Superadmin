import React, { useState } from 'react';
import { Plus, Trash2, Upload, Award, Landmark, Save, Sparkles } from 'lucide-react';
import tenantsService from '../../services/tenants.service';
import {
  generateStarterAchievements,
  generateStarterSchemes,
} from '../../utils/websiteTemplates';

export default function SchemesAchievementsTab({
  client,
  webConfig,
  setWebConfig,
  works,
  setWorks,
  resolveAssetUrl,
  onSaveConfig,
  onNotify,
  onError,
  saving,
}) {
  const schemes = Array.isArray(webConfig.home?.schemes) ? webConfig.home.schemes : [];
  const achievements = Array.isArray(webConfig.home?.achievements)
    ? webConfig.home.achievements
    : [];

  const [newWork, setNewWork] = useState({
    title: '',
    category: 'Development',
    description: '',
    status: 'completed',
    location: '',
  });
  const [newWorkFile, setNewWorkFile] = useState(null);
  const [uploadingWork, setUploadingWork] = useState(false);

  const patchHome = (key, val) => {
    setWebConfig((prev) => ({
      ...prev,
      home: { ...(prev.home || {}), [key]: val },
    }));
  };

  async function handleSchemeImageUpload(idx, file) {
    if (!file) return;
    try {
      const url = await tenantsService.uploadWebsiteAsset(client._id, file);
      const next = [...schemes];
      next[idx] = { ...next[idx], imageUrl: url };
      patchHome('schemes', next);
    } catch (e) {
      onError(e?.response?.data?.message || 'Scheme image upload failed');
    }
  }

  async function handleAchievementImageUpload(idx, file) {
    if (!file) return;
    try {
      const url = await tenantsService.uploadWebsiteAsset(client._id, file);
      const next = [...achievements];
      next[idx] = { ...next[idx], imageUrl: url };
      patchHome('achievements', next);
    } catch (e) {
      onError(e?.response?.data?.message || 'Achievement image upload failed');
    }
  }

  async function handleAddWork(e) {
    e.preventDefault();
    if (!newWork.title.trim()) {
      onError('Development work / achievement title is required.');
      return;
    }
    try {
      setUploadingWork(true);
      const fd = new FormData();
      fd.append('title', newWork.title.trim());
      fd.append('category', newWork.category.trim() || 'Development');
      fd.append('description', newWork.description.trim());
      fd.append('status', newWork.status);
      if (newWork.location.trim()) fd.append('location', newWork.location.trim());
      if (newWorkFile) fd.append('image', newWorkFile);

      const created = await tenantsService.createWebsiteWork(client._id, fd);
      setWorks((prev) => [created, ...prev]);
      setNewWork({
        title: '',
        category: 'Development',
        description: '',
        status: 'completed',
        location: '',
      });
      setNewWorkFile(null);
      onNotify('Development work / achievement added to MongoDB.');
    } catch (err) {
      onError(err?.response?.data?.message || 'Failed to add development work');
    } finally {
      setUploadingWork(false);
    }
  }

  async function handleDeleteWork(workId) {
    try {
      await tenantsService.deleteWebsiteWork(client._id, workId);
      setWorks((prev) => prev.filter((w) => w._id !== workId));
      onNotify('Work item deleted.');
    } catch (err) {
      onError(err?.response?.data?.message || 'Delete failed');
    }
  }

  return (
    <div className="space-y-6">
      {/* Section 1: Website Achievements Grid */}
      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-blue-600" /> Home Achievements Grid ({achievements.length})
            </h4>
            <p className="text-[11px] text-gray-500">
              Directly shown on Home Key Achievements cards (plus DB Development Works below).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => patchHome('achievements', generateStarterAchievements())}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Add 6 Achievements
            </button>
            <button
              type="button"
              onClick={() =>
                patchHome('achievements', [
                  ...achievements,
                  {
                    id: `ach-${Date.now()}`,
                    year: '2026',
                    title: '',
                    category: 'Development',
                    description: '',
                    imageUrl: '',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Achievement
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {achievements.map((ach, idx) => (
            <div key={ach.id || idx} className="p-3 rounded-xl bg-white border border-gray-200 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={ach.title || ''}
                  onChange={(e) => {
                    const next = [...achievements];
                    next[idx] = { ...next[idx], title: e.target.value };
                    patchHome('achievements', next);
                  }}
                  placeholder="Achievement title"
                  className="sm:col-span-2 border rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={ach.category || ''}
                  onChange={(e) => {
                    const next = [...achievements];
                    next[idx] = { ...next[idx], category: e.target.value };
                    patchHome('achievements', next);
                  }}
                  placeholder="Category"
                  className="border rounded-lg px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={ach.year || ''}
                    onChange={(e) => {
                      const next = [...achievements];
                      next[idx] = { ...next[idx], year: e.target.value };
                      patchHome('achievements', next);
                    }}
                    placeholder="2026"
                    className="flex-1 border rounded-lg px-2.5 py-1.5 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      patchHome(
                        'achievements',
                        achievements.filter((_, i) => i !== idx),
                      )
                    }
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <textarea
                rows={2}
                value={ach.description || ''}
                onChange={(e) => {
                  const next = [...achievements];
                  next[idx] = { ...next[idx], description: e.target.value };
                  patchHome('achievements', next);
                }}
                placeholder="Summary description"
                className="w-full border rounded-lg px-2.5 py-1.5 text-xs"
              />

              <div className="flex flex-wrap items-center gap-2">
                {ach.imageUrl && (
                  <img
                    src={resolveAssetUrl(ach.imageUrl)}
                    alt={ach.title}
                    className="h-10 w-16 object-cover rounded border"
                  />
                )}
                <input
                  type="text"
                  value={ach.imageUrl || ''}
                  onChange={(e) => {
                    const next = [...achievements];
                    next[idx] = { ...next[idx], imageUrl: e.target.value };
                    patchHome('achievements', next);
                  }}
                  placeholder="Image URL"
                  className="flex-1 border rounded-lg px-2.5 py-1.5 text-xs font-mono"
                />
                <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleAchievementImageUpload(idx, e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Development Works Collection (MongoDB Works) */}
      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
            Database Development Works (/works Collection — {works.length})
          </h4>
          <button
            type="button"
            onClick={() =>
              setNewWork((w) => ({
                ...w,
                title: 'आधुनिक संपर्क मार्ग एवं पेयजल विस्तार कार्य',
                category: 'सड़क एवं पेयजल',
                description:
                  'ग्रामीण व शहरी वार्डों को जोड़ने हेतु पक्की सड़क, स्ट्रीट लाइट और स्वच्छ पेयजल पाइपलाइन का लोकार्पण।',
              }))
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
          >
            <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Sample Work
          </button>
        </div>
        <form onSubmit={handleAddWork} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 bg-white p-3 rounded-lg border">
          <input
            type="text"
            placeholder="Work title *"
            value={newWork.title}
            onChange={(e) => setNewWork((w) => ({ ...w, title: e.target.value }))}
            className="sm:col-span-2 border rounded-lg px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            placeholder="Category (Roads, Water...)"
            value={newWork.category}
            onChange={(e) => setNewWork((w) => ({ ...w, category: e.target.value }))}
            className="border rounded-lg px-2.5 py-1.5 text-xs"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setNewWorkFile(e.target.files?.[0] || null)}
            className="text-[11px]"
          />
          <textarea
            rows={2}
            placeholder="Work description"
            value={newWork.description}
            onChange={(e) => setNewWork((w) => ({ ...w, description: e.target.value }))}
            className="sm:col-span-3 border rounded-lg px-2.5 py-1.5 text-xs"
          />
          <button
            type="submit"
            disabled={uploadingWork}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" /> {uploadingWork ? 'Adding...' : 'Add Work'}
          </button>
        </form>

        {works.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {works.map((w) => (
              <div key={w._id} className="p-2.5 bg-white rounded-lg border flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {w.images?.[0] && (
                    <img
                      src={resolveAssetUrl(w.images[0])}
                      alt={w.title}
                      className="h-12 w-16 rounded object-cover border shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{w.title}</p>
                    <p className="text-[10px] text-gray-500">{w.category}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteWork(w._id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 3: Welfare Schemes Full Editor */}
      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-blue-600" /> Citizen Welfare Schemes (/schemes &amp; /schemes/[id] — {schemes.length})
            </h4>
            <p className="text-[11px] text-gray-500">
              Full detail pages with Eligibility, Documents, Process Steps, Benefits &amp; Official URL.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => patchHome('schemes', generateStarterSchemes())}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold cursor-pointer hover:bg-purple-100"
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Add 5 Starter Schemes
            </button>
            <button
              type="button"
              onClick={() =>
                patchHome('schemes', [
                  ...schemes,
                  {
                    id: `scheme-${Date.now()}`,
                    title: '',
                    category: 'Social Welfare',
                    status: 'Ongoing',
                    imageUrl: '',
                    summary: '',
                    eligibility: [],
                    documents: [],
                    process: [],
                    benefitsAndFees: '',
                    officialUrl: 'https://',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Scheme
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {schemes.map((sch, idx) => (
            <div key={sch.id || idx} className="p-3.5 bg-white rounded-xl border border-gray-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={sch.title || ''}
                  onChange={(e) => {
                    const next = [...schemes];
                    next[idx] = { ...next[idx], title: e.target.value };
                    patchHome('schemes', next);
                  }}
                  placeholder="Scheme Title"
                  className="sm:col-span-2 border rounded-lg px-2.5 py-1.5 text-xs font-bold"
                />
                <input
                  type="text"
                  value={sch.category || ''}
                  onChange={(e) => {
                    const next = [...schemes];
                    next[idx] = { ...next[idx], category: e.target.value };
                    patchHome('schemes', next);
                  }}
                  placeholder="Category (Health, Education)"
                  className="border rounded-lg px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={sch.status || 'Ongoing'}
                    onChange={(e) => {
                      const next = [...schemes];
                      next[idx] = { ...next[idx], status: e.target.value };
                      patchHome('schemes', next);
                    }}
                    className="flex-1 border rounded-lg px-2 py-1.5 text-xs bg-white"
                  >
                    <option value="Ongoing">Ongoing</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      patchHome(
                        'schemes',
                        schemes.filter((_, i) => i !== idx),
                      )
                    }
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <textarea
                rows={2}
                value={sch.summary || ''}
                onChange={(e) => {
                  const next = [...schemes];
                  next[idx] = { ...next[idx], summary: e.target.value };
                  patchHome('schemes', next);
                }}
                placeholder="Scheme Summary"
                className="w-full border rounded-lg px-2.5 py-1.5 text-xs"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    Eligibility (1 point per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(sch.eligibility || []).join('\n')}
                    onChange={(e) => {
                      const next = [...schemes];
                      next[idx] = {
                        ...next[idx],
                        eligibility: e.target.value.split('\n').filter((x) => x.trim()),
                      };
                      patchHome('schemes', next);
                    }}
                    className="w-full border rounded-lg px-2 py-1 text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    Documents Required (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(sch.documents || []).join('\n')}
                    onChange={(e) => {
                      const next = [...schemes];
                      next[idx] = {
                        ...next[idx],
                        documents: e.target.value.split('\n').filter((x) => x.trim()),
                      };
                      patchHome('schemes', next);
                    }}
                    className="w-full border rounded-lg px-2 py-1 text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    Process Steps (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(sch.process || []).join('\n')}
                    onChange={(e) => {
                      const next = [...schemes];
                      next[idx] = {
                        ...next[idx],
                        process: e.target.value.split('\n').filter((x) => x.trim()),
                      };
                      patchHome('schemes', next);
                    }}
                    className="w-full border rounded-lg px-2 py-1 text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                <input
                  type="text"
                  value={sch.benefitsAndFees || ''}
                  onChange={(e) => {
                    const next = [...schemes];
                    next[idx] = { ...next[idx], benefitsAndFees: e.target.value };
                    patchHome('schemes', next);
                  }}
                  placeholder="Benefits & Fees details"
                  className="border rounded-lg px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  value={sch.officialUrl || ''}
                  onChange={(e) => {
                    const next = [...schemes];
                    next[idx] = { ...next[idx], officialUrl: e.target.value };
                    patchHome('schemes', next);
                  }}
                  placeholder="Official Portal URL (https://...)"
                  className="border rounded-lg px-2.5 py-1.5 text-xs font-mono"
                />
                <div className="flex items-center gap-2">
                  {sch.imageUrl && (
                    <img
                      src={resolveAssetUrl(sch.imageUrl)}
                      alt={sch.title}
                      className="h-9 w-12 rounded object-cover border shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    value={sch.imageUrl || ''}
                    onChange={(e) => {
                      const next = [...schemes];
                      next[idx] = { ...next[idx], imageUrl: e.target.value };
                      patchHome('schemes', next);
                    }}
                    placeholder="Image URL"
                    className="flex-1 border rounded-lg px-2 py-1.5 text-[11px] font-mono"
                  />
                  <label className="px-2 py-1.5 rounded bg-gray-100 hover:bg-gray-200 text-[11px] font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleSchemeImageUpload(idx, e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={onSaveConfig}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Schemes & Achievements'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
