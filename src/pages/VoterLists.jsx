import React, { useState, useEffect, useCallback } from 'react';
import { Upload, Search, Trash2, FileSpreadsheet, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import votersService from '../services/voters.service';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

function normalizeRowObject(raw) {
  const map = {};
  for (const [k, v] of Object.entries(raw || {})) {
    map[String(k).toLowerCase().replace(/\s+|_/g, '')] = v;
  }
  const pick = (keys) => {
    for (const k of keys) {
      if (map[k] !== undefined && map[k] !== null && String(map[k]).trim() !== '') {
        return String(map[k]).trim();
      }
    }
    return '';
  };

  const epicNumber = pick(['epicnumber', 'epic', 'epicno', 'voterid']).toUpperCase();
  const name = pick(['name', 'votername', 'fullname']);
  if (!epicNumber || !name) return null;

  const ageStr = pick(['age']);
  return {
    epicNumber,
    name,
    fatherOrHusbandName: pick(['fatherorhusbandname', 'fathername', 'husbandname', 'relativename', 'guardian']),
    age: ageStr ? Number(ageStr) || undefined : undefined,
    gender: pick(['gender', 'sex']),
    boothNumber: pick(['boothnumber', 'booth', 'boothno']),
    ward: pick(['ward', 'wardno', 'wardname']),
    mobile: pick(['mobile', 'phone', 'mobileno']),
    address: pick(['address', 'addr']),
  };
}

async function parseExcelFile(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) return [];
  const rawRows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
  const rows = rawRows.map(normalizeRowObject).filter(Boolean);
  if (rows.length === 0) {
    throw new Error('Excel sheet must include "epicNumber" and "name" columns.');
  }
  return rows;
}

async function parsePdfFile(file) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const rows = [];
  const seen = new Set();

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const textContent = await page.getTextContent();
    const linesText = textContent.items.map((it) => it.str).join(' ');

    // Match Indian Voter EPIC IDs (e.g. ABC1234567) and surrounding text
    const epicRegex = /\b([A-Z]{2,3}[0-9]{6,8})\b/g;
    let match;
    while ((match = epicRegex.exec(linesText)) !== null) {
      const epicNumber = match[1].toUpperCase();
      if (seen.has(epicNumber)) continue;
      seen.add(epicNumber);

      // Extract snippet after EPIC for name heuristic
      const after = linesText.slice(match.index + epicNumber.length, match.index + epicNumber.length + 80).trim();
      const nameMatch = after.match(/(?:Name\s*[:\-]?\s*)?([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\s.]{1,40})/i);
      const name = nameMatch ? nameMatch[1].trim() : `Voter ${epicNumber}`;

      rows.push({
        epicNumber,
        name,
        fatherOrHusbandName: '',
        boothNumber: '',
        ward: '',
        mobile: '',
        address: '',
      });
    }
  }

  if (rows.length === 0) {
    throw new Error('No EPIC numbers found in PDF. Ensure it is a text-based PDF (not a scanned image).');
  }
  return rows;
}

