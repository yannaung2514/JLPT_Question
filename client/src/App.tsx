import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import QuestionFrame from './components/QuestionFrame/QuestionFrame';
import type { N2Question } from '../../shared/types';

function App() {
  const [loading, setLoading] = useState(true);
  const [n2Questions, setN2Questions] = useState<N2Question[]>([]);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const hasLoadedRef = useRef(false);

  // Load questions from Supabase once when the page is opened.
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;

    const loadQuestions = async () => {
      const API_BASE_URL = 'https://jlptquestion-production.up.railway.app';
      try {
        const res = await axios.get(API_BASE_URL + '/api/questions');
        const questions = Array.isArray(res.data.questions)
          ? (res.data.questions as N2Question[])
          : [];
        setN2Questions(questions);
        setAudioUrls(res.data.audioUrls || {});
      } catch (err: unknown) {
        console.error('Error loading from Supabase:', err);
        const axiosError = axios.isAxiosError(err) ? err : null;
        const serverDetail = axiosError?.response?.data?.details || axiosError?.response?.data?.error;
        let message: string;
        if (serverDetail) {
          message = `Failed to load questions from database: ${serverDetail}`;
        } else if (axiosError && !axiosError.response) {
          message =
            'Failed to load questions from database: the server is not reachable at ' +
            API_BASE_URL + '. Please try again later.';
        } else {
          const detail = err instanceof Error ? err.message : 'Unknown error';
          message = `Failed to load questions from database: ${detail}`;
        }
        alert(message);
        setN2Questions([]);
        setAudioUrls({});
      } finally {
        setLoading(false);
      }
    };

    void loadQuestions();
  }, []);
  return (
    <div className="app-container">
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <h1 className="header-title">JLPT N2 Question Generator</h1>
        </div>
      </div>

      <div className="main-content">
        {loading ? (
          <p role="status">Loading questions...</p>
        ) : (
          <QuestionFrame
            questions={n2Questions}
            audioUrls={audioUrls}
          />
        )}
      </div>
    </div>
  );
}

export default App;