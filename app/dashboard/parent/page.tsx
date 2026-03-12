"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/axios";
import { Plus, User, Trash2 } from "lucide-react";

interface Student {
  _id: string;
  name: string;
}

export default function ParentDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", password: "" });
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");
      console.log("asjhdbsahjd", response.data.students);

      setStudents(response.data.students);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/students", newStudent);
      setShowAddForm(false);
      setNewStudent({ name: "", password: "" });
      fetchStudents(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add student");
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2>My Students</h2>
          <p className="text-gray-400 mt-1">
            Manage accounts for your children
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={"btn-primary"}
        >
          <Plus size={18} className={`${showAddForm ? "rotate-45" : ""}`} />
          {showAddForm ? "Cancel" : "Add Student"}
        </button>
      </header>

      <AnimatePresence>
        {showAddForm && (
          <div className="glass-panel p-6 border border-primary/30">
            <h3 className="mb-4 text-lg">Create Student Account</h3>
            <form
              onSubmit={handleAddStudent}
              className="flex flex-col md:flex-row gap-4 items-start md:items-center"
            >
              <div className="flex-1 w-full relative">
                <input
                  type="text"
                  placeholder="Student Name"
                  required
                  className="input-base"
                  value={newStudent.name}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, name: e.target.value })
                  }
                />
              </div>
              <div className="flex-1 w-full relative">
                <input
                  type="password"
                  placeholder="Account Password"
                  required
                  className="input-base"
                  value={newStudent.password}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, password: e.target.value })
                  }
                />
              </div>
              <button
                type="submit"
                className="btn-primary w-full md:w-auto h-full px-8 py-[0.8rem]"
              >
                Save
              </button>
            </form>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          </div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="glass-panel p-6 h-32 animate-pulse bg-white/5 border-white/5"
            />
          ))}
        </div>
      ) : students?.length === 0 ? (
        <div className="glass-panel p-12 text-center flex flex-col items-center justify-center border-dashed">
          <User size={48} className="text-gray-500 mb-4" />
          <h3 className="text-xl text-gray-300">No students found</h3>
          <p className="text-gray-500 mt-2 max-w-md">
            You haven't added any students yet. Create an account for them to
            start booking mentorship sessions.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-secondary mt-6"
          >
            <Plus size={18} className="inline mr-2" />
            Add First Student
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students?.map((student) => (
            <motion.div
              key={student._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{
                y: -5,
                boxShadow: "0 10px 30px -10px rgba(59, 130, 246, 0.3)",
              }}
              className="glass-panel p-6 relative group border border-white/5 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl font-bold">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg truncate w-32">
                      {student.name}
                    </h3>
                    <p className="text-xs text-gray-400">
                      ID: {student._id.substring(0, 8)}...
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center">
                <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-300">
                  Active Student
                </span>
                <button
                  className="text-gray-400 hover:text-red-400 transition-colors p-2"
                  title="Delete functionality not mapped"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
