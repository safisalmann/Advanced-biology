import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, isBootstrapAdmin } from './firebase';
import {
  OperationType,
  type AdminSettingsDoc,
  type ClassResultDoc,
  type ExamDoc,
  type ExamDraftInput,
  type ExamResultDoc,
  type MaterialDoc,
  type MaterialType,
} from '../types';
import { sanitizeIdSegment } from './examUtils';
import { SAMPLE_BIOLOGY_EXAMS } from '../data/coachingData';

const EXAMS_COLLECTION = 'exams';
const RESULTS_COLLECTION = 'results';
const SETTINGS_COLLECTION = 'settings';
const MATERIALS_COLLECTION = 'materials';
const CLASS_RESULTS_COLLECTION = 'classResults';
const ADMIN_SETTINGS_DOC_ID = 'admin_config';

export async function checkUserIsAdmin(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  return isBootstrapAdmin(user);
}

export async function fetchPublishedExams(): Promise<ExamDoc[]> {
  try {
    const q = query(
      collection(db, EXAMS_COLLECTION),
      where('isPublished', '==', true),
      limit(60),
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ExamDoc, 'id'>),
    }));
    return list.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, EXAMS_COLLECTION);
  }
}

export async function fetchAllExamsForAdmin(): Promise<ExamDoc[]> {
  try {
    const q = query(collection(db, EXAMS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ExamDoc, 'id'>),
    }));
    return list.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, EXAMS_COLLECTION);
  }
}

