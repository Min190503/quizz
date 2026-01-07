import React, { useRef, useState } from 'react';
import './FileUpload.css';

interface FileUploadProps {
    onFileUpload: (file: File) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileUpload(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onFileUpload(e.target.files[0]);
        }
    };

    return (
        <div
            className={`upload-container glass-panel fade-in ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleChange}
                accept=".docx"
                hidden
            />
            <div className="upload-icon">📄</div>
            <h2>Tải lên đề trắc nghiệm</h2>
            <p>Kéo thả file .docx vào đây hoặc nhấn để chọn</p>
            <div className="upload-hint">
                Hỗ trợ: Câu hỏi "Câu [N]", đáp án A/B/C/D. Đáp án đúng được <b>In đậm</b> hoặc <mark>Tô sáng (Highlight)</mark>.
            </div>
        </div>
    );
};

export default FileUpload;
