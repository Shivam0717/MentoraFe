"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/axios";
import { Plus, BookOpen, Clock, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface Lesson {
  _id: string;
  title: string;
  description: string;
  studentCount: number;
  sessionCount: number;
}

export default function MentorDashboard() {
  const { user } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLesson, setNewLesson] = useState({ title: "", description: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLessons = async () => {
    try {
      const response = await api.get("/lessons/my/stats");
      setLessons(response.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, []);

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await api.post("/lessons", newLesson);
      setShowAddForm(false);
      setNewLesson({ title: "", description: "" });
      fetchLessons();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create lesson");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2>My Lessons</h2>
          <p className="text-gray-400 mt-1">
            Create and manage your lesson offerings
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
        >
          <Plus size={18} />
          {showAddForm ? "Cancel" : "Create Lesson"}
        </button>
      </header>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel p-6 border border-accent/30 overflow-hidden"
          >
            <h3 className="mb-4 text-lg">New Lesson Details</h3>
            <form onSubmit={handleAddLesson} className="space-y-4">
              <input
                type="text"
                placeholder="Lesson Title (e.g., Introduction to Algebra)"
                required
                className="input-base"
                value={newLesson.title}
                onChange={(e) =>
                  setNewLesson({ ...newLesson, title: e.target.value })
                }
              />
              <textarea
                placeholder="Detailed Description"
                required
                rows={3}
                className="input-base resize-none"
                value={newLesson.description}
                onChange={(e) =>
                  setNewLesson({ ...newLesson, description: e.target.value })
                }
              />
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary px-8"
                >
                  {isSubmitting ? "Publishing..." : "Publish Lesson"}
                </button>
              </div>
            </form>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="glass-panel p-6 h-40 animate-pulse bg-white/5"
            />
          ))}
        </div>
      ) : lessons.length === 0 ? (
        <div className="glass-panel p-12 text-center flex flex-col items-center justify-center border-dashed">
          <BookOpen size={48} className="text-gray-500 mb-4" />
          <h3 className="text-xl text-gray-300">No lessons created</h3>
          <p className="text-gray-500 mt-2 max-w-md">
            You haven't listed any lessons yet. Create one to allow students to
            start booking your classes.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-secondary mt-6 border-accent hover:bg-accent/10"
          >
            <Plus size={18} className="inline mr-2" />
            Create First Lesson
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons.map((lesson) => (
            <motion.div
              key={lesson._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{
                y: -5,
                boxShadow: "0 10px 30px -10px rgba(139, 92, 246, 0.3)",
              }}
              className="glass-panel p-6 flex flex-col border border-white/5 hover:border-accent/50 transition-colors"
            >
              <h3 className="text-xl font-bold mb-2">{lesson.title}</h3>
              <p className="text-sm text-gray-400 flex-1">
                {lesson.description}
              </p>

              {/* Stats row */}
              <div className="mt-4 flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-sm px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300 font-medium">
                  <Users size={14} />
                  {lesson.studentCount} student{lesson.studentCount !== 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1.5 text-sm px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 font-medium">
                  <Clock size={14} />
                  {lesson.sessionCount} session{lesson.sessionCount !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs px-2 py-1 rounded bg-accent/20 text-accent font-medium">
                  Published
                </span>
                <a
                  href={`/dashboard/mentor/sessions?lessonId=${lesson._id}`}
                  className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  <Clock size={16} /> Manage Sessions
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
