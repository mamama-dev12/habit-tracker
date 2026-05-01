"use client";

import { useState, useEffect } from "react";

interface Habit {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

interface DailyRecord {
  [date: string]: string[]; // date -> array of completed habitIds
}

const COLORS = [
  { value: "bg-green-500", label: "緑" },
  { value: "bg-blue-500", label: "青" },
  { value: "bg-purple-500", label: "紫" },
  { value: "bg-orange-500", label: "橙" },
  { value: "bg-red-500", label: "赤" },
  { value: "bg-pink-500", label: "ピンク" },
  { value: "bg-yellow-400", label: "黄" },
  { value: "bg-teal-500", label: "青緑" },
];

const HEATMAP_COLOR: Record<string, string> = {
  "bg-green-500": "bg-green-",
  "bg-blue-500": "bg-blue-",
  "bg-purple-500": "bg-purple-",
  "bg-orange-500": "bg-orange-",
  "bg-red-500": "bg-red-",
  "bg-pink-500": "bg-pink-",
  "bg-yellow-400": "bg-yellow-",
  "bg-teal-500": "bg-teal-",
};

function toDateStr(d: Date): string {
  return d.toLocaleDateString("sv-SE"); // YYYY-MM-DD
}

function today(): string {
  return toDateStr(new Date());
}

function calcStreak(habitId: string, records: DailyRecord): number {
  let streak = 0;
  const d = new Date();
  // today counts if completed
  while (true) {
    const ds = toDateStr(d);
    if (records[ds]?.includes(habitId)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function calcTotal(habitId: string, records: DailyRecord): number {
  return Object.values(records).filter((ids) => ids.includes(habitId)).length;
}

function getLast84Days(): string[] {
  const days: string[] = [];
  const d = new Date();
  for (let i = 83; i >= 0; i--) {
    const dd = new Date(d);
    dd.setDate(d.getDate() - i);
    days.push(toDateStr(dd));
  }
  return days;
}

function getHeatmapClass(color: string, completed: boolean, isToday: boolean): string {
  if (!completed) return isToday ? "border-2 border-gray-400 bg-gray-100" : "bg-gray-100";
  const base = HEATMAP_COLOR[color] ?? "bg-green-";
  return base + "500";
}

type Tab = "today" | "stats";

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [records, setRecords] = useState<DailyRecord>({});
  const [tab, setTab] = useState<Tab>("today");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(COLORS[0].value);
  const [selectedHabit, setSelectedHabit] = useState<string | null>(null);
  const todayStr = today();

  useEffect(() => {
    const h = localStorage.getItem("habit-tracker-habits");
    const r = localStorage.getItem("habit-tracker-records");
    if (h) setHabits(JSON.parse(h));
    if (r) setRecords(JSON.parse(r));
  }, []);

  function save(h: Habit[], r: DailyRecord) {
    localStorage.setItem("habit-tracker-habits", JSON.stringify(h));
    localStorage.setItem("habit-tracker-records", JSON.stringify(r));
  }

  function addHabit() {
    if (!newName.trim()) return;
    const habit: Habit = {
      id: Date.now().toString(),
      name: newName.trim(),
      color: newColor,
      createdAt: todayStr,
    };
    const updated = [...habits, habit];
    setHabits(updated);
    save(updated, records);
    setNewName("");
    setNewColor(COLORS[0].value);
    setShowAdd(false);
  }

  function deleteHabit(id: string) {
    if (!confirm("この習慣を削除しますか？")) return;
    const updated = habits.filter((h) => h.id !== id);
    setHabits(updated);
    if (selectedHabit === id) setSelectedHabit(null);
    save(updated, records);
  }

  function toggleHabit(habitId: string) {
    const existing = records[todayStr] ?? [];
    const updated = existing.includes(habitId)
      ? existing.filter((id) => id !== habitId)
      : [...existing, habitId];
    const newRecords = { ...records, [todayStr]: updated };
    setRecords(newRecords);
    save(habits, newRecords);
  }

  const todayCompleted = records[todayStr] ?? [];
  const completionRate = habits.length > 0
    ? Math.round((todayCompleted.length / habits.length) * 100)
    : 0;
  const last84 = getLast84Days();
  const displayHabit = selectedHabit ? habits.find((h) => h.id === selectedHabit) : null;

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">習慣トラッカー</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-indigo-500 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-600"
        >
          ＋ 習慣を追加
        </button>
      </div>

      {/* 習慣追加フォーム */}
      {showAdd && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
          <p className="text-sm font-medium text-gray-700 mb-3">新しい習慣</p>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addHabit()}
            placeholder="例：毎日30分読書"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <div className="flex gap-2 mb-3 flex-wrap">
            {COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => setNewColor(c.value)}
                className={`w-7 h-7 rounded-full ${c.value} ${newColor === c.value ? "ring-2 ring-offset-2 ring-gray-400" : ""}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={addHabit}
              className="flex-1 bg-indigo-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-600"
            >
              追加
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-200"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      {/* タブ */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-4">
        {([["today", "今日"], ["stats", "記録・統計"]] as [Tab, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === key ? "bg-white shadow text-indigo-600" : "text-gray-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 今日タブ */}
      {tab === "today" && (
        <div>
          {habits.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-sm">習慣を追加してスタート</p>
            </div>
          ) : (
            <>
              {/* 今日の進捗 */}
              <div className="bg-indigo-50 rounded-xl p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-indigo-700">今日の達成率</span>
                  <span className="text-lg font-bold text-indigo-700">
                    {todayCompleted.length}/{habits.length}
                  </span>
                </div>
                <div className="w-full bg-indigo-100 rounded-full h-3">
                  <div
                    className="bg-indigo-500 h-3 rounded-full transition-all"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
                <p className="text-right text-xs text-indigo-500 mt-1">{completionRate}%</p>
              </div>

              {/* 習慣リスト */}
              <div className="space-y-3">
                {habits.map((habit) => {
                  const done = todayCompleted.includes(habit.id);
                  const streak = calcStreak(habit.id, records);
                  return (
                    <div
                      key={habit.id}
                      className={`flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
                        done ? "bg-green-50 border-green-200" : "bg-white border-gray-200"
                      }`}
                      onClick={() => toggleHabit(habit.id)}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        done ? "bg-green-500 border-green-500" : "border-gray-300"
                      }`}>
                        {done && <span className="text-white text-xs">✓</span>}
                      </div>
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 ${habit.color}`} />
                      <span className={`flex-1 text-sm font-medium ${done ? "line-through text-gray-400" : "text-gray-800"}`}>
                        {habit.name}
                      </span>
                      <div className="flex items-center gap-1 text-orange-500">
                        <span className="text-sm">🔥</span>
                        <span className="text-sm font-bold">{streak}</span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteHabit(habit.id); }}
                        className="text-gray-300 hover:text-red-400 text-sm ml-1"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              {completionRate === 100 && (
                <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                  <p className="text-2xl mb-1">🎉</p>
                  <p className="text-sm font-medium text-yellow-700">今日の習慣をすべて達成！</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 統計タブ */}
      {tab === "stats" && (
        <div>
          {habits.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📊</p>
              <p className="text-sm">習慣を追加すると統計が表示されます</p>
            </div>
          ) : (
            <>
              {/* 習慣選択 */}
              <div className="flex gap-2 flex-wrap mb-4">
                <button
                  onClick={() => setSelectedHabit(null)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                    !selectedHabit ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  すべて
                </button>
                {habits.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => setSelectedHabit(h.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 ${
                      selectedHabit === h.id ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${h.color}`} />
                    {h.name}
                  </button>
                ))}
              </div>

              {/* 個別習慣の統計 */}
              {displayHabit ? (
                <div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
                      <p className="text-3xl font-bold text-orange-500 mb-1">
                        🔥 {calcStreak(displayHabit.id, records)}
                      </p>
                      <p className="text-xs text-gray-500">連続記録</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
                      <p className="text-3xl font-bold text-indigo-500 mb-1">
                        {calcTotal(displayHabit.id, records)}
                      </p>
                      <p className="text-xs text-gray-500">累計達成日数</p>
                    </div>
                  </div>

                  {/* ヒートマップ */}
                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 mb-3">過去12週間</p>
                    <div className="grid grid-cols-[repeat(12,1fr)] gap-1">
                      {Array.from({ length: 12 }, (_, weekIdx) => (
                        <div key={weekIdx} className="flex flex-col gap-1">
                          {Array.from({ length: 7 }, (_, dayIdx) => {
                            const idx = weekIdx * 7 + dayIdx;
                            if (idx >= last84.length) return <div key={dayIdx} />;
                            const ds = last84[idx];
                            const completed = records[ds]?.includes(displayHabit.id) ?? false;
                            const isToday = ds === todayStr;
                            return (
                              <div
                                key={dayIdx}
                                title={ds}
                                className={`w-full aspect-square rounded-sm ${getHeatmapClass(displayHabit.color, completed, isToday)}`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-2 items-center">
                      <span className="text-xs text-gray-400">少</span>
                      <div className="w-3 h-3 rounded-sm bg-gray-100" />
                      <div className={`w-3 h-3 rounded-sm ${HEATMAP_COLOR[displayHabit.color]}300`} />
                      <div className={`w-3 h-3 rounded-sm ${HEATMAP_COLOR[displayHabit.color]}500`} />
                      <span className="text-xs text-gray-400">多</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* すべての習慣サマリー */
                <div className="space-y-3">
                  {habits.map((habit) => {
                    const streak = calcStreak(habit.id, records);
                    const total = calcTotal(habit.id, records);
                    return (
                      <div
                        key={habit.id}
                        className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer hover:border-indigo-300"
                        onClick={() => setSelectedHabit(habit.id)}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <div className={`w-3 h-3 rounded-full ${habit.color}`} />
                          <span className="text-sm font-medium text-gray-800">{habit.name}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div>
                            <p className="text-xl font-bold text-orange-500">🔥 {streak}</p>
                            <p className="text-xs text-gray-400">連続</p>
                          </div>
                          <div>
                            <p className="text-xl font-bold text-indigo-500">{total}日</p>
                            <p className="text-xs text-gray-400">累計</p>
                          </div>
                        </div>
                        {/* ミニヒートマップ（最近28日） */}
                        <div className="flex gap-0.5 mt-3 flex-wrap">
                          {last84.slice(-28).map((ds) => {
                            const completed = records[ds]?.includes(habit.id) ?? false;
                            return (
                              <div
                                key={ds}
                                className={`w-4 h-4 rounded-sm ${completed ? habit.color : "bg-gray-100"}`}
                              />
                            );
                          })}
                        </div>
                        <p className="text-xs text-gray-400 mt-1 text-right">直近28日</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
