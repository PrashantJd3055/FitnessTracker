import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Dumbbell,
  Activity,
  BarChart2,
  Moon,
  Heart,
  Scale,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  Trash2,
  Check,
  Copy,
  Search,
  Trophy,
  Download,
  Upload,
  RotateCcw,
  Sliders,
  Database,
  Flame,
  Calendar,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ReferenceLine
} from 'recharts';

// ============================================================================
// CONSTANTS & THEME TOKENS (Exact Video Match)
// ============================================================================
const STORAGE_KEY = 'fittrack_2027_v1_data';
const CARD = 'bg-[#0F141C]/95 backdrop-blur-md border border-[#1E2633] rounded-2xl';
const INPUT_CLS =
  'bg-[#080B10] border border-[#1E2633] rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 transition';

const SPLITS = [
  { id: 'Push', label: 'Push', sub: 'Chest • Shoulders • Tri...' },
  { id: 'Pull', label: 'Pull', sub: 'Back • Biceps • Rear D...' },
  { id: 'Legs', label: 'Legs', sub: 'Quads • Hams • Glutes' },
  { id: 'Upper Body', label: 'Upper Body', sub: 'Chest • Back • Arms' },
  { id: 'Lower Body', label: 'Lower Body', sub: 'Squat • Hinge • Core' },
  { id: 'Mix', label: 'Mix / Full Body', sub: 'Athletic • Conditioning' }
];

const EXERCISE_LIBRARY = [
  // Push
  { name: 'Barbell Bench Press', split: 'Push', primary: 'Chest', secondary: ['Shoulders', 'Arms'] },
  { name: 'Incline Dumbbell Press', split: 'Push', primary: 'Upper Chest', muscleGroup: 'Chest', secondary: ['Shoulders', 'Arms'] },
  { name: 'Overhead Press', split: 'Push', primary: 'Shoulders', secondary: ['Arms', 'Core'] },
  { name: 'Dumbbell Lateral Raise', split: 'Push', primary: 'Side Delts', muscleGroup: 'Shoulders', secondary: [] },
  { name: 'Cable Tricep Pushdown', split: 'Push', primary: 'Triceps', muscleGroup: 'Arms', secondary: [] },
  { name: 'Weighted Dips', split: 'Push', primary: 'Chest / Triceps', muscleGroup: 'Chest', secondary: ['Shoulders', 'Arms'] },
  { name: 'Cable Chest Fly', split: 'Push', primary: 'Chest', secondary: ['Shoulders'] },
  { name: 'Skull Crushers', split: 'Push', primary: 'Triceps', muscleGroup: 'Arms', secondary: [] },
  // Pull
  { name: 'Weighted Pull-Ups', split: 'Pull', primary: 'Lats', muscleGroup: 'Back', secondary: ['Arms', 'Core'] },
  { name: 'Barbell Bent-Over Row', split: 'Pull', primary: 'Mid Back', muscleGroup: 'Back', secondary: ['Arms', 'Hamstrings'] },
  { name: 'Seated Cable Row', split: 'Pull', primary: 'Mid Back', muscleGroup: 'Back', secondary: ['Arms'] },
  { name: 'Lat Pulldown', split: 'Pull', primary: 'Lats', muscleGroup: 'Back', secondary: ['Arms'] },
  { name: 'Face Pulls', split: 'Pull', primary: 'Rear Delts', muscleGroup: 'Shoulders', secondary: ['Back'] },
  { name: 'Incline Dumbbell Curl', split: 'Pull', primary: 'Biceps', muscleGroup: 'Arms', secondary: [] },
  { name: 'Hammer Curl', split: 'Pull', primary: 'Biceps / Forearms', muscleGroup: 'Arms', secondary: [] },
  // Legs
  { name: 'Barbell Back Squat', split: 'Legs', primary: 'Quads', secondary: ['Hamstrings', 'Core'] },
  { name: 'Romanian Deadlift', split: 'Legs', primary: 'Hamstrings', secondary: ['Back', 'Core'] },
  { name: 'Leg Press', split: 'Legs', primary: 'Quads', secondary: ['Hamstrings'] },
  { name: 'Walking Lunges', split: 'Legs', primary: 'Quads', secondary: ['Hamstrings', 'Core'] },
  { name: 'Leg Extension', split: 'Legs', primary: 'Quads', secondary: [] },
  { name: 'Seated Leg Curl', split: 'Legs', primary: 'Hamstrings', secondary: [] },
  { name: 'Standing Calf Raise', split: 'Legs', primary: 'Calves', muscleGroup: 'Quads', secondary: [] },
  // Lower Body
  { name: 'Bulgarian Split Squat', split: 'Lower Body', primary: 'Quads', secondary: ['Hamstrings', 'Core'] },
  { name: 'Hip Thrust', split: 'Lower Body', primary: 'Glutes', muscleGroup: 'Hamstrings', secondary: ['Core'] },
  { name: 'Lying Leg Curl', split: 'Lower Body', primary: 'Hamstrings', secondary: [] },
  // Mix / Core
  { name: 'Hanging Leg Raise', split: 'Mix', primary: 'Core', secondary: [] },
  { name: 'Cable Crunch', split: 'Mix', primary: 'Core', secondary: [] },
  { name: 'Ab Wheel Rollout', split: 'Mix', primary: 'Core', secondary: [] },
  { name: 'Farmers Carry', split: 'Mix', primary: 'Grip / Core', muscleGroup: 'Core', secondary: ['Back', 'Shoulders'] }
];

const MUSCLE_LANDMARKS = {
  Chest: { mv: 6, mev: 8, mavMax: 18, mrv: 24 },
  Back: { mv: 6, mev: 10, mavMax: 20, mrv: 26 },
  Quads: { mv: 6, mev: 8, mavMax: 18, mrv: 24 },
  Hamstrings: { mv: 4, mev: 6, mavMax: 14, mrv: 20 },
  Shoulders: { mv: 4, mev: 8, mavMax: 16, mrv: 22 },
  Arms: { mv: 4, mev: 6, mavMax: 14, mrv: 20 },
  Core: { mv: 2, mev: 4, mavMax: 12, mrv: 18 }
};

