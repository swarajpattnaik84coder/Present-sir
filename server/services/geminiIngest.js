import { generateStructuredJSON } from './llmClient.js';

const TIMETABLE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    subjects: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          code: { type: 'STRING' },
          faculty: { type: 'STRING' },
        },
        required: ['name', 'code'],
      },
    },
    timetableSlots: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          subjectCode: { type: 'STRING' },
          dayOfWeek: { type: 'INTEGER' },
          startTime: { type: 'STRING' },
          endTime: { type: 'STRING' },
          room: { type: 'STRING' },
        },
        required: ['subjectCode', 'dayOfWeek', 'startTime'],
      },
    },
  },
  required: ['subjects', 'timetableSlots'],
};

const HOLIDAY_SCHEMA = {
  type: 'OBJECT',
  properties: {
    semesterStartDate: { type: 'STRING' },
    semesterEndDate: { type: 'STRING' },
    holidays: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          date: { type: 'STRING' },
        },
        required: ['name', 'date'],
      },
    },
  },
  required: ['holidays'],
};

/**
 * Extracts subjects and recurring timetable slots from one or more image/PDF buffers.
 * Routes through llmClient.generateStructuredJSON so Multi-LLM fallback is inherited.
 *
 * @param {Array<{ buffer: Buffer, mimetype?: string, mimeType?: string }>|Buffer} files
 * @param {Object|string} [studentContext={}] - { department, semester, section, filterHint } or legacy mimeType
 * @returns {Promise<{ subjects: Array, timetableSlots: Array }>}
 */
export async function parseTimetableFiles(files, studentContext = {}) {
  const legacyMimeType = typeof studentContext === 'string' ? studentContext : undefined;
  const contextObj =
    studentContext && typeof studentContext === 'object' ? studentContext : {};

  const fileList = Array.isArray(files)
    ? files
    : [{ buffer: files, mimeType: legacyMimeType || 'image/png' }];

  if (!fileList || fileList.length === 0) {
    throw new Error('No files provided for timetable parsing.');
  }

  const {
    department = '',
    semester = '',
    section = '',
    filterHint = '',
  } = contextObj;

  const hasContext = Boolean(department || semester || section || filterHint);
  const filterSection = hasContext
    ? `\nThe uploaded timetable may contain multiple branches, departments, semesters, or sections. Extract ONLY the subjects and timetableSlots belonging to: Department: ${department || 'Not specified'}, Semester: ${semester || 'Not specified'}, Section: ${section || 'Not specified'}, Additional Filter: ${filterHint || 'None'}. Completely ignore all other branches, sections, and rooms.\n`
    : '';

  const prompt = `You are an expert academic schedule parser.
Analyze all attached timetable documents (images and/or PDFs) and extract a single, merged, and deduplicated academic schedule.
${filterSection}
Rules:
1. Merge schedules across all uploaded documents into one comprehensive timetable. If identical subjects or timetable slots appear across multiple files, deduplicate them so each slot appears only once.
2. Day of week must be an integer: 0 for Sunday, 1 for Monday, 2 for Tuesday, 3 for Wednesday, 4 for Thursday, 5 for Friday, 6 for Saturday.
3. Time format must be 24-hour "HH:MM" (e.g., "09:00", "13:30").
4. For subjects, extract subject name, subject code (e.g., "CS101"), and faculty name if available (otherwise empty string).
5. For each timetable slot, map subjectCode back to the subject's code. If no code exists, use the subject name as the identifier.
6. Return ONLY a valid JSON object matching the requested schema.`;

  return generateStructuredJSON(prompt, TIMETABLE_SCHEMA, fileList);
}

// Backward-compatibility alias
export const parseTimetableFile = parseTimetableFiles;

/**
 * Extracts official holidays from one or more calendar/holiday documents.
 * Routes through llmClient.generateStructuredJSON so Multi-LLM fallback is inherited.
 *
 * @param {Array<{ buffer: Buffer, mimetype?: string, mimeType?: string }>|Buffer} files
 * @param {string} [legacyMimeType] - Fallback mimeType if single buffer passed
 * @returns {Promise<{ holidays: Array<{ name: string, date: string }> }>}
 */
export async function parseHolidayFiles(files, legacyMimeType) {
  const fileList = Array.isArray(files)
    ? files
    : [{ buffer: files, mimeType: legacyMimeType || 'image/png' }];

  if (!fileList || fileList.length === 0) {
    throw new Error('No files provided for holiday parsing.');
  }

  const prompt = `You are an expert academic calendar parser.
Analyze all attached calendar or holiday documents (images and/or PDFs) and extract all official holidays into a single merged and deduplicated list.

Rules:
1. Merge holidays across all attached documents. If a holiday on the same date appears across multiple documents, deduplicate it.
2. Date must strictly be formatted as "YYYY-MM-DD" (e.g., "2026-11-27"). If the year is not mentioned, assume the current academic year 2026.
3. Name must be the name or description of the holiday/observance.
4. If the calendar mentions semester start (e.g., "Commencement of Classes") or semester end (e.g., "Last Instructional Day" / "End of Semester"), extract them as "YYYY-MM-DD" in semesterStartDate and semesterEndDate; otherwise omit them or return empty string.
5. Return ONLY a valid JSON object matching the requested schema.`;

  return generateStructuredJSON(prompt, HOLIDAY_SCHEMA, fileList);
}

// Backward-compatibility alias
export const parseHolidayFile = parseHolidayFiles;
