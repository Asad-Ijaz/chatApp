import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import TestsController from "../../controllers/testsController";

import { CALLBACK_STATUS } from "../const";
import ExamsController from "../../controllers/examsController";
import AuthController from "../../controllers/authController";
import { setUser } from "../store/slices/authSlice";
import store from "../store";
import {
  addNewExam,
  clearExams,
  deleteExam,
  setExamResult,
  setExams,
  setSingleExam,
  setSubmitAnswer,
  updateExam,
} from "../store/slices/examsSlice";
import { setOngoingExams } from "../store/slices/dashboardSlice";

export const useExams = (newQueryParams?: any) => {
  const stateData = useSelector((state: any) => state?.examsSlice?.exams);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const createExamHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in create exam");
        const res: any = await ExamsController.createExam(data);
        console.log(res, "res in create exam");
        dispatch(addNewExam(res?.data));
        dispatch(setOngoingExams(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res);
      } catch (error: any) {
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const updateExamHandler = useCallback(
    async (
      id: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in update exam");
        const res: any = await ExamsController.updateExam(id, data);
        console.log(res, "res in update exam");
        dispatch(updateExam(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to update exam");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const deleteExamHandler = useCallback(
    async (id: string, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await ExamsController.deleteExam(id);
        console.log(res, "res delete exam");
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
        dispatch(deleteExam(id));
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to delete exam");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  // Memoize query params string to prevent unnecessary re-renders
  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams]
  );
  const stateQueryParamsString = useMemo(
    () => JSON.stringify(stateData?.queryParams || {}),
    [stateData?.queryParams]
  );

  // Use ref to track previous query params to prevent infinite loops
  const prevQueryParamsRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Clear topics before fetching new ones
      dispatch(clearExams());
      const res: any = await ExamsController.getAllExams(newQueryParams);
      console.log(res, "res in getAllExams");
      dispatch(setExams(res?.data));
    } catch (error) {
      console.log("@Error", error);
      // Clear topics on error so old data doesn't show
      dispatch(clearExams());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  useEffect(() => {
    // Only fetch if query params actually changed
    if (queryParamsString !== prevQueryParamsRef.current) {
      prevQueryParamsRef.current = queryParamsString;

      if (
        !stateData?.isDataLoaded ||
        queryParamsString !== stateQueryParamsString
      ) {
        handleFetchData();
      }
    }
  }, [
    queryParamsString,
    stateQueryParamsString,
    stateData?.isDataLoaded,
    handleFetchData,
  ]);
  console.log(stateData, "stateData in useExams");
  return {
    isLoading,
    exams: stateData?.data || [],
    pagination: stateData?.pagination || {},
    questions: stateData?.questions || [],
    createExamHandler,
    deleteExamHandler,
    updateExamHandler,
  };
};
export const useSingleExam = (examId: string) => {
  console.log(examId, "examId, currentPage");
  const stateData = useSelector((state: any) => state?.examsSlice?.singleExam);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Clear topics before fetching new ones
      // dispatch(clearTests());
      const res: any = await ExamsController.getExamQuestionsByExamId(examId);
      console.log(res, "res in getExamQuestionsByExamId");

      // Check if questions are flagged from session
      const session = AuthController.getSession();

      dispatch(setSingleExam(res?.data));
    } catch (error) {
      console.log("@Error", error);
    } finally {
      setIsLoading(false);
    }
  }, [examId, dispatch]);

  useEffect(() => {
    if (examId) {
      handleFetchData();
    }
  }, [examId]);

  const handleSubmitExamQuestionAnswer = useCallback(
    async (
      questionId: string,
      payload: any,
      buttonType: string,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        console.log(payload, "payload");
        // Pass button type to show loading on specific button
        callback && callback(CALLBACK_STATUS.LOADING, buttonType);

        const resData: any = await ExamsController.postExamQuestionAnswer(
          questionId,
          payload
        );
        console.log(resData, questionId, "resDatainconsole");

        // Only dispatch the relevant fields based on what was submitted
        // This prevents flagging from clearing answer and vice versa
        if (buttonType === "flag") {
          const isFlagged = resData?.data?.isFlagged;
          // Only update flag status
          dispatch(
            setSubmitAnswer({
              questionId: questionId,
              isFlagged: isFlagged,
            })
          );

          // Update session's flashcardFlaggedQuestions array immediately
          const session = AuthController.getSession();
          if (session?.user) {
            const currentFlaggedQuestions =
              session.user.flashcardFlaggedQuestions || [];
            let updatedFlaggedQuestions: string[];

            if (isFlagged) {
              // Add questionId to array if not already present
              updatedFlaggedQuestions = currentFlaggedQuestions.includes(
                questionId
              )
                ? currentFlaggedQuestions
                : [...currentFlaggedQuestions, questionId];
            } else {
              // Remove questionId from array
              updatedFlaggedQuestions = currentFlaggedQuestions.filter(
                (id: string) => id !== questionId
              );
            }

            // Update session with new array
            AuthController.updateSession({
              user: {
                ...session.user,
                flashcardFlaggedQuestions: updatedFlaggedQuestions,
              },
            });

            // Also update Redux state so component re-renders
            const currentReduxUser = store.getState()?.Auth?.user;
            dispatch(
              setUser({
                ...currentReduxUser,
                flashcardFlaggedQuestions: updatedFlaggedQuestions,
              })
            );
          }
        } else {
          // Only update answer-related fields
          dispatch(
            setSubmitAnswer({
              questionId: questionId,
              isCorrect: resData?.data?.isCorrect,
              correctAnswer: resData?.data?.correctAnswer,
              userAnswer: resData?.data?.userAnswer,
              sessionCompleted: resData?.data?.sessionCompleted,
            })
          );
        }

        callback && callback(CALLBACK_STATUS.SUCCESS, resData);
      } catch (error: any) {
        console.error("Submit exam question answer error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  const handleEndSession = useCallback(
    async (
      sessionId: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const resData: any = await ExamsController.postEndSession(
          sessionId,
          data
        );
        console.log(resData, sessionId, "resDatainconsole");
        dispatch(setExamResult(resData?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error: any) {
        console.error("End session error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error?.message);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  const handleTerminateSession = useCallback(
    async (
      sessionId: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const resData: any = await ExamsController.postTerminateSession(
          sessionId,
          data
        );
        console.log(resData, sessionId, "resDatainconsole");
        dispatch(setExamResult(resData?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error: any) {
        console.error("Terminate session error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error?.message);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  console.log(stateData, "stateData");
  // Handle both cases: data is array directly or data has questions property
  const examQuestionsArray = Array.isArray(stateData?.data)
    ? stateData.data
    : stateData?.data?.questions || [];

  return {
    isLoading,
    examQuestionsArray,
    handleSubmitExamQuestionAnswer,
    handleEndSession,
    handleTerminateSession,
    timeInfo: stateData?.timeInfo || {},
    paper: stateData?.paper || "",
  };
};
export const useExamResult = (examId: string, queryParams: any) => {
  console.log(examId, queryParams, "examId, queryParams");
  const stateData = useSelector((state: any) => state?.examsSlice?.examResult);
  const [isLoading, setIsLoading] = useState(false);
  const [isParamsLoading, setIsParamsLoading] = useState(false);
  const dispatch = useDispatch();

  // Memoize query params string to detect changes properly
  const queryParamsString = useMemo(
    () => JSON.stringify(queryParams || {}),
    [queryParams]
  );

  // Track previous query params to detect changes
  const prevQueryParamsRef = useRef<string>("");
  const prevExamIdRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      const isInitialLoad =
        !prevExamIdRef.current || prevExamIdRef.current !== examId;
      const isParamsChange =
        prevQueryParamsRef.current !== "" &&
        prevQueryParamsRef.current !== queryParamsString;

      // Set appropriate loading state
      if (isInitialLoad) {
        setIsLoading(true);
      } else if (isParamsChange) {
        setIsParamsLoading(true);
      }

      console.log("Fetching with queryParams:", queryParams);
      const res: any = await ExamsController.getExamResult(examId, queryParams);
      console.log(res, "res in getExamResult");
      dispatch(setExamResult({ data: res?.data, _id: res?.data?._id }));

      // Update refs after successful fetch
      prevExamIdRef.current = examId;
      prevQueryParamsRef.current = queryParamsString;
    } catch (error) {
      console.log("@Error", error);
    } finally {
      setIsLoading(false);
      setIsParamsLoading(false);
    }
  }, [examId, queryParams, queryParamsString, dispatch]);

  useEffect(() => {
    if (examId) {
      const isInitialLoad =
        !prevExamIdRef.current || prevExamIdRef.current !== examId;
      const isParamsChange =
        prevQueryParamsRef.current !== "" &&
        prevQueryParamsRef.current !== queryParamsString;

      // Fetch on initial load or when queryParams change
      if (isInitialLoad || isParamsChange) {
        handleFetchData();
      }

      // Initialize refs on first render
      if (!prevExamIdRef.current) {
        prevExamIdRef.current = examId;
      }
      if (!prevQueryParamsRef.current) {
        prevQueryParamsRef.current = queryParamsString;
      }
    }
  }, [examId, queryParamsString, handleFetchData]);

  console.log(stateData, "stateData");

  return {
    isLoading,
    isParamsLoading,
    examResult: stateData?.data || {},
  };
};
// export const useExamResult = (examId: string) => {
//   console.log(examId, "examId, currentPage");
//   const stateData = useSelector((state: any) => state?.examsSlice?.examResult);
//   const [isLoading, setIsLoading] = useState(false);
//   const dispatch = useDispatch();

//   const handleFetchData = useCallback(async () => {
//     try {
//       setIsLoading(true);
//       const res: any = await ExamsController.getExamResult(examId);
//       console.log(res, "res in getExamResult");
//       dispatch(setExamResult({ data: res?.data, _id: res?.data?._id }));
//     } catch (error) {
//       console.log("@Error", error);
//     } finally {
//       setIsLoading(false);
//     }
//   }, [examId]);

//   useEffect(() => {
//     if (examId && JSON.stringify(stateData?._id) !== JSON.stringify(examId)) {
//       handleFetchData();
//     }
//   }, [examId]);

//   console.log(stateData, "stateData");

//   return {
//     isLoading,
//     examResult: stateData?.data || {},
//   };
// };
