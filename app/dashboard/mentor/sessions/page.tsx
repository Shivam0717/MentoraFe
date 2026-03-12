"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/axios";
import { Calendar, Plus, Clock, BookOpen } from "lucide-react";

interface Session {
  _id: string;
  lessonId: string;
  date: string;
  topic: string;
  summary: string;
}

interface Lesson {
  _id: string;
  title: string;
}

function SessionsContent() {
  const searchParams = useSearchParams();
  const initialLessonId = searchParams.get("lessonId") || "";

  const [sessions, setSessions] = useState<Session[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedLessonId, setSelectedLessonId] = useState(initialLessonId);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSession, setNewSession] = useState({
    date: "",
    topic: "",
    summary: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all lessons for the dropdown
  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const res = await api.get("/lessons/my");
        setLessons(res.data.data || []);
        if (!initialLessonId && res.data.data && res.data.data.length > 0) {
          setSelectedLessonId(res.data.data[0]._id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchLessons();
  }, [initialLessonId]);

  // Fetch sessions when a lesson is selected
  useEffect(() => {
    if (!selectedLessonId) {
      setLoading(false);
      return;
    }

    const fetchSessions = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/lessons/${selectedLessonId}/sessions`);
        console.log("Sdfjsdjhfg", res.data);
        setSessions(res.data.sessions || []);
      } catch (err) {
        console.error(err);
        setSessions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [selectedLessonId]);

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await api.post("/sessions", {
        lessonId: selectedLessonId,
        date: new Date(newSession.date).toISOString(),
        topic: newSession.topic,
        summary: newSession.summary,
      });

      setShowAddForm(false);
      setNewSession({ date: "", topic: "", summary: "" });

      // Refresh list
      const res = await api.get(`/lessons/${selectedLessonId}/sessions`);
      setSessions(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create session");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2>Manage Sessions</h2>
          <p className="text-gray-400 mt-1">
            Schedule and track individual class instances
          </p>
        </div>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center p-4 glass-panel border border-white/5 bg-white/5">
        <label className="text-sm text-gray-400 whitespace-nowrap">
          Select Lesson:
        </label>
        <select
          className="input-base cursor-pointer appearance-none bg-slate-900 border-white/10"
          value={selectedLessonId}
          onChange={(e) => setSelectedLessonId(e.target.value)}
        >
          <option value="" disabled>
            Choose a lesson...
          </option>
          {lessons.map((l) => (
            <option key={l._id} value={l._id}>
              {l.title}
            </option>
          ))}
        </select>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          disabled={!selectedLessonId}
          className="btn-primary md:ml-auto w-full md:w-auto disabled:opacity-50 whitespace-nowrap"
        >
          <Plus size={18} />
          {showAddForm ? "Cancel" : "Add Session"}
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && selectedLessonId && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel p-6 border border-primary/30 origin-top overflow-hidden"
          >
            <h3 className="mb-4 text-lg">Schedule New Session</h3>
            <form onSubmit={handleAddSession} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">
                    Topic
                  </label>
                  <input
                    type="text"
                    placeholder="Session Topic (e.g., Solving Linear Equations)"
                    required
                    className="input-base"
                    value={newSession.topic}
                    onChange={(e) =>
                      setNewSession({ ...newSession, topic: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="input-base text-gray-300"
                    value={newSession.date}
                    onChange={(e) =>
                      setNewSession({ ...newSession, date: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Session Summary
                </label>
                <textarea
                  placeholder="Outline what will be covered..."
                  required
                  rows={2}
                  className="input-base resize-none"
                  value={newSession.summary}
                  onChange={(e) =>
                    setNewSession({ ...newSession, summary: e.target.value })
                  }
                />
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                >
                  {isSubmitting ? "Scheduling..." : "Confirm Session"}
                </button>
              </div>
              {error && (
                <p className="text-red-400 text-sm mt-2 font-medium">{error}</p>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {!selectedLessonId ? (
        <div className="p-12 text-center">
          <p className="text-gray-500">
            Please select a lesson to view its sessions.
          </p>
        </div>
      ) : loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="glass-panel h-20 animate-pulse bg-white/5"
            />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="glass-panel p-12 text-center flex flex-col items-center justify-center border-dashed">
          <Calendar size={48} className="text-gray-500 mb-4" />
          <h3 className="text-xl text-gray-300">No sessions scheduled</h3>
          <p className="text-gray-500 mt-2">
            Add the first session to start building out this lesson's
            curriculum.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session, index) => {
            const date = new Date(session.date);
            const isPast = date < new Date();

            return (
              <motion.div
                key={session._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-panel p-5 flex flex-col md:flex-row md:items-center gap-4 border border-white/5 hover:border-white/20 transition-colors"
              >
                <div
                  className={`
                  flex-shrink-0 w-16 h-16 rounded-xl flex flex-col items-center justify-center
                  ${isPast ? "bg-white/5 text-gray-400" : "bg-primary/20 text-primary"}
                `}
                >
                  <span className="text-xs uppercase font-bold tracking-wider">
                    {date.toLocaleString("default", { month: "short" })}
                  </span>
                  <span className="text-2xl font-black leading-none">
                    {date.getDate()}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold truncate text-white">
                      {session.topic}
                    </h3>
                    {isPast && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-gray-400 uppercase tracking-wider">
                        Completed
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 truncate mb-2">
                    {session.summary}
                  </p>

                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1 text-gray-500">
                      <Clock size={12} />{" "}
                      {date.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="flex items-center gap-1 text-gray-500">
                      <BookOpen size={12} /> Instance ID:{" "}
                      {session._id.substring(0, 6)}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SessionsPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center p-12 text-gray-400 animate-pulse">
          Loading workspace...
        </div>
      }
    >
      <SessionsContent />
    </Suspense>
  );
}