export async function createExamInFirestore(draft: ExamDraftInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  const examId = sanitizeIdSegment('exam');
  const payload = {
    title: draft.title.trim().slice(0, 160),
    subject: draft.subject.trim().slice(0, 100),
    description: draft.description.trim().slice(0, 500),
    startTime: draft.startTime,
    endTime: draft.endTime,
    durationMinutes: Math.max(1, Math.min(180, Math.round(draft.durationMinutes))),
    negativeMarking: Boolean(draft.negativeMarking),
    negativeMarkValue: draft.negativeMarking
      ? Math.max(0, Math.min(5, Number(draft.negativeMarkValue)))
      : 0,
    isPublished: Boolean(draft.isPublished),
    questions: draft.questions.slice(0, 100).map((q, idx) => ({
      id: (q.id || `q_${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64),
      question: q.question.trim().slice(0, 1000),
      options: [
        q.options[0].trim().slice(0, 400),
        q.options[1].trim().slice(0, 400),
        q.options[2].trim().slice(0, 400),
        q.options[3].trim().slice(0, 400),
      ],
      correctIndex: q.correctIndex,
      explanation: q.explanation.trim().slice(0, 1000),
    })),
    questionCount: draft.questions.slice(0, 100).length,
    createdBy: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, EXAMS_COLLECTION, examId), payload);
    return examId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${EXAMS_COLLECTION}/${examId}`);
  }
}

export async function updateExamInFirestore(examId: string, draft: ExamDraftInput): Promise<void> {
  const payload = {
    title: draft.title.trim().slice(0, 160),
    subject: draft.subject.trim().slice(0, 100),
    description: draft.description.trim().slice(0, 500),
    startTime: draft.startTime,
    endTime: draft.endTime,
    durationMinutes: Math.max(1, Math.min(180, Math.round(draft.durationMinutes))),
    negativeMarking: Boolean(draft.negativeMarking),
    negativeMarkValue: draft.negativeMarking
      ? Math.max(0, Math.min(5, Number(draft.negativeMarkValue)))
      : 0,
    isPublished: Boolean(draft.isPublished),
    questions: draft.questions.slice(0, 100).map((q, idx) => ({
      id: (q.id || `q_${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64),
      question: q.question.trim().slice(0, 1000),
      options: [
        q.options[0].trim().slice(0, 400),
        q.options[1].trim().slice(0, 400),
        q.options[2].trim().slice(0, 400),
        q.options[3].trim().slice(0, 400),
      ],
      correctIndex: q.correctIndex,
      explanation: q.explanation.trim().slice(0, 1000),
    })),
    questionCount: draft.questions.slice(0, 100).length,
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, EXAMS_COLLECTION, examId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${EXAMS_COLLECTION}/${examId}`);
  }
}

export async function toggleExamPublished(exam: ExamDoc): Promise<void> {
  try {
    await updateDoc(doc(db, EXAMS_COLLECTION, exam.id), {
      isPublished: !exam.isPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${EXAMS_COLLECTION}/${exam.id}`);
  }
}

export async function deleteExamFromFirestore(examId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, EXAMS_COLLECTION, examId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${EXAMS_COLLECTION}/${examId}`);
  }
}

export async function submitExamResult(params: {
  exam: ExamDoc;
  studentName: string;
  rollNumber: string;
  mobileNumber: string;
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  negativeMarks: number;
  answers: number[];
  timeTakenSeconds: number;
  autoSubmitted: boolean;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('ফলাফল জমা দিতে গুগল সাইন-ইন প্রয়োজন।');

  const resultId = sanitizeIdSegment('res');
  const normalizedAnswers = params.answers.map((a) => (Number.isInteger(a) ? a : -1));

  const payload = {
    examId: params.exam.id,
    examTitle: params.exam.title.trim().slice(0, 160),
    userId: uid,
    studentName: params.studentName.trim().slice(0, 100),
    rollNumber: params.rollNumber.trim().slice(0, 40),
    mobileNumber: params.mobileNumber.trim().slice(0, 24),
    score: Number(params.score.toFixed(2)),
    maxScore: params.maxScore,
    correctCount: params.correctCount,
    wrongCount: params.wrongCount,
    unansweredCount: params.unansweredCount,
    negativeMarks: Number(params.negativeMarks.toFixed(2)),
    negativeMarking: Boolean(params.exam.negativeMarking),
    negativeMarkValue: params.exam.negativeMarking ? Number(params.exam.negativeMarkValue) : 0,
    answers: normalizedAnswers,
    timeTakenSeconds: Math.max(0, Math.min(21600, Math.round(params.timeTakenSeconds))),
    autoSubmitted: Boolean(params.autoSubmitted),
    submittedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, RESULTS_COLLECTION, resultId), payload);
    return resultId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${RESULTS_COLLECTION}/${resultId}`);
  }
}

export async function fetchMyResults(): Promise<ExamResultDoc[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = query(
      collection(db, RESULTS_COLLECTION),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ExamResultDoc, 'id'>),
    }));
    return list.sort((a, b) => {
      const am = a.submittedAt && 'toMillis' in a.submittedAt ? a.submittedAt.toMillis() : 0;
      const bm = b.submittedAt && 'toMillis' in b.submittedAt ? b.submittedAt.toMillis() : 0;
      return bm - am;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, RESULTS_COLLECTION);
  }
}

export async function fetchAllResultsForAdmin(examId?: string): Promise<ExamResultDoc[]> {
  try {
    const q = examId && examId !== 'all'
      ? query(collection(db, RESULTS_COLLECTION), where('examId', '==', examId), limit(300))
      : query(collection(db, RESULTS_COLLECTION), limit(300));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ExamResultDoc, 'id'>),
    }));
    return list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.timeTakenSeconds - b.timeTakenSeconds;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, RESULTS_COLLECTION);
  }
}

export async function deleteResultFromFirestore(resultId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, RESULTS_COLLECTION, resultId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${RESULTS_COLLECTION}/${resultId}`);
  }
}

export async function fetchAdminSettings(): Promise<AdminSettingsDoc | null> {
  const path = `${SETTINGS_COLLECTION}/${ADMIN_SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, ADMIN_SETTINGS_DOC_ID));
    if (!snap.exists()) return null;
    return snap.data() as AdminSettingsDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveAdminSettings(pinEnabled: boolean, pinHash: string, coachingPhone?: string): Promise<void> {
  const path = `${SETTINGS_COLLECTION}/${ADMIN_SETTINGS_DOC_ID}`;
  const payload: {
    pinEnabled: boolean;
    pinHash: string;
    coachingPhone?: string;
    updatedAt: ReturnType<typeof serverTimestamp>;
  } = {
    pinEnabled,
    pinHash: pinHash.slice(0, 128),
    updatedAt: serverTimestamp(),
  };
  if (coachingPhone && coachingPhone.trim()) {
    payload.coachingPhone = coachingPhone.trim().slice(0, 40);
  }

  try {
    await setDoc(doc(db, SETTINGS_COLLECTION, ADMIN_SETTINGS_DOC_ID), payload, { merge: false });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedSampleBiologyExams(): Promise<number> {
  const now = Date.now();
  let created = 0;

  for (const sample of SAMPLE_BIOLOGY_EXAMS) {
    const startIso = new Date(now + sample.offsetStartHours * 3600 * 1000).toISOString();
    const endIso = new Date(now + sample.offsetEndHours * 3600 * 1000).toISOString();
    await createExamInFirestore({
      title: sample.title,
      subject: sample.subject,
      description: sample.description,
      startTime: startIso,
      endTime: endIso,
      durationMinutes: sample.durationMinutes,
      negativeMarking: sample.negativeMarking,
      negativeMarkValue: sample.negativeMarkValue,
      isPublished: true,
      questions: sample.questions,
    });
    created += 1;
  }
  return created;
}

export async function fetchMaterials(): Promise<MaterialDoc[]> {
  try {
    const q = query(collection(db, MATERIALS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MaterialDoc, 'id'>),
    }));
    return list.sort((a, b) => {
      const am = a.createdAt && 'toMillis' in a.createdAt ? a.createdAt.toMillis() : 0;
      const bm = b.createdAt && 'toMillis' in b.createdAt ? b.createdAt.toMillis() : 0;
      return bm - am;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, MATERIALS_COLLECTION);
  }
}

export async function createMaterial(input: {
  title: string;
  subject: string;
  description: string;
  url: string;
  type: MaterialType;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  const trimmedUrl = input.url.trim();
  if (!trimmedUrl.startsWith('https://')) {
    throw new Error('লিংক অবশ্যই https:// দিয়ে শুরু হতে হবে।');
  }

  const materialId = sanitizeIdSegment('mat');
  const payload = {
    title: input.title.trim().slice(0, 160),
    subject: input.subject.trim().slice(0, 100),
    description: input.description.trim().slice(0, 500),
    url: trimmedUrl.slice(0, 500),
    type: input.type,
    createdBy: uid,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, MATERIALS_COLLECTION, materialId), payload);
    return materialId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${MATERIALS_COLLECTION}/${materialId}`);
  }
}

export async function deleteMaterial(materialId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, MATERIALS_COLLECTION, materialId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${MATERIALS_COLLECTION}/${materialId}`);
  }
}

export async function fetchClassResults(): Promise<ClassResultDoc[]> {
  try {
    const q = query(collection(db, CLASS_RESULTS_COLLECTION), limit(200));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ClassResultDoc, 'id'>),
    }));
    return list.sort((a, b) => {
      const am = a.createdAt && 'toMillis' in a.createdAt ? a.createdAt.toMillis() : 0;
      const bm = b.createdAt && 'toMillis' in b.createdAt ? b.createdAt.toMillis() : 0;
      return bm - am;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, CLASS_RESULTS_COLLECTION);
  }
}

export async function createClassResult(input: {
  title: string;
  subject: string;
  studentName: string;
  rollNumber: string;
  score: number;
  totalMarks: number;
  rank: string;
  examDate: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  const classResultId = sanitizeIdSegment('cres');
  const payload = {
    title: input.title.trim().slice(0, 160),
    subject: input.subject.trim().slice(0, 100),
    studentName: input.studentName.trim().slice(0, 100),
    rollNumber: input.rollNumber.trim().slice(0, 40),
    score: Number(input.score),
    totalMarks: Math.max(1, Number(input.totalMarks)),
    rank: input.rank.trim().slice(0, 40),
    examDate: input.examDate.trim().slice(0, 40),
    createdBy: uid,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, CLASS_RESULTS_COLLECTION, classResultId), payload);
    return classResultId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${CLASS_RESULTS_COLLECTION}/${classResultId}`);
  }
}

export async function deleteClassResult(classResultId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, CLASS_RESULTS_COLLECTION, classResultId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${CLASS_RESULTS_COLLECTION}/${classResultId}`);
  }
}
