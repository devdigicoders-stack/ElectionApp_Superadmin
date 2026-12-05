import React, { useState } from 'react';
import {
  Share2,
  Eye,
  EyeOff,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Clock,
  Shield,
  Lock,
  Trash2,
} from 'lucide-react';

export default function SocialMetaFields({
  value = {},
  onChange,
  onTestSync,
  syncing = false,
  syncResult = null,
}) {
  const [showToken, setShowToken] = useState(false);
  const [editingToken, setEditingToken] = useState(false);

  const safeVal = {
    enabled: Boolean(value?.enabled),
    graphVersion: value?.graphVersion || 'v27.0',
    facebookPageId: value?.facebookPageId || '',
    instagramBusinessId: value?.instagramBusinessId || '',
    metaAccessToken: value?.metaAccessToken || '',
    syncIntervalMs: value?.syncIntervalMs ?? 60000,
    accessTokenConfigured: Boolean(value?.accessTokenConfigured),
    tokenHint: value?.tokenHint || null,
    clearAccessToken: Boolean(value?.clearAccessToken),
  };

  const patch = (next) => {
    const merged = { ...safeVal, ...next };
    if (
      next.enabled === undefined &&
      !safeVal.enabled &&
      (next.facebookPageId || next.instagramBusinessId || next.metaAccessToken)
    ) {
      merged.enabled = true;
    }
    if (next.metaAccessToken && next.metaAccessToken.trim()) {
      merged.clearAccessToken = false;
    }
    onChange(merged);
  };

  const maskedTokenDisplay = `••••••••••••••••••••••••${
    safeVal.tokenHint ? safeVal.tokenHint.replace(/^\.+/, '') : 'SAVED'
  }`;

  return (
    <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-200/80 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
            <Share2 className="w-3.5 h-3.5" />
          </span>
          <div>
            <h5 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
              Social Media Feed (Meta Graph API)
            </h5>
            <p className="text-[11px] text-indigo-700/80">
              Facebook Page &amp; Instagram Business posts sirf isi tenant ki website par sync honge.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={safeVal.enabled}
            onChange={(e) => patch({ enabled: e.target.checked })}
            className="h-4 w-4 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-xs font-bold text-indigo-900">
            {safeVal.enabled ? 'Auto-Sync ON' : 'Disabled'}
          </span>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
            Facebook Page ID
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            placeholder="e.g. 1497857683412721"
            value={safeVal.facebookPageId}
            onChange={(e) => patch({ facebookPageId: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
            Instagram Business ID
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            placeholder="e.g. 17841437907719838"
            value={safeVal.instagramBusinessId}
            onChange={(e) => patch({ instagramBusinessId: e.target.value })}
          />
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
            Meta Page Access Token
          </label>
          {safeVal.accessTokenConfigured && !safeVal.clearAccessToken && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="w-3 h-3" />
              <span>
                Saved in DB ({safeVal.tokenHint || 'configured'})
              </span>
            </span>
          )}
        </div>

        {safeVal.accessTokenConfigured && !editingToken && !safeVal.clearAccessToken ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <input
                type="text"
                readOnly
                value={maskedTokenDisplay}
                className="w-full border border-emerald-300 rounded-lg pl-8 pr-3 py-2 text-xs font-mono bg-emerald-50/60 text-emerald-900 font-semibold outline-none"
              />
              <Lock className="w-3.5 h-3.5 text-emerald-600 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingToken(true);
                patch({ metaAccessToken: '', clearAccessToken: false });
              }}
              className="px-3 py-2 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-bold cursor-pointer"
            >
              Change Token
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingToken(false);
                patch({
                  metaAccessToken: '',
                  clearAccessToken: true,
                  accessTokenConfigured: false,
                  tokenHint: null,
                  enabled: false,
                });
              }}
              title="Remove saved token & clear feed"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type={showToken ? 'text' : 'password'}
                className="w-full border border-gray-300 rounded-lg pl-3 pr-10 py-2 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                placeholder="Paste Meta Page Access Token (EAA...)"
                value={safeVal.metaAccessToken}
                onChange={(e) => patch({ metaAccessToken: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowToken((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                title={showToken ? 'Hide token' : 'Show token'}
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {editingToken && (
              <button
                type="button"
                onClick={() => {
                  setEditingToken(false);
                  patch({ metaAccessToken: '', clearAccessToken: false });
                }}
                className="px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer shrink-0"
              >
                Keep Saved
              </button>
            )}
          </div>
        )}

        <p className="mt-1 text-[10px] text-gray-500 flex items-center gap-1">
          <Shield className="w-3 h-3 text-emerald-600 shrink-0" />
          <span>
            Token database mein AES-256 encrypted store hota hai aur public/website API par kabhi return nahi hota.
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
            Meta Graph Version
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            placeholder="v27.0"
            value={safeVal.graphVersion}
            onChange={(e) => patch({ graphVersion: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Clock className="w-3 h-3 text-indigo-600" />
            <span>Sync Interval (ms)</span>
          </label>
          <input
            type="number"
            min={15000}
            step={5000}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            value={safeVal.syncIntervalMs}
            onChange={(e) => patch({ syncIntervalMs: Number(e.target.value || 60000) })}
          />
        </div>
      </div>

      {onTestSync && (
        <div className="pt-2 border-t border-indigo-200/60 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={onTestSync}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing Meta Feed...' : 'Test & Sync Now'}</span>
          </button>

          {syncResult && (
            <div className="text-[11px] font-medium">
              {syncResult.errors?.length > 0 || syncResult.skipped ? (
                <span className="inline-flex items-center gap-1 text-rose-700">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{syncResult.reason || syncResult.errors.join(' | ')}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Synced FB: {syncResult.facebookCount ?? 0}, IG: {syncResult.instagramCount ?? 0}
                  </span>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
