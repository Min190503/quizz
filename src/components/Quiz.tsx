import React, { useState } from 'react';
import FileUpload from './FileUpload';
import QuestionCard from './QuestionCard';
import { parseDocx } from '../utils/parser';
import type { Question } from '../types/quiz';
import './Quiz.css';

const Quiz: React.FC = () => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [loading, setLoading] = useState(false);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileUpload = async (file: File) => {
        setLoading(true);
        setError(null);
        try {
            const parsedQuestions = await parseDocx(file);
            if (parsedQuestions.length === 0) {
                setError("Không tìm thấy câu hỏi nào. Vui lòng kiểm tra định dạng file.");
            } else {
                setQuestions(parsedQuestions);
                setCurrentIndex(0);
                setScore(0);
                setQuizCompleted(false);
            }
        } catch (err) {
            console.error(err);
            setError("Có lỗi khi đọc file. Hãy chắc chắn đó là file Word hợp lệ.");
        } finally {
            setLoading(false);
        }
    };

    const handleNext = (isCorrect: boolean) => {
        if (isCorrect) setScore(prev => prev + 1);

        if (currentIndex + 1 < questions.length) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setQuizCompleted(true);
        }
    };

    const handleReset = () => {
        setQuestions([]);
        setCurrentIndex(0);
        setScore(0);
        setQuizCompleted(false);
    };

    if (loading) {
        return (
            <div className="loading-container fade-in">
                <div className="spinner"></div>
                <p>Đang xử lý đề thi...</p>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="quiz-container">
                <h1>Phần mềm Trắc nghiệm</h1>
                {error && <div className="error-message">{error}</div>}
                <FileUpload onFileUpload={handleFileUpload} />
            </div>
        );
    }

    if (quizCompleted) {
        return (
            <div className="result-card glass-panel fade-in">
                <div className="result-icon">🏆</div>
                <h2>Hoàn thành!</h2>
                <div className="score-display">
                    <span className="score-value">{score}</span>
                    <span className="score-total">/ {questions.length}</span>
                </div>
                <p>Bạn đã trả lời đúng {Math.round((score / questions.length) * 100)}% số câu hỏi.</p>
                <button className="reset-btn" onClick={handleReset}>
                    Làm đề mới
                </button>
            </div>
        );
    }

    return (
        <div className="quiz-container">
            <QuestionCard
                key={questions[currentIndex].id}
                question={questions[currentIndex]}
                questionNumber={currentIndex + 1}
                totalQuestions={questions.length}
                onNext={handleNext}
            />
        </div>
    );
};

export default Quiz;
