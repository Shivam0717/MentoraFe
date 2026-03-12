"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/axios";
import { Calendar, User, BookOpen, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface Lesson {
  _id: string;
  title: string;
  description: string;
  mentorId: {
    _id: string;
    name: string;
  };
}

interface Student {
  _id: string;
  name: string;
}

export default function BookLessonPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lessonsRes, studentsRes] = await Promise.all([
          api.get("/lessons/all"), // Assuming a global GET /lessons exists, backend README only mentions POST, but typically GET is needed
          api.get("/students"),
        ]);
        console.log("sdfbdsdsnf", studentsRes.data);
        console.log("sdhjfjdsasdhf", lessonsRes.data.data);
        setLessons(lessonsRes.data.data || []);
        setStudents(studentsRes.data.students || []);
      } catch (err) {
        console.error("Failed to fetch data for booking:", err);
        // Fallback for demo if generic fetching fails
        setLessons([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  const handleBook = async () => {
    if (!selectedLesson || !selectedStudent) return;

    setIsSubmitting(true);
    setBookingError("");
    setBookingSuccess(false);

    try {
      await api.post("/bookings", {
        studentId: selectedStudent,
        lessonId: selectedLesson._id,
      });
      setBookingSuccess(true);
      setTimeout(() => setBookingSuccess(false), 3000);
      setSelectedLesson(null);
      setSelectedStudent("");
    } catch (err: any) {
      setBookingError(err.response?.data?.message || "Failed to book lesson");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-48 bg-white/10 rounded animate-pulse mb-2" />
          <div className="h-4 w-64 bg-white/10 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="glass-panel h-48 animate-pulse bg-white/5"
            />
          ))}
        </div>
      </div>
    );
  }
  console.log("sdlkjfkdhsfj", students);
  return (
    <div className="space-y-8">
      <header>
        <h2>Available Lessons</h2>
        <p className="text-gray-400 mt-1">
          Browse and book lessons for your students
        </p>
      </header>

      {/* Booking Modal Overlay */}
      <AnimatePresence>
        {selectedLesson && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-panel p-8 w-full max-w-md border border-primary/40 shadow-2xl shadow-primary/20"
            >
              <h3 className="text-xl mb-2">Book Lesson</h3>
              <div className="p-4 bg-white/5 rounded-lg border border-white/10 mb-6">
                <p className="font-semibold text-lg">{selectedLesson.title}</p>
                <p className="text-sm text-gray-400">
                  by {selectedLesson.mentorId?.name || "Mentor"}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 block mb-2">
                    Select Student
                  </label>
                  {students.length === 0 ? (
                    <div className="text-amber-400 text-sm p-3 bg-amber-400/10 rounded">
                      You need to add a student first before booking.
                    </div>
                  ) : (
                    <select
                      className="input-base cursor-pointer appearance-none bg-slate-900"
                      value={selectedStudent}
                      onChange={(e) => setSelectedStudent(e.target.value)}
                    >
                      <option value="" disabled>
                        Choose a student...
                      </option>
                      {students.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {bookingError && (
                  <p className="text-red-400 text-sm">{bookingError}</p>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setSelectedLesson(null)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBook}
                    disabled={isSubmitting || !selectedStudent}
                    className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Booking..." : "Confirm Book"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {bookingSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed top-6 right-6 z-50 glass-panel border-green-500/50 bg-green-500/10 text-green-400 p-4 flex items-center gap-3"
          >
            <CheckCircle />
            <span>Successfully booked student for lesson!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {lessons.length === 0 ? (
        <div className="glass-panel p-12 text-center flex flex-col items-center justify-center border-dashed">
          <BookOpen size={48} className="text-gray-500 mb-4" />
          <h3 className="text-xl text-gray-300">No lessons available</h3>
          <p className="text-gray-500 mt-2 max-w-md">
            There are currently no lessons published by mentors. Please check
            back later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons.map((lesson) => (
            <motion.div
              key={lesson._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{
                y: -5,
                boxShadow: "0 10px 30px -10px rgba(139, 92, 246, 0.3)",
              }}
              className="glass-panel p-6 flex flex-col border border-white/5 hover:border-accent/50 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs text-accent mb-3 font-semibold tracking-wider uppercase">
                  <Calendar size={14} /> upcoming
                </div>
                <h3 className="text-xl font-bold mb-2 line-clamp-1">
                  {lesson.title}
                </h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2 min-h-[40px]">
                  {lesson.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between mt-auto">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                    <User size={12} />
                  </div>
                  {lesson.mentorId?.name || "Mentor"}
                </div>
                <button
                  onClick={() => setSelectedLesson(lesson)}
                  className="text-primary hover:text-white bg-primary/10 hover:bg-primary px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
                >
                  Book Now
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
