import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getCourses } from '../features/courses/courseSlice';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function StudentDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { courses, isLoading } = useSelector((state) => state.courses);

  const [enrolledProgress, setEnrolledProgress] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL + '/api';

  useEffect(() => {
    dispatch(getCourses());
    fetchProgress();
  }, [dispatch]);

  const fetchProgress = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` }
      };
      const response = await axios.get(`${API_URL}/progress`, config);
      setEnrolledProgress(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load progress');
    } finally {
      setLoadingProgress(false);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` }
      };
      await axios.post(`${API_URL}/progress/enroll`, { courseId }, config);
      toast.success('Successfully enrolled!');
      fetchProgress();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Enrollment failed');
    }
  };

  const enrolledCourseIds = enrolledProgress.map(p => p.course?._id);

  if (loadingProgress || isLoading) {
    return <div className="text-white text-center py-10">Loading...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in fade-in pb-12">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Student Dashboard</h1>
        <p className="text-text-muted mt-1 text-sm">Welcome to your learning center. Resume your active courses below.</p>
      </div>

      <div className="bg-surface border border-gray-800 rounded-xl mt-8">
        <div className="px-6 py-4 border-b border-gray-800">
           <h3 className="text-lg font-medium text-white">My Enrolled Courses</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledProgress.length === 0 ? (
                <div className="text-center text-text-muted col-span-full py-8">
                    You haven't enrolled in any courses yet. Browse the catalog below to begin!
                </div>
            ) : (
                enrolledProgress.map((progress) => {
                  const course = progress.course;
                  if (!course) return null;
                  const totalModules = course.modules?.length || 1;
                  const completedModules = progress.completedModules?.length || 0;
                  const progressPct = Math.round((completedModules / totalModules) * 100);

                  return (
                    <div key={progress._id} className="bg-gray-800/50 rounded-lg p-5 border border-gray-700 shadow-sm relative overflow-hidden group">
                      <div className="absolute top-0 left-0 h-1 bg-primary w-full" style={{ width: `${progressPct}%` }}></div>
                      <h4 className="text-lg font-semibold text-white truncate mb-1">{course.title}</h4>
                      <p className="text-xs text-gray-400 mb-4">{progressPct}% Complete ({completedModules}/{totalModules} modules)</p>
                      
                      <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
                        <div className="bg-primary h-2 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
                      </div>

                      <button 
                         onClick={() => navigate(`/course/${course._id}`)}
                         className="w-full mt-2 bg-primary hover:bg-primary-dark text-white rounded px-4 py-2 text-sm font-medium transition-colors">
                        {progress.isCourseCompleted ? 'Review Course' : 'Continue Learning'}
                      </button>
                    </div>
                  );
                })
            )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10">
        <h2 className="text-2xl font-semibold text-white mb-6">Course Catalog</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses && courses.map((course) => (
            <div key={course._id} className="bg-surface rounded-xl p-6 border border-gray-800 shadow-sm flex flex-col items-start hover:border-gray-600 transition-colors">
              <h3 className="text-xl font-medium text-white mb-2">{course.title}</h3>
              <p className="text-sm text-text-muted mb-4 line-clamp-3">{course.description}</p>
              
              <div className="mt-auto w-full pt-4 border-t border-gray-800 flex justify-between items-center">
                 <span className="text-xs text-gray-400">{course.modules?.length || 0} Modules</span>
                 {enrolledCourseIds.includes(course._id) ? (
                    <span className="text-sm font-medium text-green-400">Enrolled</span>
                 ) : (
                    <button 
                       onClick={() => handleEnroll(course._id)}
                       className="bg-transparent border border-primary text-primary hover:bg-primary hover:text-white transition-colors px-4 py-1.5 rounded text-sm rounded cursor-pointer">
                      Enroll Now
                    </button>
                 )}
              </div>
            </div>
          ))}
          {(!courses || courses.length === 0) && (
            <p className="text-gray-500 col-span-full">No courses available at the moment.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