function parseCsvText(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitRow = (row) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, ''));
  const idx = (names) => headers.findIndex((h) => names.includes(h));

  const epicIdx = idx(['epicnumber', 'epic', 'epicno', 'voterid', 'epic_number']);
  const nameIdx = idx(['name', 'votername', 'fullname', 'voter_name']);
  const relIdx = idx(['fatherorhusbandname', 'fathername', 'husbandname', 'relativename', 'guardian']);
  const ageIdx = idx(['age']);
  const genderIdx = idx(['gender', 'sex']);
  const boothIdx = idx(['boothnumber', 'booth', 'boothno', 'booth_number']);
  const wardIdx = idx(['ward', 'wardno', 'wardname']);
  const mobileIdx = idx(['mobile', 'phone', 'mobileno']);
  const addrIdx = idx(['address', 'addr']);

  if (epicIdx === -1 || nameIdx === -1) {
    throw new Error('CSV must include "epicNumber" and "name" columns.');
  }

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitRow(lines[i]);
    const epicNumber = (cols[epicIdx] || '').trim().toUpperCase();
    const name = (cols[nameIdx] || '').trim();
    if (!epicNumber || !name) continue;
    rows.push({
      epicNumber,
      name,
      fatherOrHusbandName: relIdx !== -1 ? cols[relIdx] || '' : '',
      age: ageIdx !== -1 && cols[ageIdx] ? Number(cols[ageIdx]) || undefined : undefined,
      gender: genderIdx !== -1 ? cols[genderIdx] || '' : '',
      boothNumber: boothIdx !== -1 ? cols[boothIdx] || '' : '',
      ward: wardIdx !== -1 ? cols[wardIdx] || '' : '',
      mobile: mobileIdx !== -1 ? cols[mobileIdx] || '' : '',
      address: addrIdx !== -1 ? cols[addrIdx] || '' : '',
    });
  }
  return rows;
}

