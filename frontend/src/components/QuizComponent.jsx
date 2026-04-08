import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

function QuizComponent({ courseId }) {
  const { user } = useSelector((state) => state.auth);
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL + '/api';

  useEffect(() => {
    fetchQuizzesAndAttempts();
  }, [courseId]);

  const fetchQuizzesAndAttempts = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      
      const [quizRes, attemptRes] = await Promise.all([
         axios.get(`${API_URL}/quizzes/course/${courseId}`, config),
         axios.get(`${API_URL}/quizzes/attempts/course/${courseId}`, config)
      ]);
      
      setQuizzes(quizRes.data);
      setAttempts(attemptRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (questionId, option) => {
      setAnswers({ ...answers, [questionId]: option });
  };

  const submitQuiz = async () => {
      try {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const res = await axios.post(`${API_URL}/quizzes/${activeQuiz._id}/submit`, { answers }, config);
          
          toast.success(`Quiz Submitted! You scored ${res.data.attempt.score}%`);
          setActiveQuiz(null);
          setAnswers({});
          fetchQuizzesAndAttempts();
      } catch (error) {
          toast.error('Failed to submit quiz');
      }
  };

  if (loading) return null;

  if (quizzes.length === 0) {
      return (
          <div className="bg-surface rounded-lg p-6 border border-gray-800 text-center text-gray-500">
              No quizzes available for this course yet.
          </div>
      );
  }

  if (activeQuiz) {
      return (
          <div className="bg-surface rounded-lg p-6 border border-gray-800">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-white">{activeQuiz.title}</h3>
                <button onClick={() => setActiveQuiz(null)} className="text-sm text-gray-400 hover:text-white">Cancel</button>
             </div>
             
             <div className="space-y-8">
                 {activeQuiz.questions.map((q, i) => (
                     <div key={q._id} className="bg-gray-800/30 p-4 rounded-lg border border-gray-700/50">
                         <p className="text-white font-medium mb-4">{i + 1}. {q.questionText}</p>
                         <div className="space-y-2 lg:grid lg:grid-cols-2 lg:space-y-0 lg:gap-4">
                             {q.options.map((opt, j) => (
                                 <label key={j} className={`block p-3 rounded border cursor-pointer transition-colors ${answers[q._id] === opt ? 'border-primary bg-primary/10' : 'border-gray-700 hover:border-gray-500 bg-gray-800'}`}>
                                     <div className="flex items-center gap-3">
                                         <input 
                                            type="radio" 
                                            name={`question-${q._id}`} 
                                            value={opt} 
                                            checked={answers[q._id] === opt}
                                            onChange={() => handleOptionChange(q._id, opt)}
                                            className="w-4 h-4 text-primary bg-gray-700 border-gray-600 focus:ring-primary focus:ring-2" 
                                         />
                                         <span className="text-gray-300">{opt}</span>
                                     </div>
                                 </label>
                             ))}
                         </div>
                     </div>
                 ))}
             </div>

             <div className="mt-8 flex justify-end">
                 <button 
                    onClick={submitQuiz}
                    disabled={Object.keys(answers).length < activeQuiz.questions.length}
                    className="bg-primary hover:bg-primary-dark disabled:bg-gray-700 text-white px-8 py-3 rounded font-medium transition-colors">
                     Submit Quiz
                 </button>
             </div>
          </div>
      );
  }

  return (
    <div className="bg-surface rounded-lg p-6 border border-gray-800">
       <h3 className="text-xl font-semibold text-white mb-4">Course Quizzes ({quizzes.length})</h3>
       <div className="space-y-4">
           {quizzes.map(quiz => {
               const attempt = attempts.find(a => a.quiz?._id === quiz._id);
               return (
                   <div key={quiz._id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
                       <div>
                           <h4 className="font-medium text-white text-lg">{quiz.title}</h4>
                           <p className="text-sm text-gray-400">{quiz.questions.length} Questions</p>
                       </div>
                       
                       <div className="mt-4 md:mt-0 flex items-center gap-4">
                           {attempt && (
                               <div className="text-sm">
                                   <span className="text-gray-400">Previous Score: </span>
                                   <span className={`font-bold ${attempt.passed ? 'text-green-500' : 'text-red-500'}`}>{attempt.score}%</span>
                               </div>
                           )}
                           <button 
                               onClick={() => { setActiveQuiz(quiz); setAnswers({}); }}
                               className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm transition-colors">
                               {attempt ? 'Retake Quiz' : 'Start Quiz'}
                           </button>
                       </div>
                   </div>
               )
           })}
       </div>
    </div>
  );
}

export default QuizComponent;
