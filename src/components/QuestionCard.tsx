import React, { useState } from 'react';
import type { Question, Option } from '../types/quiz';
import './QuestionCard.css';

interface QuestionCardProps {
    question: Question;
    questionNumber: number;
    totalQuestions: number;
    onNext: (isCorrect: boolean) => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
    question,
    questionNumber,
    totalQuestions,
    onNext
}) => {
    const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const handleOptionClick = (option: Option) => {
        if (isAnswered) return;

        setSelectedOptionId(option.id);
        setIsAnswered(true);
    };

    const handleNext = () => {
        if (!selectedOptionId) return;

        const selectedOption = question.options.find(o => o.id === selectedOptionId);
        onNext(selectedOption?.isCorrect || false);

        // Reset state for new question instance (key prop in parent will handle re-mount)
        setSelectedOptionId(null);
        setIsAnswered(false);
    };

    // Find correct option for displaying
    const correctOptionId = question.options.find(o => o.isCorrect)?.id;

    return (
        <div className="question-card glass-panel fade-in">
            <div className="progress-header">
                <span className="question-count">Câu hỏi {questionNumber}/{totalQuestions}</span>
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
                    ></div>
                </div>
            </div>

            <h3 className="question-text">{question.text}</h3>

            <div className="options-grid">
                {question.options.map((option, index) => {
                    let optionClass = 'option-btn';
                    if (isAnswered) {
                        if (option.id === correctOptionId) optionClass += ' correct';
                        if (option.id === selectedOptionId && option.id !== correctOptionId) optionClass += ' wrong';
                        if (option.id !== correctOptionId && option.id !== selectedOptionId) optionClass += ' dimmed';
                    }

                    return (
                        <button
                            key={option.id}
                            className={optionClass}
                            onClick={() => handleOptionClick(option)}
                            disabled={isAnswered}
                        >
                            <span className="option-label">{String.fromCharCode(65 + index)}</span>
                            <span className="option-text">{option.text.replace(/^[A-D]\.\s*/, '')}</span>
                        </button>
                    );
                })}
            </div>

            {isAnswered && (
                <div className="action-footer fade-in">
                    <div className={`feedback-msg ${selectedOptionId === correctOptionId ? 'success' : 'error'}`}>
                        {selectedOptionId === correctOptionId ? 'Chính xác! 🎉' : 'Sai rồi! 😅'}
                    </div>
                    <button className="next-btn" onClick={handleNext}>
                        {questionNumber === totalQuestions ? 'Xem kết quả' : 'Câu tiếp theo ➜'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default QuestionCard;