export default function VoterLists() {
  const [tenants, setTenants] = useState([]);
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [constituency, setConstituency] = useState('');
  const [replaceConstituency, setReplaceConstituency] = useState(false);
  const [parsedVoters, setParsedVoters] = useState([]);
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [voters, setVoters] = useState([]);
  const [constituencies, setConstituencies] = useState([]);
  const [filterConstituency, setFilterConstituency] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    votersService
      .getTenants()
      .then((res) => {
        const list = res?.items || res?.tenants || (Array.isArray(res) ? res : []);
        setTenants(list);
        if (list.length > 0) {
          setSelectedTenantId(list[0]._id || list[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const fetchVoters = useCallback(async () => {
    if (!selectedTenantId) return;
    setLoading(true);
    try {
      const res = await votersService.listForTenant(selectedTenantId, {
        search: search.trim() || undefined,
        constituency: filterConstituency || undefined,
        limit: 25,
      });
      setVoters(res?.items || []);
      setConstituencies(res?.constituencies || []);
      setTotal(res?.total || 0);
    } catch {
      setVoters([]);
    } finally {
      setLoading(false);
    }
  }, [selectedTenantId, search, filterConstituency]);

  useEffect(() => {
    const t = setTimeout(fetchVoters, 250);
    return () => clearTimeout(t);
  }, [fetchVoters]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFeedback(null);
    const lower = file.name.toLowerCase();

    try {
      let rows = [];
      if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
        rows = await parseExcelFile(file);
      } else if (lower.endsWith('.pdf')) {
        rows = await parsePdfFile(file);
      } else {
        const text = await file.text();
        rows = parseCsvText(text);
      }
      setParsedVoters(rows);
      setFeedback({ type: 'info', text: `${rows.length} voter records ready to upload.` });
    } catch (err) {
      setParsedVoters([]);
      setFeedback({ type: 'error', text: err.message || 'Failed to parse file' });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedTenantId || !constituency.trim() || parsedVoters.length === 0) {
      setFeedback({ type: 'error', text: 'Select tenant, enter constituency, and choose a valid CSV file.' });
      return;
    }
    setUploading(true);
    setFeedback(null);
    try {
      const res = await votersService.uploadForTenant(selectedTenantId, {
        constituency: constituency.trim(),
        replaceConstituency,
        voters: parsedVoters,
      });
      setFeedback({
        type: 'success',
        text: `Uploaded ${res.total} voters for ${res.constituency} (Inserted: ${res.inserted}, Updated: ${res.updated}).`,
      });
      setParsedVoters([]);
      setFileName('');
      fetchVoters();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.response?.data?.message || err.message || 'Upload failed',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteConstituency = async (constName) => {
    if (!selectedTenantId || !constName) return;
    if (!window.confirm(`Delete all voters in "${constName}" for this tenant?`)) return;
    try {
      await votersService.deleteConstituency(selectedTenantId, constName);
      setFilterConstituency('');
      fetchVoters();
    } catch {}
  };

  const downloadSampleCsv = () => {
    const sample = [
      'epicNumber,name,fatherOrHusbandName,age,gender,boothNumber,ward,mobile,address',
      'ABC1234567,Ramesh Kumar,Suresh Kumar,34,Male,102,Ward 5,9876543210,Aliganj Lucknow',
      'XYZ7654321,Sunita Devi,Mahesh Prasad,41,Female,102,Ward 5,9876500001,Aliganj Lucknow',
    ].join('\n');
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'voter_list_sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-[#072F2B]" />
            Voter List Management (SuperAdmin)
          </h1>
          <p className="text-sm text-gray-500">
            Upload constituency-wise voter lists for any tenant. Admins & Citizens can search them by EPIC number.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadSampleCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          Download Sample CSV
        </button>
      </div>

      {/* Upload Card */}
      <form onSubmit={handleUpload} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 shadow-xs">
        <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
          <Upload className="w-4 h-4 text-[#072F2B]" />
          Upload Constituency Voter List (CSV)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Select Tenant *</label>
            <select
              value={selectedTenantId}
              onChange={(e) => {
                setSelectedTenantId(e.target.value);
                setFilterConstituency('');
              }}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
            >
              {tenants.map((t) => (
                <option key={t._id || t.id} value={t._id || t.id}>
                  {t.name} ({t.slug})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Constituency Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Lucknow North"
              value={constituency}
              onChange={(e) => setConstituency(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Upload File (CSV / Excel / PDF) *</label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls,.pdf,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
              onChange={handleFileChange}
              className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#072F2B]/10 file:text-[#072F2B] cursor-pointer"
            />
            {fileName && <p className="text-xs text-gray-500 mt-1">{fileName}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={replaceConstituency}
              onChange={(e) => setReplaceConstituency(e.target.checked)}
              className="rounded border-gray-300"
            />
            Replace existing voter list for this constituency
          </label>

          <button
            type="submit"
            disabled={uploading || parsedVoters.length === 0}
            className="px-5 py-2.5 rounded-lg bg-[#072F2B] text-white text-sm font-semibold hover:bg-[#0B4640] disabled:opacity-50 cursor-pointer"
          >
            {uploading ? 'Uploading...' : `Upload ${parsedVoters.length || ''} Voters`}
          </button>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${
              feedback.type === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-blue-50 text-blue-700 border border-blue-200'
            }`}
          >
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{feedback.text}</span>
          </div>
        )}
      </form>

      {/* Tenant Voter Preview Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search EPIC, name, booth..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterConstituency}
              onChange={(e) => setFilterConstituency(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
            >
              <option value="">All Constituencies ({total})</option>
              {constituencies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {filterConstituency && (
              <button
                type="button"
                onClick={() => handleDeleteConstituency(filterConstituency)}
                className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 cursor-pointer"
                title="Delete Constituency Voters"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">Loading voters...</div>
        ) : voters.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">No voters uploaded for this tenant yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-left border-collapse text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-600 uppercase">
                  <th className="py-2.5 px-4">EPIC No.</th>
                  <th className="py-2.5 px-4">Name</th>
                  <th className="py-2.5 px-4">Constituency</th>
                  <th className="py-2.5 px-4">Booth / Ward</th>
                  <th className="py-2.5 px-4">Mobile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {voters.map((v) => (
                  <tr key={v._id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 font-mono font-bold text-[#072F2B]">{v.epicNumber}</td>
                    <td className="py-2.5 px-4 font-semibold text-gray-900">{v.name}</td>
                    <td className="py-2.5 px-4 text-gray-700">{v.constituency}</td>
                    <td className="py-2.5 px-4 text-gray-600">
                      Booth {v.boothNumber || 'N/A'} {v.ward ? `• ${v.ward}` : ''}
                    </td>
                    <td className="py-2.5 px-4 text-gray-600">{v.mobile || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
