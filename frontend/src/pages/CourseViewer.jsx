import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';
import { PlayCircle, CheckCircle, Download, FileText, ArrowLeft } from 'lucide-react';
import QuizComponent from '../components/QuizComponent';

function CourseViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [activeModule, setActiveModule] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL + '/api';

  useEffect(() => {
    fetchCourseAndProgress();
  }, [id]);

  const fetchCourseAndProgress = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      
      // Get course details (just filtering from Redux could work, but we fetch if needed)
      // We don't have a specific get course by id natively unless we map from Redux, let's just fetch progress and extract course
      const progRes = await axios.get(`${API_URL}/progress`, config);
      const myProgress = progRes.data.find(p => p.course?._id === id);
      
      if (!myProgress) {
         toast.error("You are not enrolled in this course");
         navigate('/dashboard');
         return;
      }
      
      setProgress(myProgress);
      setCourse(myProgress.course);
      
      if (myProgress.course.modules?.length > 0) {
         setActiveModule(myProgress.course.modules[0]);
      }
      
    } catch (error) {
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const markCompleted = async (moduleId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.put(`${API_URL}/progress/${id}/module/${moduleId}`, {}, config);
      setProgress(res.data);
      toast.success('Module marked as completed');
      
      // Auto move to next module if available
      const currentIndex = course.modules.findIndex(m => m._id === moduleId);
      if (currentIndex + 1 < course.modules.length) {
         setActiveModule(course.modules[currentIndex + 1]);
      }
      
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  const downloadCertificate = () => {
     window.open(`${API_URL}/certificates/${id}?token=${user.token}`, '_blank');
  };

  if (loading || !course) return <div className="text-white text-center py-20 min-h-screen">Loading...</div>;

  const completedModules = progress.completedModules || [];
  const progressPct = Math.round((completedModules.length / course.modules.length) * 100) || 0;

  return (
    <div className="min-h-screen bg-background text-text w-full">
      {/* Header */}
      <header className="bg-surface border-b border-gray-800 p-4 sticky top-0 z-10 w-full flex items-center justify-between">
         <div className="flex items-center gap-4">
             <button onClick={() => navigate('/dashboard')} className="hover:text-primary transition-colors text-gray-400">
               <ArrowLeft size={24} />
             </button>
             <h1 className="text-xl font-bold text-white">{course.title}</h1>
         </div>
         <div className="flex items-center gap-4">
             <div className="text-sm text-gray-400 hidden md:block">
                 {progressPct}% Completed
             </div>
             <div className="w-32 bg-gray-700 rounded-full h-2 hidden md:block">
                <div className="bg-primary h-2 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
             </div>
             {progress.isCourseCompleted && (
                 <button onClick={downloadCertificate} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded text-white text-sm">
                     <Download size={16} /> Certificate
                 </button>
             )}
         </div>
      </header>

      <div className="flex flex-col lg:flex-row w-full h-[calc(100vh-65px)]">
         {/* Video Section */}
         <div className="flex-1 overflow-y-auto p-4 lg:p-6 bg-black/20">
             {activeModule ? (
                 <div className="w-full max-w-4xl mx-auto">
                    <h2 className="text-2xl font-semibold mb-4">{activeModule.title}</h2>
                    <div className="aspect-video w-full bg-black rounded-lg overflow-hidden border border-gray-800 mb-6 relative">
                        {/* Assuming videoUrl is youtube embed or simple URL. We'll use iframe */}
                        <iframe 
                            src={activeModule.videoUrl.replace('watch?v=', 'embed/')} 
                            className="absolute top-0 left-0 w-full h-full"
                            allowFullScreen
                            title={activeModule.title}
                        ></iframe>
                    </div>

                    <div className="flex justify-between items-center mb-8 pb-8 border-b border-gray-800">
                       <p className="text-gray-400">Watch the video above, then mark as completed to track your progress.</p>
                       <button 
                           onClick={() => markCompleted(activeModule._id)}
                           disabled={completedModules.includes(activeModule._id)}
                           className={`flex items-center gap-2 px-6 py-2 rounded font-medium ${completedModules.includes(activeModule._id) ? 'bg-gray-700 text-green-400 cursor-not-allowed' : 'bg-primary hover:bg-primary-dark text-white'}`}
                       >
                           {completedModules.includes(activeModule._id) ? (
                               <><CheckCircle size={20} /> Completed</>
                           ) : 'Mark as Completed'}
                       </button>
                    </div>

                    {/* Quizzes Component below Video */}
                    <div className="mt-8 mb-16">
                         <QuizComponent courseId={id} />
                    </div>

                 </div>
             ) : (
                 <div className="text-center py-20 text-gray-500">No modules found for this course.</div>
             )}
         </div>

         {/* Sidebar Syllabus */}
         <div className="lg:w-80 border-l border-gray-800 bg-surface overflow-y-auto w-full">
            <div className="p-4 border-b border-gray-800">
                <h3 className="font-semibold text-lg flex items-center gap-2"><FileText size={18} /> Course Syllabus</h3>
            </div>
            <div className="p-4 text-sm text-gray-400 mb-4 bg-gray-800/30">
                {course.syllabus}
            </div>
            <ul>
               {course.modules?.map((mod, i) => {
                   const isCompleted = completedModules.includes(mod._id);
                   const isActive = activeModule?._id === mod._id;
                   
                   return (
                       <li key={mod._id} 
                           onClick={() => setActiveModule(mod)}
                           className={`p-4 border-b border-gray-800/50 cursor-pointer transition-colors flex items-center justify-between ${isActive ? 'bg-primary/10 border-l-4 border-l-primary' : 'hover:bg-gray-800/50'}`}>
                           <div className="flex flex-col gap-1 pr-4">
                              <span className="text-xs text-gray-500">Module {i + 1}</span>
                              <span className={`text-sm ${isActive ? 'text-primary font-medium' : 'text-gray-300'}`}>{mod.title}</span>
                           </div>
                           {isCompleted ? <CheckCircle size={18} className="text-green-500 shrink-0" /> : <PlayCircle size={18} className="text-gray-600 shrink-0" />}
                       </li>
                   )
               })}
            </ul>
         </div>
      </div>
    </div>
  );
}

export default CourseViewer;
