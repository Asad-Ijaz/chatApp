import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CALLBACK_STATUS } from "../const/index";
import FlashcardsController from "../../controllers/flashcardsController";
import AuthController from "../../controllers/authController";
import { setUser } from "../store/slices/authSlice";
import store from "../store";
import {
  clearFolders,
  clearSingleFlashcard,
  setFolders,
  setSingleFlashcard,
  setSubmitAnswerFlashcard,
  setMicroReport,
  setUserQuestionsFromResponse,
} from "../store/slices/flashCardSlice";
import { clearDashboardProgress } from "../store/slices/dashboardSlice";

export const useFlashcards = (newQueryParams: any) => {
  const stateFoldersData = useSelector(
    (state: any) => state?.flashcardsSlice?.folders,
  );

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams],
  );
  const stateQueryParamsString = useMemo(
    () => JSON.stringify(stateFoldersData?.queryParams || {}),
    [stateFoldersData?.queryParams],
  );

  const prevQueryParamsRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);

      dispatch(clearFolders());
      const res: any = await FlashcardsController.getFolders(newQueryParams);
      console.log(res, "resyyyyy");
      dispatch(
        setFolders({
          data: res?.data?.data || [],
          pagination: res?.pagination || {},
          queryParams: newQueryParams || {},
        }),
      );
    } catch (error) {
      console.log("@Error", error);

      dispatch(clearFolders());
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
        const res: any =
          await FlashcardsController.resetFlashcardSession(sessionId,null);
        console.log(res, "res reset dashboard progress");
        // Clear all dashboard data (stats, ongoing sessions, flagged questions)
        // dispatch(clearDashboardProgress());
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string"
            ? error
            : "Failed to reset dashboard progress");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch],
  );
  useEffect(() => {
    if (queryParamsString !== prevQueryParamsRef.current) {
      prevQueryParamsRef.current = queryParamsString;
      handleFetchData();
    }
  }, [queryParamsString, handleFetchData]);
  console.log(stateFoldersData, "stateFoldersData");
  return {
    isLoading,
    folders: stateFoldersData?.data || [],
    pagination: stateFoldersData?.pagination || {},
    resetSessionHander,
  };
};
export const useSingleFlashcard = (
  flashcardId: string,
  currentPage?: number,
  flashcardQuestionId?: string,
) => {
  console.log(flashcardId, currentPage, "flashcardId, currentPage");
  const stateData = useSelector(
    (state: any) => state?.flashcardsSlice?.singleFlashcard,
  );
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const prevFlashcardIdRef = useRef<string>("");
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

      const res: any =
        await FlashcardsController.startFlashcardSession(flashcardId);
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
            String(questionId),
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
          (item: any) => item.isAttempted === false,
        );
        // If all questions are attempted, default to 0, otherwise use first unattempted
        const initialPage =
          firstUnattemptedIndex !== -1 ? firstUnattemptedIndex : 0;

        dispatch(
          setSingleFlashcard({
            userQuestions: processedQuestions,
            currentPage: initialPage,
            sessionId: sessionId,
            microReport: transformedMicroReport,
          }),
        );
      }
    } catch (error) {
      console.log("@Error", error);
      dispatch(clearSingleFlashcard());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, flashcardId, currentPage]);

  useEffect(() => {
    if (!flashcardId) return;

    // Check if flashcardId or currentPage changed BEFORE updating refs
    const flashcardIdChanged = prevFlashcardIdRef.current !== flashcardId;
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

    // Fetch on initial mount or when flashcardId changes only
    // All questions come from userQuestions array in the API response
    // No need to fetch on page changes - navigation uses cached array
    if (isInitialMount.current || flashcardIdChanged) {
      // Always fetch on initial mount or when flashcardId changes
      prevFlashcardIdRef.current = flashcardId;
      prevCurrentPageRef.current = currentPage;
      isInitialMount.current = false;
      handleFetchData();
    } else if (currentPageChanged) {
      // Just update refs when page changes - no API call needed
      // All questions are already in Redux from initial fetch
      prevFlashcardIdRef.current = flashcardId;
      prevCurrentPageRef.current = currentPage;
    }
  }, [flashcardId, currentPage, handleFetchData]);
  const handleSubmitFlashcardQuestionAnswer = useCallback(
    async (
      questionId: string,
      payload: any,
      buttonType: string,
      callback: (status: string, data?: any) => void,
    ) => {
      try {
        console.log(payload, "payload");
        // Pass button type to show loading on specific button
        callback && callback(CALLBACK_STATUS.LOADING, buttonType);

        // Get sessionId from Redux state
        const currentState = store.getState();
        const sessionId =
          currentState?.flashcardsSlice?.singleFlashcard?.sessionId;

        if (!sessionId) {
          throw new Error("Session ID not found");
        }

        const resData: any =
          await FlashcardsController.postFlashcardQuestionAnswer(
            sessionId,
            payload,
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
            }),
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
                questionId,
              )
                ? currentFlaggedQuestions
                : [...currentFlaggedQuestions, questionId];
            } else {
              // Remove questionId from array
              updatedFlaggedQuestions = currentFlaggedQuestions.filter(
                (id: string) => id !== questionId,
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
              }),
            );
          }
        }

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error: any) {
        console.error("Submit flashcard question answer error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch],
  );
  console.log(stateData, "stateData");
  return {
    isLoading,
    singleFlashcardArray: stateData?.data || [],
    handleSubmitFlashcardQuestionAnswer,
    microReport: stateData?.microReport || {
      correctAnswers: 0,
      incorrectAnswers: 0,
      flagged: 0,
    },
    initialPage: stateData?.currentPage,
  };
};
