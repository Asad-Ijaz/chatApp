import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTumourPracticeSession,
  clearTumours,
  setTumourPracticeSession,
  setTumours,
  removeLastTumour,
  setSubmitAnswer,
  setMicroReport,
  setUserQuestionsFromResponse,
} from "../store/slices/tumoursSlice";
import TumourController from "../../controllers/tumourController";
import AuthController from "../../controllers/authController";
import { setUser } from "../store/slices/authSlice";
import store from "../store";
import { CALLBACK_STATUS } from "../const";

export const useTumours = (newQueryParams: any) => {
  const stateData = useSelector((state: any) => state?.tumoursSlice?.tumours);

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams]
  );
  const stateQueryParamsString = useMemo(
    () => JSON.stringify(stateData?.queryParams || {}),
    [stateData?.queryParams]
  );

  const prevQueryParamsRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);

      dispatch(clearTumours());
      const res: any = await TumourController.getTumours(newQueryParams);
      console.log(res, "resyyyyy");
      dispatch(setTumours(res?.data));
    } catch (error) {
      console.log("@Error", error);

      dispatch(clearTumours());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  const resetSessionHander = useCallback(
    async (
      sessionId: string,
      callback: (status: string, data?: any) => void,
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await TumourController.resetTumourSession(sessionId,null);
        console.log(res, "res reset tumour session");
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string"
            ? error
            : "Failed to reset tumour session");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [],
  );

  useEffect(() => {
    if (queryParamsString !== prevQueryParamsRef.current) {
      prevQueryParamsRef.current = queryParamsString;
      handleFetchData();
    }
  }, [queryParamsString, handleFetchData]);
  console.log(stateData, "stateData");
  return {
    isLoading,
    tumours: stateData?.data?.data || [],
    pagination: stateData?.pagination || {},
    resetSessionHander,
  };
};
export const useTumourPracticeSession = (
  tumourId: string,
  currentPage?: number,
  tumourQuestionId?: string
) => {
  console.log(tumourId, currentPage, "tumourId, currentPage");
  const stateData = useSelector(
    (state: any) => state?.tumoursSlice?.tumourPracticeSession
  );
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const prevTumourIdRef = useRef<string>("");
  const prevCurrentPageRef = useRef<number | undefined>(undefined);
  const isInitialMount = useRef<boolean>(true);
  const stateDataRef = useRef(stateData);

  // Keep ref updated with latest state data
  useEffect(() => {
    stateDataRef.current = stateData;
  }, [stateData]);

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);

      const res: any = await TumourController.startPracticeSession(tumourId);
      console.log(res, "resyyyyy");

      // Extract session, userQuestions array, and microReport from new API response structure
      const session = res?.data?.session;
      const sessionId = session?._id;
      const userQuestions = session?.userQuestions || [];
      const microReport = session?.microReport;

      // Transform microReport structure: flaggedQuestions -> flagged
      const transformedMicroReport = microReport
        ? {
            correctAnswers: microReport.correctAnswers || 0,
            incorrectAnswers: microReport.incorrectAnswers || 0,
            flagged: microReport.flaggedQuestions || 0,
          }
        : undefined;

      // Always update microReport in Redux if it exists in response
      if (transformedMicroReport) {
        dispatch(setMicroReport(transformedMicroReport));
      }

      // Store all userQuestions in Redux if they exist
      if (userQuestions && userQuestions.length > 0) {
        // Check if questions are flagged from session
        const authSession = AuthController.getSession();
        const flashcardFlaggedQuestions =
          authSession?.user?.flashcardFlaggedQuestions || [];

        // Map userQuestions and update isFlagged based on flashcardFlaggedQuestions
        const processedQuestions = userQuestions.map((item: any) => {
          const questionId = item?.questionId?._id || item?.questionId?.id;
          const isQuestionFlaggedInSession = flashcardFlaggedQuestions.includes(
            String(questionId)
          );

          // Update isFlagged if question is in flagged array
          if (isQuestionFlaggedInSession && !item.isFlagged) {
            item.isFlagged = true;
            if (item.questionId) {
              item.questionId = {
                ...item.questionId,
                isFlagged: true,
              };
            }
          }

          return item;
        });

        // Find first unattempted question index
        const firstUnattemptedIndex = processedQuestions.findIndex(
          (item: any) => item.isAttempted === false
        );
        // If all questions are attempted, default to 0, otherwise use first unattempted
        const initialPage =
          firstUnattemptedIndex !== -1 ? firstUnattemptedIndex : 0;

        dispatch(
            setTumourPracticeSession({
            userQuestions: processedQuestions,
            currentPage: initialPage,
            sessionId: sessionId,
            microReport: transformedMicroReport,
          })
        );
      }
    } catch (error) {
      console.log("@Error", error);
      dispatch(clearTumourPracticeSession());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, tumourId, currentPage]);

  useEffect(() => {
    if (!tumourId) return;

    // Check if tumourId or currentPage changed BEFORE updating refs
    const tumourIdChanged = prevTumourIdRef.current !== tumourId;
    const currentPageChanged = prevCurrentPageRef.current !== currentPage;
    const isGoingBackward =
      prevCurrentPageRef.current !== undefined &&
      currentPage !== undefined &&
      currentPage < prevCurrentPageRef.current;

    // Check if data for currentPage already exists in cache
    const cachedData = stateData?.data || [];
    const hasDataForCurrentPage =
      currentPage !== undefined &&
      currentPage >= 0 &&
      currentPage < cachedData.length;

    // Fetch on initial mount or when values change
    // But skip API call if:
    // 1. Going backward (we already have the data in cache)
    // 2. Data for currentPage already exists in cache
    if (isInitialMount.current || tumourIdChanged) {
      // Always fetch on initial mount or when tumourId changes
      prevTumourIdRef.current = tumourId;
      prevCurrentPageRef.current = currentPage;
      isInitialMount.current = false;
      handleFetchData();
    } else if (currentPageChanged) {
      // Just update refs when page changes - no API call needed
      // All questions are already in Redux from initial fetch (userQuestions array)
      prevTumourIdRef.current = tumourId;
      prevCurrentPageRef.current = currentPage;
    }
  }, [tumourId, currentPage, handleFetchData]);
  const handleSubmitTumourQuestionAnswer = useCallback(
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

        // Get sessionId from Redux state
        const currentState = store.getState();
        const sessionId = currentState?.tumoursSlice?.tumourPracticeSession?.sessionId;

        if (!sessionId) {
          throw new Error("Session ID not found");
        }

        const resData: any = await TumourController.postTumourQuestionAnswer(
          sessionId,
          payload
        );
        console.log(resData, "resDatainconsole");

        // Extract session, userQuestions array, and microReport from submit response
        const session = resData?.data?.session;
        const userQuestions = session?.userQuestions || [];
        const microReport = session?.microReport;

        // Transform microReport structure: flaggedQuestions -> flagged
        const transformedMicroReport = microReport
          ? {
              correctAnswers: microReport.correctAnswers || 0,
              incorrectAnswers: microReport.incorrectAnswers || 0,
              flagged: microReport.flaggedQuestions || 0,
            }
          : undefined;

        // Update microReport from response if available
        if (transformedMicroReport) {
          dispatch(setMicroReport(transformedMicroReport));
        }

        // Update userQuestions array from response if available
        if (userQuestions && userQuestions.length > 0) {
          dispatch(
            setUserQuestionsFromResponse({
              userQuestions: userQuestions,
            })
          );
        }

        // Handle flagging - update session's flashcardFlaggedQuestions array
        if (buttonType === "flag") {
          const isFlagged = resData?.data?.isFlagged;
          // Update session's flashcardFlaggedQuestions array immediately
          const authSession = AuthController.getSession();
          if (authSession?.user) {
            const currentFlaggedQuestions =
              authSession.user.flashcardFlaggedQuestions || [];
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
                ...authSession.user,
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
        }

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error: any) {
        console.error("Submit tumour question answer error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  console.log(stateData, "stateData");
  return {
    isLoading,
    tumourPracticeSessionArray: stateData?.data || [],
    handleSubmitTumourQuestionAnswer,
    microReport: stateData?.microReport || {
      correctAnswers: 0,
      incorrectAnswers: 0,
      flagged: 0,
    },
    initialPage: stateData?.currentPage,
  };
};