// ============================================================================
// DATE HELPERS
// ============================================================================
function toDateMs(isoDate) {
  if (!isoDate) return NaN;
  const parsed = Date.parse(`${isoDate}T00:00:00Z`);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function addDays(isoDate, delta) {
  const ms = toDateMs(isoDate);
  if (!Number.isFinite(ms)) return '2027-01-08';
  const d = new Date(ms + delta * 86400000);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const next = `${yyyy}-${mm}-${dd}`;
  if (next < '2027-01-01') return '2027-01-01';
  if (next > '2027-12-31') return '2027-12-31';
  return next;
}

function formatPillDate(isoDate) {
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatDisplayDate(isoDate) {
  const ms = toDateMs(isoDate);
  if (!Number.isFinite(ms)) return isoDate;
  return new Date(ms).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).toUpperCase();
}

function formatShortDate(isoDate) {
  const ms = toDateMs(isoDate);
  if (!Number.isFinite(ms)) return isoDate;
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

function generateAll2027Dates() {
  const list = [];
  let cur = '2027-01-01';
  for (let i = 0; i < 365; i++) {
    list.push(cur);
    cur = addDays(cur, 1);
  }
  return list;
}

const ALL_2027_DATES = generateAll2027Dates();

// ============================================================================
// DAY FACTORY & SEED DATA (Matches video metrics closely)
// ============================================================================
function createEmptyDay() {
  return {
    sleep: { total: '', rem: '', deep: '', hrv: '' },
    vitals: { systolic: '', diastolic: '', totalChol: '', ldl: '', hdl: '', triglycerides: '' },
    body: { weight: '', bodyFat: '', muscleMass: '' },
    proteinG: '',
    workout: { split: 'Push', notes: '', exercises: [] },
    cardio: { type: 'Treadmill Run', minutes: '', distance: '', calories: '' },
    cricket: { minutes: '', calories: '', intensity: 'High', notes: '' }
  };
}

function createSeedData() {
  const days = {};
  const setDay = (date, patch) => {
    const base = createEmptyDay();
    days[date] = {
      ...base,
      ...patch,
      sleep: { ...base.sleep, ...(patch.sleep || {}) },
      vitals: { ...base.vitals, ...(patch.vitals || {}) },
      body: { ...base.body, ...(patch.body || {}) },
      workout: { ...base.workout, ...(patch.workout || {}) },
      cardio: { ...base.cardio, ...(patch.cardio || {}) },
      cricket: { ...base.cricket, ...(patch.cricket || {}) }
    };
  };

  // Jan 1 Push Day A
  setDay('2027-01-01', {
    sleep: { total: 7.4, rem: 1.7, deep: 1.4, hrv: 61 },
    body: { weight: 78.4, bodyFat: 18.0, muscleMass: 41.8 },
    proteinG: 138,
    vitals: { systolic: 118, diastolic: 76, totalChol: 186, ldl: 108, hdl: 54, triglycerides: 120 },
    workout: {
      split: 'Push',
      notes: 'Push Day A — baseline opener',
      exercises: [
        {
          id: 'ex-101',
          name: 'Barbell Bench Press',
          sets: [
            { weight: 70, reps: 8, rpe: 8, completed: true },
            { weight: 70, reps: 8, rpe: 8.5, completed: true },
            { weight: 70, reps: 7, rpe: 9, completed: true }
          ]
        },
        {
          id: 'ex-102',
          name: 'Incline Dumbbell Press',
          sets: [
            { weight: 24, reps: 10, rpe: 8, completed: true },
            { weight: 24, reps: 10, rpe: 8.5, completed: true },
            { weight: 24, reps: 9, rpe: 9, completed: true }
          ]
        },
        {
          id: 'ex-103',
          name: 'Overhead Press',
          sets: [
            { weight: 40, reps: 8, rpe: 8, completed: true },
            { weight: 40, reps: 8, rpe: 8.5, completed: true }
          ]
        },
        {
          id: 'ex-104',
          name: 'Dumbbell Lateral Raise',
          sets: [
            { weight: 10, reps: 14, rpe: 8, completed: true },
            { weight: 10, reps: 12, rpe: 8.5, completed: true }
          ]
        }
      ]
    }
  });

  setDay('2027-01-02', {
    sleep: { total: 7.2, rem: 1.6, deep: 1.3, hrv: 59 },
    proteinG: 128,
    workout: {
      split: 'Pull',
      notes: 'Back focus',
      exercises: [
        {
          id: 'ex-201',
          name: 'Lat Pulldown',
          sets: [
            { weight: 55, reps: 12, rpe: 8, completed: true },
            { weight: 60, reps: 10, rpe: 8.5, completed: true },
            { weight: 65, reps: 8, rpe: 9, completed: true }
          ]
        },
        {
          id: 'ex-202',
          name: 'Seated Cable Row',
          sets: [
            { weight: 45, reps: 10, rpe: 8, completed: true },
            { weight: 50, reps: 8, rpe: 8.5, completed: true }
          ]
        }
      ]
    }
  });

  setDay('2027-01-03', {
    sleep: { total: 7.8, rem: 1.9, deep: 1.5, hrv: 66 },
    proteinG: 142,
    cricket: { minutes: 90, calories: 640, intensity: 'High', notes: 'Morning turf cricket — bowled 4 overs' }
  });

  setDay('2027-01-04', {
    sleep: { total: 6.9, rem: 1.4, deep: 1.2, hrv: 56 },
    proteinG: 135,
    workout: {
      split: 'Legs',
      notes: 'Quad focus',
      exercises: [
        {
          id: 'ex-301',
          name: 'Barbell Back Squat',
          sets: [
            { weight: 70, reps: 10, rpe: 7.5, completed: true },
            { weight: 80, reps: 8, rpe: 8.5, completed: true },
            { weight: 85, reps: 6, rpe: 9, completed: true }
          ]
        },
        {
          id: 'ex-302',
          name: 'Romanian Deadlift',
          sets: [
            { weight: 65, reps: 10, rpe: 8, completed: true },
            { weight: 70, reps: 8, rpe: 8.5, completed: true }
          ]
        }
      ]
    }
  });

  setDay('2027-01-05', {
    sleep: { total: 7.6, rem: 1.8, deep: 1.4, hrv: 64 },
    proteinG: 124,
    cardio: { type: 'Zone 2 Run', minutes: 35, distance: 5.2, calories: 380 }
  });

  setDay('2027-01-06', {
    sleep: { total: 7.3, rem: 1.6, deep: 1.3, hrv: 62 },
    proteinG: 140,
    workout: {
      split: 'Upper Body',
      notes: 'Balanced upper session',
      exercises: [
        {
          id: 'ex-401',
          name: 'Overhead Press',
          sets: [
            { weight: 40, reps: 8, rpe: 8, completed: true },
            { weight: 40, reps: 8, rpe: 8.5, completed: true }
          ]
        },
        {
          id: 'ex-402',
          name: 'Lat Pulldown',
          sets: [
            { weight: 60, reps: 10, rpe: 8, completed: true },
            { weight: 62.5, reps: 9, rpe: 8.5, completed: true }
          ]
        }
      ]
    }
  });

  setDay('2027-01-07', {
    sleep: { total: 7.9, rem: 1.9, deep: 1.6, hrv: 68 },
    body: { weight: 77.9, bodyFat: '', muscleMass: '' },
    proteinG: 132,
    cardio: { type: 'Incline Walk', minutes: 30, distance: 2.5, calories: 220 }
  });

  // Default Landing Day: 2027-01-08 (Push Day B — compares vs Jan 1 Push Day A!)
  setDay('2027-01-08', {
    sleep: { total: 7.6, rem: 1.8, deep: 1.5, hrv: 67 },
    body: { weight: 77.5, bodyFat: 17.6, muscleMass: 42.1 },
    proteinG: 136,
    vitals: { systolic: 118, diastolic: 76, totalChol: '', ldl: '', hdl: '', triglycerides: '' },
    workout: {
      split: 'Push',
      notes: 'Push Day B — crisp progressive overload',
      exercises: [
        {
          id: 'ex-501',
          name: 'Barbell Bench Press',
          sets: [
            { weight: 72.5, reps: 8, rpe: 8, completed: true },
            { weight: 72.5, reps: 8, rpe: 8.5, completed: true },
            { weight: 72.5, reps: 8, rpe: 9, completed: true }
          ]
        },
        {
          id: 'ex-502',
          name: 'Incline Dumbbell Press',
          sets: [
            { weight: 26, reps: 10, rpe: 8, completed: true },
            { weight: 26, reps: 10, rpe: 8.5, completed: true },
            { weight: 26, reps: 9, rpe: 9, completed: true }
          ]
        },
        {
          id: 'ex-503',
          name: 'Overhead Press',
          sets: [
            { weight: 42.5, reps: 8, rpe: 8, completed: true },
            { weight: 42.5, reps: 8, rpe: 8.5, completed: true }
          ]
        },
        {
          id: 'ex-504',
          name: 'Dumbbell Lateral Raise',
          sets: [
            { weight: 10, reps: 15, rpe: 8, completed: true },
            { weight: 10, reps: 13, rpe: 8.5, completed: true }
          ]
        }
      ]
    }
  });

  setDay('2027-01-10', {
    sleep: { total: 7.5, rem: 1.7, deep: 1.4, hrv: 65 },
    proteinG: 145,
    cricket: { minutes: 105, calories: 720, intensity: 'High', notes: 'Sunday Turf Cricket match' }
  });

  setDay('2027-01-14', {
    sleep: { total: 7.8, rem: 1.9, deep: 1.5, hrv: 69 },
    body: { weight: 77.1, bodyFat: 17.5, muscleMass: 42.2 },
    proteinG: 148,
    cardio: { type: 'Outdoor Run', minutes: 40, distance: 6.1, calories: 440 }
  });

  setDay('2027-01-21', {
    sleep: { total: 7.9, rem: 1.9, deep: 1.6, hrv: 70 },
    body: { weight: 76.7, bodyFat: '', muscleMass: '' },
    proteinG: 137,
    vitals: { systolic: 116, diastolic: 74, totalChol: 178, ldl: 98, hdl: 57, triglycerides: 108 }
  });

  return { days, proteinTargetG: 135, targetWeightKg: 68 };
}

// ============================================================================
// SAFE STORAGE
// ============================================================================
function loadFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedData();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.days) return createSeedData();
    return parsed;
  } catch {
    return createSeedData();
  }
}

function saveToStorage(payload) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota/privacy failures
  }
}

// ============================================================================
// PURE READ-ONLY ANALYTICS ENGINES (All 4 Preserved)
// ============================================================================
const normalizeEx = (name = '') => String(name).trim().toLowerCase().replace(/\s+/g, ' ');

function lookupExerciseMeta(name) {
  const key = normalizeEx(name);
  const found = EXERCISE_LIBRARY.find((e) => normalizeEx(e.name) === key);
  if (found) {
    return {
      label: found.primary,
      group: found.muscleGroup || found.primary,
      secondary: found.secondary || []
    };
  }
  if (key.includes('press') || key.includes('fly') || key.includes('dip')) {
    return { label: 'Chest', group: 'Chest', secondary: ['Shoulders', 'Arms'] };
  }
  if (key.includes('row') || key.includes('pulldown') || key.includes('pull-up')) {
    return { label: 'Back', group: 'Back', secondary: ['Arms'] };
  }
  if (key.includes('squat') || key.includes('leg ext') || key.includes('lunge')) {
    return { label: 'Quads', group: 'Quads', secondary: ['Hamstrings'] };
  }
  if (key.includes('deadlift') || key.includes('leg curl') || key.includes('thrust')) {
    return { label: 'Hamstrings', group: 'Hamstrings', secondary: ['Back'] };
  }
  if (key.includes('lateral') || key.includes('delt') || key.includes('face pull')) {
    return { label: 'Shoulders', group: 'Shoulders', secondary: [] };
  }
  if (key.includes('curl') || key.includes('tricep') || key.includes('pushdown')) {
    return { label: 'Arms', group: 'Arms', secondary: [] };
  }
  return { label: 'Core', group: 'Core', secondary: [] };
}

function epley1RM(weight, reps) {
  const w = Number(weight);
  const r = Number(reps);
  if (!Number.isFinite(w) || !Number.isFinite(r) || w <= 0 || r <= 0) return 0;
  return w * (1 + r / 30);
}

// 1. Direct (1.0) + Indirect (0.5) hard sets vs MV/MEV/MAV/MRV
function computeMuscleSets(daysMap = {}, options = {}) {
  const { endDate = '2027-01-08', windowDays = 7 } = options;
  const endMs = toDateMs(endDate);
  const startMs = Number.isFinite(endMs) ? endMs - (windowDays - 1) * 86400000 : -Infinity;
  const scale = Math.max(1, windowDays / 7);

  const buckets = {};
  Object.keys(MUSCLE_LANDMARKS).forEach((m) => {
    const lm = MUSCLE_LANDMARKS[m];
    buckets[m] = {
      muscle: m,
      directSets: 0,
      indirectSets: 0,
      effectiveSets: 0,
      mv: +(lm.mv * scale).toFixed(1),
      mev: +(lm.mev * scale).toFixed(1),
      mavMax: +(lm.mavMax * scale).toFixed(1),
      mrv: +(lm.mrv * scale).toFixed(1),
      status: 'under-mev'
    };
  });

  Object.entries(daysMap || {}).forEach(([date, d]) => {
    const ms = toDateMs(date);
    if (!Number.isFinite(ms) || ms < startMs || (Number.isFinite(endMs) && ms > endMs)) return;
    const exercises = d?.workout?.exercises || [];
    exercises.forEach((ex) => {
      const done = (ex?.sets || []).filter(
        (s) => s?.completed !== false && Number(s?.reps) > 0 && Number(s?.weight) >= 0
      ).length;
      if (done === 0) return;
      const { group, secondary } = lookupExerciseMeta(ex?.name);
      if (buckets[group]) buckets[group].directSets += done;
      (secondary || []).forEach((sec) => {
        if (buckets[sec]) buckets[sec].indirectSets += done * 0.5;
      });
    });
  });

  return Object.values(buckets).map((b) => {
    const eff = +(b.directSets + b.indirectSets).toFixed(1);
    let status = 'optimal';
    if (eff < b.mev) status = 'under-mev';
    else if (eff > b.mrv) status = 'above-mrv';
    else if (eff > b.mavMax) status = 'high-mav';
    return { ...b, effectiveSets: eff, status };
  });
}

