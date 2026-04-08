import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { createCourse, getCourses, deleteCourse, resetCourses } from '../features/courses/courseSlice';
import toast from 'react-hot-toast';
import axios from 'axios';

function AdminDashboard() {
  const dispatch = useDispatch();
  const { courses, isLoading, isError, message } = useSelector((state) => state.courses);
  const { user } = useSelector((state) => state.auth);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    syllabus: '',
  });

  const [activeCourseId, setActiveCourseId] = useState(null);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [moduleData, setModuleData] = useState({ title: '', videoUrl: '' });

  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizData, setQuizData] = useState({
     title: '',
     questionText: '',
     opt1: '', opt2: '', opt3: '', opt4: '',
     correctAnswer: ''
  });

  const API_URL = import.meta.env.VITE_API_URL + '/api';

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }
    dispatch(getCourses());
    
    return () => {
      dispatch(resetCourses());
    };
  }, [isError, message, dispatch]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(createCourse(formData));
    setFormData({ title: '', description: '', syllabus: '' });
    setShowForm(false);
    toast.success('Course created!');
  };

  const handleAddModule = async (e) => {
      e.preventDefault();
      try {
         const course = courses.find(c => c._id === activeCourseId);
         const updatedModules = [...(course.modules || []), moduleData];
         
         const config = { headers: { Authorization: `Bearer ${user.token}` } };
         await axios.put(`${API_URL}/courses/${activeCourseId}`, { modules: updatedModules }, config);
         
         toast.success('Video Module Added!');
         setShowModuleForm(false);
         setModuleData({ title: '', videoUrl: '' });
         dispatch(getCourses()); // Refresh lists
      } catch (error) {
         toast.error(error.response?.data?.message || 'Failed to add module');
      }
  };

  const handleAddQuiz = async (e) => {
      e.preventDefault();
      try {
         const config = { headers: { Authorization: `Bearer ${user.token}` } };
         
         const payload = {
             courseId: activeCourseId,
             title: quizData.title,
             questions: [{
                 questionText: quizData.questionText,
                 options: [quizData.opt1, quizData.opt2, quizData.opt3, quizData.opt4],
                 correctAnswer: quizData.correctAnswer
             }]
         };

         await axios.post(`${API_URL}/quizzes`, payload, config);
         
         toast.success('Quiz Added Successfully!');
         setShowQuizForm(false);
         setQuizData({
            title: '', questionText: '', opt1: '', opt2: '', opt3: '', opt4: '', correctAnswer: ''
         });
      } catch (error) {
         toast.error('Failed to create quiz');
      }
  };

  return (
    <div className="space-y-6 animate-fade-in fade-in pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Admin Dashboard</h1>
          <p className="text-text-muted mt-1 text-sm">Manage your courses, view progress, and oversee modules.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-lg shadow-primary/25"
        >
           {showForm ? 'Cancel Creation' : '+ Create New Course'}
        </button>
      </div>

      {showForm && (
        <div className="bg-surface p-6 rounded-xl border border-gray-800 mt-6 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4">Create a New Course</h2>
            <form onSubmit={onSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">Course Title</label>
                    <input type="text" name="title" value={formData.title} onChange={onChange} required className="w-full px-4 py-2 border border-gray-700 bg-gray-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. Advanced JavaScript" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">Description</label>
                    <textarea name="description" value={formData.description} onChange={onChange} required className="w-full px-4 py-2 border border-gray-700 bg-gray-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary h-24" placeholder="Course overview..." />
                </div>
                <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">Syllabus</label>
                    <textarea name="syllabus" value={formData.syllabus} onChange={onChange} required className="w-full px-4 py-2 border border-gray-700 bg-gray-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary h-24" placeholder="1. Introduction\n2. Basics..." />
                </div>
                <button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-lg font-medium transition-colors">
                    {isLoading ? 'Creating...' : 'Submit Course'}
                </button>
            </form>
        </div>
      )}

      {showModuleForm && (
         <div className="bg-gray-800/80 p-6 rounded-xl border border-primary mt-6 mb-8 w-full">
            <h3 className="text-white font-semibold mb-4 text-lg">Add Module/Video Lesson</h3>
            <form onSubmit={handleAddModule} className="flex flex-col gap-4">
                <input type="text" value={moduleData.title} onChange={e => setModuleData({...moduleData, title: e.target.value})} placeholder="Module Title" required className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white" />
                <input type="url" value={moduleData.videoUrl} onChange={e => setModuleData({...moduleData, videoUrl: e.target.value})} placeholder="Video Embed URL (e.g. YouTube URL)" required className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white" />
                <div className="flex gap-4">
                    <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow">Save Module</button>
                    <button type="button" onClick={() => setShowModuleForm(false)} className="text-gray-400 hover:text-white">Cancel</button>
                </div>
            </form>
         </div>
      )}

      {showQuizForm && (
         <div className="bg-gray-800/80 p-6 rounded-xl border border-purple-500 mt-6 mb-8 w-full">
            <h3 className="text-white font-semibold mb-4 text-lg">Add Quiz & Question</h3>
            <form onSubmit={handleAddQuiz} className="flex flex-col gap-4">
                <input type="text" value={quizData.title} onChange={e => setQuizData({...quizData, title: e.target.value})} placeholder="Quiz Title" required className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white" />
                <div className="p-4 border border-gray-700 rounded-lg">
                    <p className="text-sm text-gray-400 mb-2">Q1. Question Text</p>
                    <input type="text" value={quizData.questionText} onChange={e => setQuizData({...quizData, questionText: e.target.value})} className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white mb-4" required />
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <input type="text" placeholder="Option 1" required className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white" value={quizData.opt1} onChange={e=>setQuizData({...quizData, opt1: e.target.value})} />
                        <input type="text" placeholder="Option 2" required className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white" value={quizData.opt2} onChange={e=>setQuizData({...quizData, opt2: e.target.value})} />
                        <input type="text" placeholder="Option 3" required className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white" value={quizData.opt3} onChange={e=>setQuizData({...quizData, opt3: e.target.value})} />
                        <input type="text" placeholder="Option 4" required className="w-full p-2 bg-gray-900 border border-gray-700 rounded text-white" value={quizData.opt4} onChange={e=>setQuizData({...quizData, opt4: e.target.value})} />
                    </div>
                    
                    <input type="text" placeholder="Correct Answer (MUST match one option exactly)" required className="w-full p-2 bg-gray-900 border border-green-700 rounded text-green-300" value={quizData.correctAnswer} onChange={e=>setQuizData({...quizData, correctAnswer: e.target.value})} />
                </div>
                
                <div className="flex gap-4">
                    <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded shadow">Save Quiz</button>
                    <button type="button" onClick={() => setShowQuizForm(false)} className="text-gray-400 hover:text-white">Cancel</button>
                </div>
            </form>
         </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-surface p-6 rounded-xl border border-gray-800">
          <p className="text-text-muted text-sm font-medium">Total Courses</p>
          <p className="text-4xl font-bold text-white mt-2">{courses.length}</p>
        </div>
        <div className="bg-surface p-6 rounded-xl border border-gray-800">
          <p className="text-text-muted text-sm font-medium">Platform Role</p>
          <p className="text-2xl font-bold text-primary mt-2">Administrator</p>
        </div>
        <div className="bg-surface p-6 rounded-xl border border-gray-800">
          <p className="text-text-muted text-sm font-medium">System Health</p>
          <p className="text-2xl font-bold text-green-500 mt-2">Active</p>
        </div>
      </div>

      <div className="bg-surface border border-gray-800 rounded-xl overflow-hidden mt-8">
        <div className="px-6 py-4 border-b border-gray-800">
           <h3 className="text-lg font-medium text-white">Manage Courses ({courses.length})</h3>
        </div>
        
        {courses.length > 0 ? (
          <div className="divide-y divide-gray-800">
            {courses.map((course) => (
                <div key={course._id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-gray-800/50 transition-colors">
                    <div className="mb-4 md:mb-0">
                        <h4 className="text-lg font-bold text-white">{course.title} <span className="text-sm font-normal text-gray-500 ml-2">({course.modules?.length || 0} Modules)</span></h4>
                        <p className="text-sm text-text-muted line-clamp-1 mt-1">{course.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => { setActiveCourseId(course._id); setShowQuizForm(false); setShowModuleForm(true); }} className="text-sm px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 border border-gray-700">+ Add Video</button>
                        <button onClick={() => { setActiveCourseId(course._id); setShowModuleForm(false); setShowQuizForm(true); }} className="text-sm px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 border border-gray-700">+ Add Quiz</button>
                        <button onClick={() => dispatch(deleteCourse(course._id))} className="text-sm px-4 py-2 bg-red-600/10 text-red-500 rounded-md hover:bg-red-600/20">Delete</button>
                    </div>
                </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center text-text-muted">
             No courses found. Create one to get started.
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard
