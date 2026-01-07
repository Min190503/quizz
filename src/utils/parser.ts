import JSZip from 'jszip';
import type { Question, Option } from '../types/quiz';

export const shuffleArray = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

interface TextRun {
    text: string;
    isBold: boolean;
    isHighlight: boolean;
}

export const parseDocx = async (file: File): Promise<Question[]> => {
    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);

    const documentXml = await zip.file('word/document.xml')?.async('string');
    if (!documentXml) {
        throw new Error('Invalid docx file: document.xml not found');
    }

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(documentXml, 'application/xml');

    const wNamespace = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const paragraphs = xmlDoc.getElementsByTagNameNS(wNamespace, 'p');

    const questions: Question[] = [];

    for (let i = 0; i < paragraphs.length; i++) {
        const para = paragraphs[i];
        const runs = para.getElementsByTagNameNS(wNamespace, 'r');

        // Collect all text runs with their styles
        const textRuns: TextRun[] = [];

        for (let j = 0; j < runs.length; j++) {
            const run = runs[j];

            const textElements = run.getElementsByTagNameNS(wNamespace, 't');
            let runText = '';
            for (let k = 0; k < textElements.length; k++) {
                runText += textElements[k].textContent || '';
            }

            if (!runText) continue;

            const rPr = run.getElementsByTagNameNS(wNamespace, 'rPr')[0];
            let runIsBold = false;
            let runIsHighlight = false;

            if (rPr) {
                const boldElement = rPr.getElementsByTagNameNS(wNamespace, 'b')[0];
                if (boldElement) {
                    const val = boldElement.getAttribute('w:val');
                    runIsBold = val !== '0' && val !== 'false';
                }

                const highlightElement = rPr.getElementsByTagNameNS(wNamespace, 'highlight')[0];
                if (highlightElement) {
                    const val = highlightElement.getAttribute('w:val');
                    runIsHighlight = val !== null && val !== 'none';
                }

                const shdElement = rPr.getElementsByTagNameNS(wNamespace, 'shd')[0];
                if (shdElement) {
                    const fill = shdElement.getAttribute('w:fill');
                    if (fill && fill !== 'auto' && fill !== 'FFFFFF' && fill !== 'ffffff') {
                        runIsHighlight = true;
                    }
                }
            }

            textRuns.push({ text: runText, isBold: runIsBold, isHighlight: runIsHighlight });
        }

        if (textRuns.length === 0) continue;

        // Build full text and track highlight positions
        let fullText = '';
        const highlightRanges: { start: number, end: number }[] = [];

        for (const run of textRuns) {
            const start = fullText.length;
            fullText += run.text;
            const end = fullText.length;

            if (run.isHighlight) {
                highlightRanges.push({ start, end });
            }
        }

        // Check if this paragraph starts with "Câu X"
        const questionMatch = fullText.match(/^(Câu\s*\d+[:.]\s*)/i);
        if (!questionMatch) continue;

        // Find options A, B, C, D
        const optionPattern = /([A-D])[.:)]\s*/g;
        const optionMatches: { letter: string, index: number }[] = [];
        let match;

        while ((match = optionPattern.exec(fullText)) !== null) {
            optionMatches.push({ letter: match[1], index: match.index });
        }

        if (optionMatches.length < 2) continue; // Need at least 2 options

        // Extract question text (from start to first option)
        const questionText = fullText.substring(0, optionMatches[0].index).trim();

        // Extract each option
        const options: Option[] = [];

        for (let j = 0; j < optionMatches.length; j++) {
            const optStart = optionMatches[j].index;
            const optEnd = j + 1 < optionMatches.length ? optionMatches[j + 1].index : fullText.length;
            const optText = fullText.substring(optStart, optEnd).trim();

            // Check if this option overlaps with any highlight range
            let isHighlighted = false;
            for (const range of highlightRanges) {
                // If any part of the option text is highlighted
                if (range.start < optEnd && range.end > optStart) {
                    // Check if the highlighted text is substantial (not just spaces)
                    const highlightedPortion = fullText.substring(
                        Math.max(range.start, optStart),
                        Math.min(range.end, optEnd)
                    ).trim();
                    if (highlightedPortion.length > 0) {
                        isHighlighted = true;
                        break;
                    }
                }
            }

            options.push({
                id: crypto.randomUUID(),
                text: optText,
                isCorrect: isHighlighted
            });
        }

        // Log for debugging
        console.log(`[Q] "${questionText.substring(0, 40)}..." | Options: ${options.map(o => `${o.text.charAt(0)}=${o.isCorrect}`).join(', ')}`);

        if (options.length > 0) {
            questions.push({
                id: crypto.randomUUID(),
                text: questionText,
                options: shuffleArray(options)
            });
        }
    }

    console.log(`=== PARSED ${questions.length} QUESTIONS ===`);

    return shuffleArray(questions);
};