// 2. Strength progression via Epley e1RM + relative strength (e1RM / bodyweight)
function computeE1RMSeries(daysMap = {}, exerciseName = 'Barbell Bench Press', fallbackBW = 77.5) {
  const targetKey = normalizeEx(exerciseName);
  const weightEntries = Object.entries(daysMap || {})
    .map(([date, d]) => ({ date, ms: toDateMs(date), bw: Number(d?.body?.weight) }))
    .filter((x) => Number.isFinite(x.ms) && Number.isFinite(x.bw) && x.bw > 0)
    .sort((a, b) => a.ms - b.ms);

  const bwAt = (ms) => {
    let val = fallbackBW;
    for (const w of weightEntries) {
      if (w.ms <= ms) val = w.bw;
      else break;
    }
    return val;
  };

  const dates = Object.keys(daysMap || {}).sort();
  const series = [];
  let allTimePR = 0;

  dates.forEach((date) => {
    const ms = toDateMs(date);
    const exercises = daysMap?.[date]?.workout?.exercises || [];
    exercises.forEach((ex) => {
      if (normalizeEx(ex?.name) !== targetKey) return;
      let best = 0;
      (ex?.sets || []).forEach((s) => {
        const score = epley1RM(s?.weight, s?.reps);
        if (score > best) best = score;
      });
      if (best > 0) {
        allTimePR = Math.max(allTimePR, best);
        const bw = bwAt(ms);
        series.push({
          date,
          label: formatShortDate(date),
          e1rm: +best.toFixed(1),
          relativeStrength: +(best / bw).toFixed(2)
        });
      }
    });
  });

  const first = series[0];
  const last = series[series.length - 1];
  const totalGainPct =
    first && last && first.e1rm > 0 ? +(((last.e1rm - first.e1rm) / first.e1rm) * 100).toFixed(1) : 0;

  return {
    series,
    latestE1RM: last ? last.e1rm : null,
    latestRel: last ? last.relativeStrength : null,
    allTimePR: allTimePR > 0 ? +allTimePR.toFixed(1) : null,
    totalGainPct
  };
}

// 3. Smoothed weight trend + 90D / 180D / 365D estimated trajectories
function projectRecompTrend(daysMap = {}, targetWeightKg = 68) {
  const raw = Object.entries(daysMap || {})
    .map(([date, d]) => ({
      date,
      label: formatShortDate(date),
      ms: toDateMs(date),
      weight: Number(d?.body?.weight)
    }))
    .filter((p) => Number.isFinite(p.ms) && Number.isFinite(p.weight) && p.weight > 0)
    .sort((a, b) => a.ms - b.ms);

  if (raw.length === 0) {
    return { points: [], latestWeight: null, weeklySlopeKg: 0, projections: [] };
  }

  const smoothed = raw.map((pt, idx) => {
    const slice = raw.slice(Math.max(0, idx - 2), idx + 1);
    const avg = slice.reduce((acc, x) => acc + x.weight, 0) / slice.length;
    return { ...pt, smoothed: +avg.toFixed(2) };
  });

  const t0 = smoothed[0].ms;
  const xs = smoothed.map((p) => (p.ms - t0) / (7 * 86400000));
  const ys = smoothed.map((p) => p.smoothed);
  let weeklySlopeKg = 0;

  if (xs.length >= 2) {
    const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
    const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
    const num = xs.reduce((acc, x, i) => acc + (x - meanX) * (ys[i] - meanY), 0);
    const den = xs.reduce((acc, x) => acc + (x - meanX) ** 2, 0);
    weeklySlopeKg = den > 0 ? num / den : 0;
  }

  const latest = smoothed[smoothed.length - 1];
  const projections = [
    { label: '90D', days: 90 },
    { label: '180D', days: 180 },
    { label: '365D', days: 365 }
  ].map(({ label, days }) => {
    const est = +(latest.smoothed + weeklySlopeKg * (days / 7)).toFixed(1);
    const delta = +(est - targetWeightKg).toFixed(1);
    return { label, est, delta, target: targetWeightKg };
  });

  return {
    points: smoothed,
    latestWeight: latest.smoothed,
    weeklySlopeKg: +weeklySlopeKg.toFixed(2),
    projections
  };
}

// 4. Recovery-adjusted verdict ("How you're doing")
function computeRecoveryVerdict(daysMap = {}, endDate = '2027-01-08') {
  const endMs = toDateMs(endDate);
  const startMs = Number.isFinite(endMs) ? endMs - 6 * 86400000 : -Infinity;
  const sleeps = [];
  const hrvs = [];
  let cricketCount = 0;
  let highBP = false;

  Object.entries(daysMap || {}).forEach(([date, d]) => {
    const ms = toDateMs(date);
    if (!Number.isFinite(ms) || ms < startMs || (Number.isFinite(endMs) && ms > endMs)) return;
    const s = Number(d?.sleep?.total);
    const h = Number(d?.sleep?.hrv);
    if (Number.isFinite(s) && s > 0) sleeps.push(s);
    if (Number.isFinite(h) && h > 0) hrvs.push(h);
    if (Number(d?.cricket?.minutes) > 0) cricketCount += 1;
    if (Number(d?.vitals?.systolic) >= 140 || Number(d?.vitals?.diastolic) >= 90) highBP = true;
  });

  const avg = (arr) => (arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : null);
  const avgSleep = avg(sleeps);
  const avgHrv = avg(hrvs);
  const muscles = computeMuscleSets(daysMap, { endDate, windowDays: 7 });
  const overMRV = muscles.filter((m) => m.status === 'above-mrv').length;
  const underMEV = muscles.filter((m) => m.status === 'under-mev').length;

  let headline = 'On Track';
  let pillCls = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
  let action = 'Solid recovery balance — keep hitting progressive overload within MAV.';

  if (highBP) {
    headline = 'Vitals Check';
    pillCls = 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    action = 'Elevated BP logged recently. Retake reading at rest and cap max-effort sets.';
  } else if (overMRV >= 2 || (avgSleep !== null && avgSleep < 6.5 && cricketCount >= 2)) {
    headline = 'Fatigue Risk';
    pillCls = 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    action = 'Trim 2–3 sets on overloaded muscles or take a light recovery walk after cricket.';
  } else if (underMEV >= 4) {
    headline = 'Under-Dosed';
    pillCls = 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
    action = 'Key muscles are below MEV—add 1–2 direct working sets this week.';
  }

  return { headline, pillCls, action, avgSleep, avgHrv, overMRV, underMEV, cricketCount };
}

function getBPBadge(sys, dia) {
  const s = Number(sys);
  const d = Number(dia);
  if (!s || !d) return { label: 'BP: Not Logged', cls: 'bg-slate-900 text-slate-400 border-[#1E2633]' };
  if (s < 120 && d < 80) return { label: 'BP: Optimal', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' };
  if (s < 130 && d < 80) return { label: 'BP: Elevated', cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35' };
  if (s < 140 || d < 90) return { label: 'BP: Stage 1', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35' };
  return { label: 'BP: Stage 2', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/35' };
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  const initialRef = useRef(null);
  if (initialRef.current === null) {
    initialRef.current = loadFromStorage();
  }

  const [store, setStore] = useState(initialRef.current);
  const [selectedDate, setSelectedDate] = useState('2027-01-08');
  const [activeTab, setActiveTab] = useState('workout'); // 'workout' | 'dashboard' | 'recovery' | 'body' | 'data'
  const [sessionMode, setSessionMode] = useState('gym'); // 'gym' | 'cardio' | 'cricket'
  const [dashboardChart, setDashboardChart] = useState('muscles'); // 'muscles' | 'strength' | 'weight' | 'sleep'
  const [muscleWindow, setMuscleWindow] = useState(7);
  const [anchorLift, setAnchorLift] = useState('Barbell Bench Press');
  const [showMoreInsights, setShowMoreInsights] = useState(false);
  const [showLibrary, setShowLibrary] = useState(true);
  const [showRpe, setShowRpe] = useState(false);
  const [libSearch, setLibSearch] = useState('');
  const [onlyCurrentSplit, setOnlyCurrentSplit] = useState(true);
  const [customExName, setCustomExName] = useState('');
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  const daysMap = store?.days || {};
  const proteinTargetG = Number(store?.proteinTargetG) > 0 ? Number(store.proteinTargetG) : 135;
  const targetWeightKg = Number(store?.targetWeightKg) > 0 ? Number(store.targetWeightKg) : 68;
  const day = daysMap[selectedDate] || createEmptyDay();
  const activeSplit = day?.workout?.split || 'Push';
  const activeSplitLabel = activeSplit === 'Mix' ? 'Mix' : activeSplit;

  useEffect(() => {
    saveToStorage(store);
  }, [store]);

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const updateDaySection = (section, patch) => {
    setStore((prev) => {
      const prevDays = prev?.days || {};
      const existing = prevDays[selectedDate] || createEmptyDay();
      return {
        ...prev,
        days: {
          ...prevDays,
          [selectedDate]: {
            ...existing,
            [section]: { ...(existing[section] || {}), ...patch }
          }
        }
      };
    });
  };

  const updateDayField = (field, value) => {
    setStore((prev) => {
      const prevDays = prev?.days || {};
      const existing = prevDays[selectedDate] || createEmptyDay();
      return {
        ...prev,
        days: {
          ...prevDays,
          [selectedDate]: {
            ...existing,
            [field]: value
          }
        }
      };
    });
  };

  const updateMeta = (key, value) => {
    setStore((prev) => ({ ...prev, [key]: value }));
  };

  // Previous session of same split
  const prevSameSplit = useMemo(() => {
    const candidates = Object.keys(daysMap)
      .filter((d) => d < selectedDate)
      .sort()
      .reverse();
    for (const d of candidates) {
      const w = daysMap[d]?.workout;
      if (w?.split === activeSplit && (w?.exercises || []).length > 0) {
        return { date: d, workout: w };
      }
    }
    return null;
  }, [daysMap, selectedDate, activeSplit]);

  const prevExLookup = useMemo(() => {
    const map = {};
    (prevSameSplit?.workout?.exercises || []).forEach((ex) => {
      map[normalizeEx(ex?.name)] = ex;
    });
    return map;
  }, [prevSameSplit]);

  // Workout actions
  const handleSelectSplit = (split) => {
    updateDaySection('workout', { split });
  };

  const handleLoadLastSplit = () => {
    if (!prevSameSplit) {
      showToast(`No earlier ${activeSplitLabel} session found`);
      return;
    }
    const cloned = (prevSameSplit.workout.exercises || []).map((ex, i) => ({
      id: `ex-${Date.now()}-${i}`,
      name: ex.name,
      sets: (ex.sets || []).map((s) => ({
        weight: s.weight ?? '',
        reps: s.reps ?? '',
        rpe: s.rpe ?? '',
        completed: true
      }))
    }));
    updateDaySection('workout', { exercises: cloned });
    showToast(`Loaded ${activeSplitLabel} from ${formatShortDate(prevSameSplit.date)}`);
  };

  const handleAddExercise = (name) => {
    const trimmed = String(name || '').trim();
    if (!trimmed) return;
    const prevEx = prevExLookup[normalizeEx(trimmed)];
    const initialSets = prevEx?.sets?.length
      ? prevEx.sets.map((s) => ({ weight: s.weight, reps: s.reps, rpe: s.rpe || '', completed: true }))
      : [
          { weight: 20, reps: 10, rpe: '', completed: true },
          { weight: 20, reps: 10, rpe: '', completed: true }
        ];
    const next = [
      ...(day?.workout?.exercises || []),
      { id: `ex-${Date.now()}`, name: trimmed, sets: initialSets }
    ];
    updateDaySection('workout', { exercises: next });
    setCustomExName('');
    showToast(`Added ${trimmed}`);
  };

  const handleRemoveExercise = (exId) => {
    const next = (day?.workout?.exercises || []).filter((e) => e.id !== exId);
    updateDaySection('workout', { exercises: next });
  };

  const handleUpdateSet = (exId, setIdx, patch) => {
    const next = (day?.workout?.exercises || []).map((ex) => {
      if (ex.id !== exId) return ex;
      const sets = (ex.sets || []).map((s, idx) => (idx === setIdx ? { ...s, ...patch } : s));
      return { ...ex, sets };
    });
    updateDaySection('workout', { exercises: next });
  };

  const handleAddSet = (exId, copyLast = false) => {
    const next = (day?.workout?.exercises || []).map((ex) => {
      if (ex.id !== exId) return ex;
      const curSets = ex.sets || [];
      const last = curSets[curSets.length - 1];
      const newSet =
        copyLast && last
          ? { weight: last.weight, reps: last.reps, rpe: last.rpe || '', completed: true }
          : { weight: last?.weight ?? 20, reps: last?.reps ?? 10, rpe: '', completed: true };
      return { ...ex, sets: [...curSets, newSet] };
    });
    updateDaySection('workout', { exercises: next });
  };

  const handleRemoveSet = (exId, setIdx) => {
    const next = (day?.workout?.exercises || []).map((ex) => {
      if (ex.id !== exId) return ex;
      return { ...ex, sets: (ex.sets || []).filter((_, i) => i !== setIdx) };
    });
    updateDaySection('workout', { exercises: next });
  };

  const handleCopyPrevExercise = (exId, exName) => {
    const prevEx = prevExLookup[normalizeEx(exName)];
    if (!prevEx?.sets?.length) {
      showToast('No previous sets');
      return;
    }
    const next = (day?.workout?.exercises || []).map((ex) => {
      if (ex.id !== exId) return ex;
      return {
        ...ex,
        sets: prevEx.sets.map((s) => ({
          weight: s.weight,
          reps: s.reps,
          rpe: s.rpe || '',
          completed: true
        }))
      };
    });
    updateDaySection('workout', { exercises: next });
    showToast(`Copied sets from ${formatShortDate(prevSameSplit?.date)}`);
  };

  // Current vs Prev session comparison summary (exact video layout)
  const sessionSummary = useMemo(() => {
    const curExercises = day?.workout?.exercises || [];
    let hardSets = 0;
    let totalReps = 0;
    let upCount = 0;
    let sameCount = 0;
    let downCount = 0;
    let bestAnchor = 0;

    curExercises.forEach((ex) => {
      const sets = ex.sets || [];
      const curTop = Math.max(0, ...sets.map((s) => epley1RM(s.weight, s.reps)));
      if (curTop > bestAnchor) bestAnchor = curTop;

      sets.forEach((s) => {
        if (s.completed !== false && Number(s.reps) > 0) {
          hardSets += 1;
          totalReps += Number(s.reps) || 0;
        }
      });

      const prevEx = prevExLookup[normalizeEx(ex.name)];
      if (prevEx) {
        const prevTop = Math.max(0, ...(prevEx.sets || []).map((s) => epley1RM(s.weight, s.reps)));
        if (curTop > prevTop + 0.2) upCount += 1;
        else if (curTop < prevTop - 0.2) downCount += 1;
        else sameCount += 1;
      }
    });

    const prevSets = (prevSameSplit?.workout?.exercises || []).reduce(
      (acc, ex) => acc + (ex.sets || []).filter((s) => s.completed !== false && Number(s.reps) > 0).length,
      0
    );

    const bw = Number(day?.body?.weight) || 77.5;
    const relRatio = bestAnchor > 0 ? (bestAnchor / bw).toFixed(2) : '—';

    return {
      hardSets,
      totalReps,
      exerciseCount: curExercises.length,
      setDelta: hardSets - prevSets,
      bestAnchor: Math.round(bestAnchor),
      relRatio,
      upCount,
      sameCount,
      downCount
    };
  }, [day?.workout?.exercises, day?.body?.weight, prevSameSplit, prevExLookup]);

  // Analytics memoizations
  const muscleLedger = useMemo(
    () => computeMuscleSets(daysMap, { endDate: selectedDate, windowDays: muscleWindow }),
    [daysMap, selectedDate, muscleWindow]
  );

  const weeklyMuscleSummary = useMemo(
    () => computeMuscleSets(daysMap, { endDate: selectedDate, windowDays: 7 }),
    [daysMap, selectedDate]
  );

  const totalWeeklyDirectSets = useMemo(
    () => weeklyMuscleSummary.reduce((acc, m) => acc + m.directSets, 0),
    [weeklyMuscleSummary]
  );

  const e1rmData = useMemo(
    () => computeE1RMSeries(daysMap, anchorLift, 77.5),
    [daysMap, anchorLift]
  );

  const weightTrend = useMemo(
    () => projectRecompTrend(daysMap, targetWeightKg),
    [daysMap, targetWeightKg]
  );

  const recoveryVerdict = useMemo(
    () => computeRecoveryVerdict(daysMap, selectedDate),
    [daysMap, selectedDate]
  );

  const proteinStats = useMemo(() => {
    const val = Number(day?.proteinG);
    const logged = Number.isFinite(val) && val > 0 ? val : 0;
    const pct = Math.min(100, Math.round((logged / proteinTargetG) * 100));
    const inBand = logged >= 130;

    const endMs = toDateMs(selectedDate);
    const startMs = Number.isFinite(endMs) ? endMs - 6 * 86400000 : -Infinity;
    const vals = [];
    Object.entries(daysMap).forEach(([dt, d]) => {
      const ms = toDateMs(dt);
      if (!Number.isFinite(ms) || ms < startMs || (Number.isFinite(endMs) && ms > endMs)) return;
      const g = Number(d?.proteinG);
      if (Number.isFinite(g) && g > 0) vals.push(g);
    });
    const avg7d = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
    return { logged, pct, inBand, avg7d };
  }, [day?.proteinG, proteinTargetG, daysMap, selectedDate]);

  const sleepSeries = useMemo(() => {
    return Object.keys(daysMap)
      .sort()
      .map((dt) => {
        const total = Number(daysMap[dt]?.sleep?.total) || 0;
        const rem = Number(daysMap[dt]?.sleep?.rem) || 0;
        const deep = Number(daysMap[dt]?.sleep?.deep) || 0;
        const light = Math.max(0, +(total - rem - deep).toFixed(1));
        return { date: dt, label: formatShortDate(dt), deep, rem, light, total };
      })
      .filter((x) => x.total > 0);
  }, [daysMap]);

  const activitySplitData = useMemo(() => {
    let gym = 0;
    let cardio = 0;
    let cricket = 0;
    Object.values(daysMap).forEach((d) => {
      if ((d?.workout?.exercises || []).length > 0) gym += 1;
      if (Number(d?.cardio?.minutes) > 0) cardio += 1;
      if (Number(d?.cricket?.minutes) > 0) cricket += 1;
    });
    return [
      { name: 'Gym', value: gym, color: '#10B981' },
      { name: 'Cardio', value: cardio, color: '#8B5CF6' },
      { name: 'Turf Cricket', value: cricket, color: '#F59E0B' }
    ].filter((x) => x.value > 0);
  }, [daysMap]);

  const filteredLibrary = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    return EXERCISE_LIBRARY.filter((item) => {
      const splitMatch = !onlyCurrentSplit || item.split === activeSplit || (activeSplit === 'Upper Body' && (item.split === 'Push' || item.split === 'Pull'));
      const queryMatch = !q || item.name.toLowerCase().includes(q) || item.primary.toLowerCase().includes(q);
      return splitMatch && queryMatch;
    });
  }, [libSearch, onlyCurrentSplit, activeSplit]);

  // Export / Import
  const handleExportJSON = () => {
    try {
      const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fittrack-2027-backup-${selectedDate}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('JSON backup exported');
    } catch {
      showToast('Export failed');
    }
  };

  const handleExportCSV = () => {
    try {
      const header = 'date,split,hard_sets,sleep_hrs,hrv,protein_g,weight_kg,body_fat_pct,muscle_mass_pct,cardio_min,cricket_min,bp_sys,bp_dia\n';
      const rows = Object.keys(daysMap)
        .sort()
        .map((dt) => {
          const d = daysMap[dt] || {};
          const hs = (d?.workout?.exercises || []).reduce((acc, ex) => acc + (ex.sets || []).length, 0);
          return [
            dt, d?.workout?.split || '', hs, d?.sleep?.total ?? '', d?.sleep?.hrv ?? '',
            d?.proteinG ?? '', d?.body?.weight ?? '', d?.body?.bodyFat ?? '', d?.body?.muscleMass ?? '',
            d?.cardio?.minutes ?? '', d?.cricket?.minutes ?? '', d?.vitals?.systolic ?? '', d?.vitals?.diastolic ?? ''
          ].join(',');
        })
        .join('\n');
      const blob = new Blob([header + rows], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fittrack-2027-export-${selectedDate}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('CSV exported');
    } catch {
      showToast('CSV export failed');
    }
  };

  const handleImportJSON = (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (parsed && typeof parsed === 'object' && parsed.days) {
          setStore(parsed);
          showToast('JSON backup restored');
        } else {
          showToast('Invalid JSON format');
        }
      } catch {
        showToast('Could not parse JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDemo = () => {
    setStore(createSeedData());
    setSelectedDate('2027-01-08');
    showToast('Loaded Jan 2027 demo data');
  };

  const handleClearAll = () => {
    setStore({ days: {}, proteinTargetG: 135, targetWeightKg: 68 });
    showToast('All 2027 data cleared');
  };

  // Sleep stage numbers
  const totalSleepNum = Number(day?.sleep?.total) || 0;
  const remSleepNum = Number(day?.sleep?.rem) || 0;
  const deepSleepNum = Number(day?.sleep?.deep) || 0;
  const lightSleepNum = Math.max(0, +(totalSleepNum - remSleepNum - deepSleepNum).toFixed(1));
  const bpBadge = getBPBadge(day?.vitals?.systolic, day?.vitals?.diastolic);

  return (
    <div className="min-h-screen bg-[#080B10] text-slate-100 font-sans antialiased selection:bg-emerald-500/30">
      <style>{`
        @keyframes ftFadeSlide {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ft-enter {
          animation: ftFadeSlide 240ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#141B26] border border-emerald-500/40 text-emerald-300 text-xs font-medium px-4 py-2 rounded-xl shadow-2xl">
          {toast}
        </div>
      )}

      {/* Top Sticky Header (Exact Video Match) */}
      <header className="sticky top-0 z-30 bg-[#080B10]/95 backdrop-blur-xl border-b border-[#1E2633]">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-slate-50 tracking-tight">FitTrack</span>
              <span className="text-sm font-medium text-slate-400 tabular-nums">2027</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-0.5" />
            </div>
          </div>

          <div className="flex items-center gap-1 bg-[#0F141C] border border-[#1E2633] rounded-full px-2 py-1">
            <button
              onClick={() => setSelectedDate(addDays(selectedDate, -1))}
              className="p-1 text-slate-400 hover:text-slate-100 transition"
              title="Previous day"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-medium text-slate-200 tabular-nums px-1">
              {formatPillDate(selectedDate)}
            </span>
            <button
              onClick={() => setSelectedDate(addDays(selectedDate, 1))}
              className="p-1 text-slate-400 hover:text-slate-100 transition"
              title="Next day"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Mobile-First Container */}
      <main className="max-w-lg mx-auto px-4 pt-4 pb-24">
        {/* ================================================================= */}
        {/* TAB 1: WORKOUT                                                    */}
        {/* ================================================================= */}
        {activeTab === 'workout' && (
          <div key="tab-workout" className="space-y-4 ft-enter">
            <div className="space-y-1">
              <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5 tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {formatDisplayDate(selectedDate)}
              </p>
              <h1 className="text-xl font-semibold text-slate-50 tracking-tight">Training Session</h1>
            </div>

            {/* Session Mode Segmented Control */}
            <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#0F141C] border border-[#1E2633] gap-1">
              {[
                { id: 'gym', label: 'Gym Weights', icon: Dumbbell },
                { id: 'cardio', label: 'Cardio / Run', icon: Activity },
                { id: 'cricket', label: 'Turf Cricket', icon: Flame }
              ].map((m) => {
                const Icon = m.icon;
                const active = sessionMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSessionMode(m.id)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-[11px] font-medium transition ${
                      active
                        ? 'bg-[#17202B] text-slate-50 border border-[#2B374B]'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span className="truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {sessionMode === 'gym' && (
              <div className="space-y-4">
                {/* Workout Split Card (2x3 Grid) */}
                <div className={`${CARD} p-4 space-y-3`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <h2 className="text-sm font-semibold text-slate-50">Workout Split</h2>
                    </div>
                    <p className="text-xs text-slate-400">
                      Filter exercises &amp; auto-compare against your last {activeSplitLabel} session.
                    </p>
                  </div>

                  <button
                    onClick={handleLoadLastSplit}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#16202B] hover:bg-[#1E2B3B] border border-[#263547] text-xs font-medium text-slate-100 transition active:scale-[0.98]"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-300" />
                    Load Last {activeSplitLabel}
                    {prevSameSplit ? ` (${formatShortDate(prevSameSplit.date)})` : ''}
                  </button>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {SPLITS.map((sp) => {
                      const active = activeSplit === sp.id;
                      return (
                        <button
                          key={sp.id}
                          onClick={() => handleSelectSplit(sp.id)}
                          className={`text-left p-3 rounded-xl border transition active:scale-[0.98] ${
                            active
                              ? 'bg-[#121D26] border-emerald-500/45'
                              : 'bg-[#080B10]/80 border-[#1E2633] hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                active ? 'bg-cyan-400' : 'bg-slate-600'
                              }`}
                            />
                            <span className="text-xs font-semibold text-slate-100">{sp.label}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-1 truncate">{sp.sub}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2x2 Comparison Summary Card */}
                <div className={`${CARD} p-4 space-y-4`}>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                        Hard Sets Completed
                      </p>
                      <p className="text-2xl font-semibold text-slate-50 tabular-nums">
                        {sessionSummary.hardSets}{' '}
                        <span className="text-xs font-normal text-slate-500">sets</span>
                      </p>
                      <p className={`text-[11px] font-medium tabular-nums ${sessionSummary.setDelta >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {sessionSummary.setDelta >= 0 ? '↗ +' : '↘ '}
                        {sessionSummary.setDelta} sets {prevSameSplit ? `vs ${formatShortDate(prevSameSplit.date)}` : ''}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                        Anchor e1RM Momentum
                      </p>
                      <p className="text-2xl font-semibold text-slate-50 tabular-nums">
                        {sessionSummary.bestAnchor || '—'}{' '}
                        <span className="text-xs font-normal text-slate-500">kg</span>
                      </p>
                      <p className="text-[11px] text-slate-400 tabular-nums">
                        {sessionSummary.relRatio}× BW • {sessionSummary.exerciseCount} exercises
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                        Sets &amp; Reps
                      </p>
                      <p className="text-xl font-semibold text-slate-50 tabular-nums">
                        {sessionSummary.hardSets}{' '}
                        <span className="text-xs font-normal text-slate-500">sets</span>
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {sessionSummary.totalReps} total reps • {sessionSummary.exerciseCount} exercises
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                        Progression Status
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-semibold tabular-nums">
                          {sessionSummary.upCount} Up
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-[#2B374B] text-slate-300 text-[10px] font-semibold tabular-nums">
                          {sessionSummary.sameCount} Same
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-semibold tabular-nums">
                          {sessionSummary.downCount} Down
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1E2633] flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                      Controls
                    </span>
                    <button
                      onClick={() => setShowRpe((v) => !v)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
                        showRpe
                          ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                          : 'bg-[#141B24] border-[#263244] text-slate-300 hover:text-slate-100'
                      }`}
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      {showRpe ? 'Hide RPE' : 'Show RPE'}
                    </button>
                  </div>
                </div>

                {/* Exercise Cards */}
                <div className="space-y-4">
                  {(day?.workout?.exercises || []).map((ex) => {
                    const meta = lookupExerciseMeta(ex.name);
                    const prevEx = prevExLookup[normalizeEx(ex.name)];
                    const curVol = Math.round(
                      (ex.sets || []).reduce((acc, s) => acc + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0)
                    );
                    const prevVol = Math.round(
                      (prevEx?.sets || []).reduce((acc, s) => acc + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0)
                    );
                    const volDelta = curVol - prevVol;
                    const curBest = Math.round(Math.max(0, ...(ex.sets || []).map((s) => epley1RM(s.weight, s.reps))));
                    const prevBest = Math.round(Math.max(0, ...(prevEx?.sets || []).map((s) => epley1RM(s.weight, s.reps))));
                    const isPR = prevBest > 0 && curBest > prevBest;

                    return (
                      <div key={ex.id} className={`${CARD} p-4 space-y-3`}>
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-50">{ex.name}</h3>
                            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-[#2B374B] text-[10px] font-medium text-slate-300">
                              {meta.label}
                            </span>
                            {isPR && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-semibold">
                                <Trophy className="w-3 h-3" /> NEW PR
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 tabular-nums">
                            Volume: <span className="text-slate-200">{curVol} kg</span> • Est. 1RM:{' '}
                            <span className="text-slate-200">{curBest} kg</span>
                            {prevEx && (
                              <span className={`ml-1.5 font-medium ${volDelta >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                ({volDelta >= 0 ? '+' : ''}
                                {volDelta} kg)
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {prevEx && (
                            <button
                              onClick={() => handleCopyPrevExercise(ex.id, ex.name)}
                              className="px-3 py-1.5 rounded-xl bg-[#141B24] hover:bg-[#1C2532] border border-[#263244] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition"
                            >
                              <Copy className="w-3 h-3" /> Copy Prev
                            </button>
                          )}
                          <button
                            onClick={() => handleRemoveExercise(ex.id)}
                            className="p-2 rounded-xl bg-[#141B24] hover:bg-rose-500/15 border border-[#263244] hover:border-rose-500/35 text-slate-400 hover:text-rose-300 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Last Session Strip */}
                        {prevEx && (
                          <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-xl bg-[#080B10] border border-[#1E2633] text-[11px]">
                            <span className="text-slate-500 mr-1">
                              Last ({formatShortDate(prevSameSplit?.date)}):
                            </span>
                            {(prevEx.sets || []).map((ps, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-md bg-[#121923] border border-[#1E2633] text-slate-300 tabular-nums"
                              >
                                {ps.weight}kg × {ps.reps}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Scroll-safe Set Table */}
                        <div className="overflow-x-auto -mx-1 px-1">
                          <table className="w-full min-w-[390px] text-xs">
                            <thead>
                              <tr className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-[#1E2633]">
                                <th className="py-1.5 text-left font-medium w-8">Set</th>
                                <th className="py-1.5 text-left font-medium w-16">Prev</th>
                                <th className="py-1.5 text-center font-medium">Weight (kg)</th>
                                <th className="py-1.5 text-center font-medium">Reps</th>
                                {showRpe && <th className="py-1.5 text-center font-medium w-14">RPE</th>}
                                <th className="py-1.5 text-center font-medium w-10">Done</th>
                                <th className="py-1.5 w-6"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1E2633]/60">
                              {(ex.sets || []).map((s, idx) => {
                                const ps = prevEx?.sets?.[idx];
                                return (
                                  <tr key={idx}>
                                    <td className="py-2 text-slate-400 tabular-nums">{idx + 1}</td>
                                    <td className="py-2 text-slate-500 tabular-nums">
                                      {ps ? `${ps.weight}×${ps.reps}` : '—'}
                                    </td>
                                    <td className="py-2">
                                      <div className="flex items-center justify-center gap-1 bg-[#080B10] border border-[#1E2633] rounded-xl px-1 py-0.5 w-fit mx-auto">
                                        <button
                                          onClick={() =>
                                            handleUpdateSet(ex.id, idx, {
                                              weight: Math.max(0, +(Number(s.weight || 0) - 2.5).toFixed(1))
                                            })
                                          }
                                          className="p-1 text-slate-400 hover:text-slate-100"
                                        >
                                          <Minus className="w-3 h-3" />
                                        </button>
                                        <input
                                          type="number"
                                          step="2.5"
                                          value={s.weight}
                                          onChange={(e) => handleUpdateSet(ex.id, idx, { weight: e.target.value })}
                                          className="w-11 bg-transparent text-center text-slate-100 font-medium tabular-nums focus:outline-none"
                                        />
                                        <button
                                          onClick={() =>
                                            handleUpdateSet(ex.id, idx, {
                                              weight: +(Number(s.weight || 0) + 2.5).toFixed(1)
                                            })
                                          }
                                          className="p-1 text-slate-400 hover:text-slate-100"
                                        >
                                          <Plus className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </td>
                                    <td className="py-2">
                                      <div className="flex items-center justify-center gap-1 bg-[#080B10] border border-[#1E2633] rounded-xl px-1 py-0.5 w-fit mx-auto">
                                        <button
                                          onClick={() =>
                                            handleUpdateSet(ex.id, idx, {
                                              reps: Math.max(0, Number(s.reps || 0) - 1)
                                            })
                                          }
                                          className="p-1 text-slate-400 hover:text-slate-100"
                                        >
                                          <Minus className="w-3 h-3" />
                                        </button>
                                        <input
                                          type="number"
                                          value={s.reps}
                                          onChange={(e) => handleUpdateSet(ex.id, idx, { reps: e.target.value })}
                                          className="w-9 bg-transparent text-center text-slate-100 font-medium tabular-nums focus:outline-none"
                                        />
                                        <button
                                          onClick={() =>
                                            handleUpdateSet(ex.id, idx, {
                                              reps: Number(s.reps || 0) + 1
                                            })
                                          }
                                          className="p-1 text-slate-400 hover:text-slate-100"
                                        >
                                          <Plus className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </td>
                                    {showRpe && (
                                      <td className="py-2 text-center">
                                        <input
                                          type="number"
                                          step="0.5"
                                          value={s.rpe ?? ''}
                                          onChange={(e) => handleUpdateSet(ex.id, idx, { rpe: e.target.value })}
                                          placeholder="8"
                                          className="w-11 bg-[#080B10] border border-[#1E2633] rounded-lg py-1 text-center text-cyan-300 tabular-nums focus:outline-none"
                                        />
                                      </td>
                                    )}
                                    <td className="py-2 text-center">
                                      <button
                                        onClick={() => handleUpdateSet(ex.id, idx, { completed: !s.completed })}
                                        className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center transition ${
                                          s.completed
                                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                                            : 'bg-[#080B10] border-[#1E2633] text-slate-500'
                                        }`}
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                    <td className="py-2 text-right">
                                      <button
                                        onClick={() => handleRemoveSet(ex.id, idx)}
                                        className="text-slate-600 hover:text-rose-400 px-1"
                                      >
                                        ×
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            onClick={() => handleAddSet(ex.id, false)}
                            className="px-3 py-1.5 rounded-xl bg-[#141B24] hover:bg-[#1C2532] border border-[#263244] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition"
                          >
                            <Plus className="w-3 h-3" /> Add Set
                          </button>
                          <button
                            onClick={() => handleAddSet(ex.id, true)}
                            className="px-3 py-1.5 rounded-xl bg-[#141B24] hover:bg-[#1C2532] border border-[#263244] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition"
                          >
                            <Copy className="w-3 h-3" /> Copy Last Set
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Collapsible Exercise Library */}
                <div className={`${CARD} overflow-hidden`}>
                  <button
                    onClick={() => setShowLibrary((v) => !v)}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-900/40 transition"
                  >
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-semibold text-slate-50">Exercise Library</span>
                      <span className="text-[11px] text-slate-500">
                        ({filteredLibrary.length} {activeSplitLabel} exercises)
                      </span>
                    </div>
                    {showLibrary ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </button>

                  {showLibrary && (
                    <div className="px-4 pb-4 space-y-3 border-t border-[#1E2633] pt-3">
                      <input
                        type="text"
                        value={libSearch}
                        onChange={(e) => setLibSearch(e.target.value)}
                        placeholder="Search exercises or muscle..."
                        className={`${INPUT_CLS} w-full py-2 text-xs`}
                      />
                      <button
                        onClick={() => setOnlyCurrentSplit((v) => !v)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium border transition ${
                          onlyCurrentSplit
                            ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                            : 'bg-[#080B10] border-[#1E2633] text-slate-400'
                        }`}
                      >
                        {onlyCurrentSplit ? `Only ${activeSplitLabel}` : 'Showing All Splits'}
                      </button>

                      <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                        {filteredLibrary.map((item) => (
                          <button
                            key={item.name}
                            onClick={() => handleAddExercise(item.name)}
                            className="w-full px-3 py-2.5 rounded-xl bg-[#080B10] hover:bg-[#141B24] border border-[#1E2633] flex items-center justify-between text-left transition active:scale-[0.99]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Plus className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="text-xs font-medium text-slate-200 truncate">{item.name}</span>
                            </div>
                            <span className="text-[10px] text-slate-500 shrink-0 ml-2">{item.primary}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#1E2633]">
                        <input
                          type="text"
                          value={customExName}
                          onChange={(e) => setCustomExName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddExercise(customExName)}
                          placeholder="Add custom exercise name..."
                          className={`${INPUT_CLS} flex-1 py-2 text-xs`}
                        />
                        <button
                          onClick={() => handleAddExercise(customExName)}
                          className="px-3.5 py-2 rounded-xl bg-[#16202B] hover:bg-[#1E2B3B] border border-[#263547] text-xs font-medium text-emerald-300 transition"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {sessionMode === 'cardio' && (
              <div className={`${CARD} p-4 space-y-3`}>
                <h3 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-violet-400" />
                  Cardio / Run Log
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 text-xs text-slate-400 col-span-2">
                    Type
                    <select
                      value={day?.cardio?.type || 'Treadmill Run'}
                      onChange={(e) => updateDaySection('cardio', { type: e.target.value })}
                      className={`${INPUT_CLS} w-full`}
                    >
                      <option>Treadmill Run</option>
                      <option>Zone 2 Run</option>
                      <option>Outdoor Run</option>
                      <option>Incline Walk</option>
                      <option>Home HIIT</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs text-slate-400">
                    Minutes
                    <input
                      type="number"
                      value={day?.cardio?.minutes ?? ''}
                      onChange={(e) => updateDaySection('cardio', { minutes: e.target.value })}
                      className={`${INPUT_CLS} w-full tabular-nums`}
                    />
                  </label>
                  <label className="space-y-1 text-xs text-slate-400">
                    Distance (km)
                    <input
                      type="number"
                      step="0.1"
                      value={day?.cardio?.distance ?? ''}
                      onChange={(e) => updateDaySection('cardio', { distance: e.target.value })}
                      className={`${INPUT_CLS} w-full tabular-nums`}
                    />
                  </label>
                </div>
              </div>
            )}

            {sessionMode === 'cricket' && (
              <div className={`${CARD} p-4 space-y-3`}>
                <h3 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Turf Cricket Log
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 text-xs text-slate-400">
                    Minutes
                    <input
                      type="number"
                      value={day?.cricket?.minutes ?? ''}
                      onChange={(e) => updateDaySection('cricket', { minutes: e.target.value })}
                      className={`${INPUT_CLS} w-full tabular-nums`}
                    />
                  </label>
                  <label className="space-y-1 text-xs text-slate-400">
                    Calories
                    <input
                      type="number"
                      value={day?.cricket?.calories ?? ''}
                      onChange={(e) => updateDaySection('cricket', { calories: e.target.value })}
                      className={`${INPUT_CLS} w-full tabular-nums`}
                    />
                  </label>
                  <label className="space-y-1 text-xs text-slate-400 col-span-2">
                    Notes
                    <input
                      type="text"
                      value={day?.cricket?.notes ?? ''}
                      onChange={(e) => updateDaySection('cricket', { notes: e.target.value })}
                      placeholder="Overs bowled, sprint load..."
                      className={`${INPUT_CLS} w-full`}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: DASHBOARD                                                  */}
        {/* ================================================================= */}
        {activeTab === 'dashboard' && (
          <div key="tab-dashboard" className="space-y-4 ft-enter">
            {/* 2x2 KPI Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`${CARD} p-4 space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    Recovery Verdict
                  </span>
                  <Heart className="w-4 h-4 text-cyan-400" />
                </div>
                <p className="text-lg font-semibold text-slate-50 leading-tight">
                  {recoveryVerdict.headline}
                </p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  Sleep {recoveryVerdict.avgSleep ?? '—'}h • HRV {recoveryVerdict.avgHrv ?? '—'} ms
                </p>
              </div>

              <div className={`${CARD} p-4 space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                    Current Weight
                  </span>
                  <TrendingDown className="w-4 h-4 text-violet-400" />
                </div>
                <p className="text-lg font-semibold text-slate-50 tabular-nums">
                  {weightTrend.latestWeight ? `${weightTrend.latestWeight} kg` : '—'}
                </p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  Slope: {weightTrend.weeklySlopeKg >= 0 ? '+' : ''}
                  {weightTrend.weeklySlopeKg} kg/wk
                </p>
              </div>

              <div className={`${CARD} p-4 space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Hard Sets (7d)
                  </span>
                  <Activity className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-lg font-semibold text-slate-50 tabular-nums">
                  {totalWeeklyDirectSets}
                </p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {recoveryVerdict.underMEV} under MEV • {recoveryVerdict.overMRV} over MRV
                </p>
              </div>

              <div className={`${CARD} p-4 space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    e1RM Momentum
                  </span>
                  <Trophy className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-lg font-semibold text-slate-50 tabular-nums">
                  {e1rmData.latestE1RM ? `${e1rmData.latestE1RM} kg` : '—'}
                </p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {e1rmData.totalGainPct >= 0 ? '+' : ''}
                  {e1rmData.totalGainPct}% • {e1rmData.latestRel ? `${e1rmData.latestRel}× BW` : '—'}
                </p>
              </div>
            </div>

            {/* Compact Recovery Verdict Strip + Protein 7d Pill */}
            <div className={`${CARD} p-4 space-y-2`}>
              <div className="flex items-start justify-between gap-3">
                <span className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold shrink-0 ${recoveryVerdict.pillCls}`}>
                  {recoveryVerdict.headline}
                </span>
                <p className="text-xs text-slate-300 leading-relaxed flex-1">{recoveryVerdict.action}</p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                  EST. 7D WINDOW ENDING {formatShortDate(selectedDate).toUpperCase()}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#080B10] border border-[#1E2633] text-[10px] font-medium text-slate-300 tabular-nums">
                  Protein 7d: <span className={proteinStats.avg7d >= 130 ? 'text-emerald-400' : 'text-slate-100'}>{proteinStats.avg7d ?? '—'}g</span>
                </span>
              </div>
            </div>

            {/* Performance Insights Card */}
            <div className={`${CARD} p-4 space-y-4`}>
              <div>
                <h2 className="text-base font-semibold text-slate-50">Performance Insights</h2>
                <p className="text-xs text-slate-400">Focus on one high-signal metric at a time.</p>
              </div>

              {/* 2x2 Segmented Pill Tabs */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#080B10] border border-[#1E2633] gap-1">
                {[
                  { id: 'muscles', label: 'Muscle Sets', dot: 'bg-emerald-400' },
                  { id: 'strength', label: 'Strength e1RM', dot: 'bg-amber-400' },
                  { id: 'weight', label: 'Weight & Trend', dot: 'bg-violet-400' },
                  { id: 'sleep', label: 'Sleep & HRV', dot: 'bg-cyan-400' }
                ].map((tab) => {
                  const active = dashboardChart === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setDashboardChart(tab.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition ${
                        active
                          ? 'bg-[#17202B] text-slate-50 border border-[#2B374B]'
                          : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${active ? tab.dot : 'bg-slate-600'}`} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              <div key={dashboardChart} className="ft-enter">
                {dashboardChart === 'muscles' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-slate-400">
                        Direct = 1.0, secondary = 0.5 vs MEV / MAV / MRV.
                      </p>
                      <div className="inline-flex p-0.5 rounded-lg bg-[#080B10] border border-[#1E2633] shrink-0">
                        {[7, 28].map((w) => (
                          <button
                            key={w}
                            onClick={() => setMuscleWindow(w)}
                            className={`px-2 py-1 rounded-md text-[10px] font-medium transition ${
                              muscleWindow === w ? 'bg-[#17202B] text-emerald-300' : 'text-slate-500'
                            }`}
                          >
                            {w === 7 ? '7d' : '28d'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      {muscleLedger.map((m) => {
                        const pct = Math.min(100, Math.round((m.effectiveSets / m.mrv) * 100));
                        const badgeText =
                          m.status === 'optimal'
                            ? 'Optimal'
                            : m.status === 'above-mrv'
                            ? 'Over MRV'
                            : 'Under-dosed';
                        const badgeCls =
                          m.status === 'optimal'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                            : m.status === 'above-mrv'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                            : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
                        const barCls =
                          m.status === 'optimal'
                            ? 'bg-emerald-400'
                            : m.status === 'above-mrv'
                            ? 'bg-amber-400'
                            : 'bg-cyan-400';

                        return (
                          <div key={m.muscle} className="space-y-1">
                            <div className="flex items-center justify-between text-xs gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-200">{m.muscle}</span>
                                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${badgeCls}`}>
                                  {badgeText}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-400 tabular-nums">
                                <span className="text-slate-100 font-medium">{m.effectiveSets}</span> sets · MEV {m.mev}–{m.mavMax}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-[#080B10] border border-[#1E2633] overflow-hidden">
                              <div className={`h-full rounded-full ${barCls} transition-all duration-300`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {dashboardChart === 'strength' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        All-time PR: <span className="text-amber-300 font-semibold">{e1rmData.allTimePR ?? '—'} kg</span>
                      </span>
                      <span className="text-slate-400">
                        Relative: <span className="text-slate-100 font-semibold">{e1rmData.latestRel ? `${e1rmData.latestRel}× BW` : '—'}</span>
                      </span>
                    </div>
                    <select
                      value={anchorLift}
                      onChange={(e) => setAnchorLift(e.target.value)}
                      className={`${INPUT_CLS} w-full text-xs`}
                    >
                      <option>Barbell Bench Press</option>
                      <option>Incline Dumbbell Press</option>
                      <option>Overhead Press</option>
                      <option>Lat Pulldown</option>
                      <option>Barbell Back Squat</option>
                      <option>Romanian Deadlift</option>
                    </select>
                    <div className="h-[220px] min-w-0 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={e1rmData.series} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1E2633" vertical={false} />
                          <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis domain={['auto', 'auto']} tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{ background: '#0F141C', border: '1px solid #1E2633', borderRadius: 12, fontSize: 12 }} />
                          <Line type="monotone" dataKey="e1rm" name="e1RM (kg)" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 4, fill: '#F59E0B' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {dashboardChart === 'weight' && (
                  <div className="space-y-3">
                    <div className="h-[220px] min-w-0 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={weightTrend.points} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1E2633" vertical={false} />
                          <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis domain={['auto', 'auto']} tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{ background: '#0F141C', border: '1px solid #1E2633', borderRadius: 12, fontSize: 12 }} />
                          <ReferenceLine y={targetWeightKg} stroke="#10B981" strokeDasharray="4 4" />
                          <Line type="monotone" dataKey="smoothed" name="Trend (kg)" stroke="#A855F7" strokeWidth={2.5} dot={{ r: 3, fill: '#A855F7' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {weightTrend.projections.map((p) => (
                        <div key={p.label} className="bg-[#080B10] border border-[#1E2633] rounded-xl p-2.5 text-center">
                          <p className="text-[9px] uppercase tracking-wider text-slate-500">{p.label} EST. TREND</p>
                          <p className="text-base font-semibold text-slate-100 tabular-nums mt-0.5">{p.est} kg</p>
                          <p className="text-[10px] text-slate-500 tabular-nums">
                            {p.delta >= 0 ? `+${p.delta}` : p.delta} vs {p.target} kg
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {dashboardChart === 'sleep' && (
                  <div className="h-[240px] min-w-0 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={sleepSeries} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E2633" vertical={false} />
                        <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: '#0F141C', border: '1px solid #1E2633', borderRadius: 12, fontSize: 12 }} />
                        <Bar dataKey="deep" name="Deep (h)" stackId="a" fill="#06B6D4" />
                        <Bar dataKey="rem" name="REM (h)" stackId="a" fill="#8B5CF6" />
                        <Bar dataKey="light" name="Light (h)" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Collapsible Explore More Insights */}
            <div className={`${CARD} overflow-hidden`}>
              <button
                onClick={() => setShowMoreInsights((v) => !v)}
                className="w-full p-4 flex items-center justify-between hover:bg-slate-900/40 transition"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-8 h-8 rounded-xl bg-[#141B24] border border-[#263244] flex items-center justify-center text-slate-300">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-50">Explore More Insights</p>
                    <p className="text-[11px] text-slate-400">365 day 2027 consistency heatmap &amp; activity split</p>
                  </div>
                </div>
                {showMoreInsights ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {showMoreInsights && (
                <div className="px-4 pb-4 space-y-4 border-t border-[#1E2633] pt-4">
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                      2027 Consistency Heatmap
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {ALL_2027_DATES.map((dt) => {
                        const d = daysMap[dt];
                        const hasGym = (d?.workout?.exercises || []).length > 0;
                        const hasCardio = Number(d?.cardio?.minutes) > 0;
                        const hasCricket = Number(d?.cricket?.minutes) > 0;
                        const cls = hasGym
                          ? 'bg-emerald-500/80'
                          : hasCricket
                          ? 'bg-amber-500/80'
                          : hasCardio
                          ? 'bg-cyan-500/80'
                          : 'bg-[#171F2A]';
                        return (
                          <button
                            key={dt}
                            title={dt}
                            onClick={() => {
                              setSelectedDate(dt);
                              setActiveTab('workout');
                            }}
                            className={`w-2.5 h-2.5 rounded-[2px] ${cls} ${dt === selectedDate ? 'ring-1 ring-white' : ''}`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                      Activity Split
                    </p>
                    <div className="h-[180px] min-w-0 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={activitySplitData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={4}>
                            {activitySplitData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: '#0F141C', border: '1px solid #1E2633', borderRadius: 12, fontSize: 12 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: RECOVERY                                                   */}
        {/* ================================================================= */}
        {activeTab === 'recovery' && (
          <div key="tab-recovery" className="space-y-4 ft-enter">
            {/* Morning Sleep & Fitbit Air HRV */}
            <div className={`${CARD} p-4 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Morning Sleep &amp; Fitbit Air HRV
                </h2>
                <span className="text-xs text-slate-500">{formatShortDate(selectedDate)}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs text-slate-400">
                  Total Sleep (hrs)
                  <input
                    type="number"
                    step="0.1"
                    value={day?.sleep?.total ?? ''}
                    onChange={(e) => updateDaySection('sleep', { total: e.target.value })}
                    placeholder="7.6"
                    className={`${INPUT_CLS} w-full tabular-nums`}
                  />
                </label>
                <label className="space-y-1 text-xs text-slate-400">
                  Fitbit Air HRV (ms)
                  <input
                    type="number"
                    value={day?.sleep?.hrv ?? ''}
                    onChange={(e) => updateDaySection('sleep', { hrv: e.target.value })}
                    placeholder="67"
                    className={`${INPUT_CLS} w-full tabular-nums`}
                  />
                </label>
                <label className="space-y-1 text-xs text-slate-400">
                  REM Sleep (hrs)
                  <input
                    type="number"
                    step="0.1"
                    value={day?.sleep?.rem ?? ''}
                    onChange={(e) => updateDaySection('sleep', { rem: e.target.value })}
                    placeholder="1.8"
                    className={`${INPUT_CLS} w-full tabular-nums`}
                  />
                </label>
                <label className="space-y-1 text-xs text-slate-400">
                  Deep Sleep (hrs)
                  <input
                    type="number"
                    step="0.1"
                    value={day?.sleep?.deep ?? ''}
                    onChange={(e) => updateDaySection('sleep', { deep: e.target.value })}
                    placeholder="1.5"
                    className={`${INPUT_CLS} w-full tabular-nums`}
                  />
                </label>
              </div>

              {totalSleepNum > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>Deep {deepSleepNum}h</span>
                    <span>REM {remSleepNum}h</span>
                    <span>Light (auto) {lightSleepNum}h</span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden flex bg-[#080B10] border border-[#1E2633]">
                    <div className="bg-cyan-400" style={{ width: `${(deepSleepNum / totalSleepNum) * 100}%` }} />
                    <div className="bg-violet-500" style={{ width: `${(remSleepNum / totalSleepNum) * 100}%` }} />
                    <div className="bg-emerald-500/80" style={{ width: `${(lightSleepNum / totalSleepNum) * 100}%` }} />
                  </div>
                </div>
              )}
            </div>

            {/* Simple Daily Protein Goal Card (NO calorie/meal tracking) */}
            <div className={`${CARD} p-4 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${proteinStats.inBand ? 'bg-emerald-400' : 'bg-cyan-400'}`} />
                    Daily Protein Goal
                  </h2>
                  <p className="text-[11px] text-slate-500">Target band 130–140g • No meal tracking</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#080B10] border border-[#1E2633] text-[10px] font-medium text-slate-300 tabular-nums">
                  7d Avg: <span className={proteinStats.avg7d >= 130 ? 'text-emerald-400' : 'text-slate-100'}>{proteinStats.avg7d ?? '—'}g</span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-2xl font-semibold text-slate-50">{proteinStats.logged}</span>
                  <span className="text-xs text-slate-500">/ {proteinTargetG} g</span>
                </div>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-[#080B10] border border-[#1E2633] rounded-xl px-2.5 py-1">
                  Goal
                  <input
                    type="number"
                    value={proteinTargetG}
                    onChange={(e) => updateMeta('proteinTargetG', Math.max(1, Number(e.target.value) || 135))}
                    className="w-11 bg-transparent text-slate-100 text-center font-medium focus:outline-none tabular-nums"
                  />
                  g
                </label>
              </div>

              <div className="h-2 rounded-full bg-[#080B10] border border-[#1E2633] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${proteinStats.inBand ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                  style={{ width: `${proteinStats.pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={day?.proteinG ?? ''}
                  onChange={(e) => updateDayField('proteinG', e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                  placeholder="0"
                  className="w-20 bg-[#080B10] border border-[#1E2633] rounded-xl px-3 py-1.5 text-sm text-slate-100 text-center focus:outline-none tabular-nums"
                />
                <button
                  onClick={() => updateDayField('proteinG', Math.max(0, proteinStats.logged - 5))}
                  className="px-2.5 py-1.5 rounded-xl bg-[#141B24] border border-[#263244] text-xs text-slate-300 font-medium"
                >
                  −5g
                </button>
                <button
                  onClick={() => updateDayField('proteinG', proteinStats.logged + 25)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#141B24] border border-[#263244] text-xs text-emerald-300 font-medium"
                >
                  +25g
                </button>
                <button
                  onClick={() => updateDayField('proteinG', proteinStats.logged + 30)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#141B24] border border-[#263244] text-xs text-emerald-300 font-medium"
                >
                  +30g
                </button>
                <button
                  onClick={() => updateDayField('proteinG', '')}
                  className="px-2.5 py-1.5 rounded-xl border border-[#1E2633] text-xs text-slate-500 hover:text-slate-300"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Blood Pressure & Lipids Card */}
            <div className={`${CARD} p-4 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Blood Pressure &amp; Lipids
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-medium ${bpBadge.cls}`}>
                  {bpBadge.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'systolic', label: 'Systolic (mmHg)', ph: '118' },
                  { key: 'diastolic', label: 'Diastolic (mmHg)', ph: '76' },
                  { key: 'totalChol', label: 'Total Chol.', ph: 'mg/dL' },
                  { key: 'ldl', label: 'LDL', ph: 'mg/dL' },
                  { key: 'hdl', label: 'HDL', ph: 'mg/dL' },
                  { key: 'triglycerides', label: 'Triglycerides', ph: 'mg/dL' }
                ].map((f) => (
                  <label key={f.key} className="space-y-1 text-xs text-slate-400">
                    {f.label}
                    <input
                      type="number"
                      value={day?.vitals?.[f.key] ?? ''}
                      onChange={(e) => updateDaySection('vitals', { [f.key]: e.target.value })}
                      placeholder={f.ph}
                      className={`${INPUT_CLS} w-full tabular-nums`}
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: BODY                                                       */}
        {/* ================================================================= */}
        {activeTab === 'body' && (
          <div key="tab-body" className="space-y-4 ft-enter">
            <div className={`${CARD} p-4 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-50">Weekly Weight &amp; Monthly Comp</h2>
                <span className="text-xs text-slate-500">{formatShortDate(selectedDate)}</span>
              </div>

              <div className="space-y-3">
                <label className="block space-y-1 text-xs text-slate-400">
                  Weight (kg)
                  <input
                    type="number"
                    step="0.1"
                    value={day?.body?.weight ?? ''}
                    onChange={(e) => updateDaySection('body', { weight: e.target.value })}
                    placeholder="77.5"
                    className={`${INPUT_CLS} w-full tabular-nums`}
                  />
                </label>
                <label className="block space-y-1 text-xs text-slate-400">
                  Body Fat (%)
                  <input
                    type="number"
                    step="0.1"
                    value={day?.body?.bodyFat ?? ''}
                    onChange={(e) => updateDaySection('body', { bodyFat: e.target.value })}
                    placeholder="17.6"
                    className={`${INPUT_CLS} w-full tabular-nums`}
                  />
                </label>
                <label className="block space-y-1 text-xs text-slate-400">
                  Muscle Mass (%)
                  <input
                    type="number"
                    step="0.1"
                    value={day?.body?.muscleMass ?? ''}
                    onChange={(e) => updateDaySection('body', { muscleMass: e.target.value })}
                    placeholder="42.1"
                    className={`${INPUT_CLS} w-full tabular-nums`}
                  />
                </label>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>Body Fat %</span>
                    <span className="text-amber-300">{day?.body?.bodyFat || '—'}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#080B10] border border-[#1E2633] overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(100, (Number(day?.body?.bodyFat) || 0) * 2.5)}%` }} />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>Muscle Mass %</span>
                    <span className="text-emerald-300">{day?.body?.muscleMass || '—'}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#080B10] border border-[#1E2633] overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.min(100, (Number(day?.body?.muscleMass) || 0) * 1.8)}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Estimated Recomp Trajectory Card */}
            <div className={`${CARD} p-4 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-50">Estimated Recomp Trajectory</h2>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  Target (kg):
                  <input
                    type="number"
                    step="0.5"
                    value={targetWeightKg}
                    onChange={(e) => updateMeta('targetWeightKg', Number(e.target.value) || 68)}
                    className="w-14 bg-[#080B10] border border-[#1E2633] rounded-lg px-2 py-1 text-slate-100 text-center tabular-nums focus:outline-none"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {weightTrend.projections.map((p) => (
                  <div key={p.label} className="bg-[#080B10] border border-[#1E2633] rounded-xl p-3 text-center">
                    <p className="text-[9px] uppercase tracking-wider text-slate-500">{p.label} EST.</p>
                    <p className="text-base font-semibold text-slate-50 tabular-nums mt-0.5">{p.est} kg</p>
                    <p className="text-[10px] text-slate-500 tabular-nums mt-0.5">
                      {p.delta >= 0 ? `+${p.delta}` : p.delta} kg to goal
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 5: DATA                                                       */}
        {/* ================================================================= */}
        {activeTab === 'data' && (
          <div key="tab-data" className={`${CARD} p-5 space-y-4 ft-enter`}>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-slate-50">Backup &amp; Data Controls</h2>
              <p className="text-xs text-slate-400">
                Your 2027 fitness logs are automatically saved in your browser. Export anytime for safekeeping.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                onClick={handleExportJSON}
                className="w-full py-3 rounded-xl bg-[#16202B] hover:bg-[#1E2B3B] border border-[#263547] text-xs font-medium text-slate-100 flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <Download className="w-4 h-4 text-emerald-400" /> Export JSON
              </button>
              <button
                onClick={handleExportCSV}
                className="w-full py-3 rounded-xl bg-[#16202B] hover:bg-[#1E2B3B] border border-[#263547] text-xs font-medium text-slate-100 flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <Download className="w-4 h-4 text-cyan-400" /> Export CSV
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 rounded-xl bg-[#16202B] hover:bg-[#1E2B3B] border border-[#263547] text-xs font-medium text-slate-100 flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <Upload className="w-4 h-4 text-violet-400" /> Import JSON
              </button>
              <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
              <button
                onClick={handleResetDemo}
                className="w-full py-3 rounded-xl bg-[#16202B] hover:bg-[#1E2B3B] border border-[#263547] text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <RotateCcw className="w-4 h-4 text-amber-400" /> Load Demo Data
              </button>
              <button
                onClick={handleClearAll}
                className="w-full py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-medium text-rose-300 flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <AlertCircle className="w-4 h-4" /> Clear All 2027 Data
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Fixed Bottom Navigation Bar (5 Tabs, Emerald Active) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-[#080B10]/95 backdrop-blur-xl border-t border-[#1E2633]">
        <div className="max-w-lg mx-auto px-2 py-2 flex items-center justify-around">
          {[
            { id: 'workout', label: 'Workout', icon: Dumbbell },
            { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
            { id: 'recovery', label: 'Recovery', icon: Moon },
            { id: 'body', label: 'Body', icon: TrendingUp },
            { id: 'data', label: 'Data', icon: Download }
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-medium transition ${
                  active ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}