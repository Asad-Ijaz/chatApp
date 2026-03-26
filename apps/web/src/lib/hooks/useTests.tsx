import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import TestsController from "../../controllers/testsController";
import {
  deleteTest,
  setTests,
  updateTest,
  clearTests,
  addNewTest,
  setSingleTest,
  setSubmitAnswer,
  setTestResult,
} from "../store/slices/testsSlice";
import AuthController from "../../controllers/authController";
import { setUser } from "../store/slices/authSlice";
import store from "../store";
import { CALLBACK_STATUS } from "../const";
import {
  setOngoingSessions,
  setOngoingTests,
} from "../store/slices/dashboardSlice";

export const useTests = (newQueryParams?: any) => {
  const stateData = useSelector((state: any) => state?.testsSlice?.tests);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const createTestHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in create test");
        const res: any = await TestsController.createTest(data);
        console.log(res, "res in create test");
        dispatch(addNewTest(res?.data));
        dispatch(setOngoingTests(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res);
      } catch (error: any) {
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const updateTestHandler = useCallback(
    async (
      id: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in update test");
        const res: any = await TestsController.updateTest(id, data);
        console.log(res, "res in update test");
        dispatch(updateTest(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to update test");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  // const deleteTestHandler = useCallback(
  //   async (id: string, callback: (status: string, data?: any) => void) => {
  //     try {
  //       callback && callback(CALLBACK_STATUS.LOADING, true);
  //       const res: any = await TestsController.deleteTest(id);
  //       console.log(res, "res delete topic");
  //        dispatch(deleteTest(res?.data?._id));
  //       callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);

  //     } catch (error: any) {
  //       const errorMessage =
  //         error?.message ||
  //         (typeof error === "string" ? error : "Failed to delete topic");
  //       callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
  //     } finally {
  //       callback && callback(CALLBACK_STATUS.LOADING, false);
  //     }
  //   },
  //   []
  // );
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
      dispatch(clearTests());
      const res: any = await TestsController.getAllTests(newQueryParams);
      console.log(res, "res in getAllTests");
      dispatch(setTests(res?.data));
    } catch (error) {
      console.log("@Error", error);
      // Clear topics on error so old data doesn't show
      dispatch(clearTests());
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
  console.log(stateData, "stateData in useTests");
  return {
    isLoading,
    tests: stateData?.data || [],
    pagination: stateData?.pagination || {},
    questions: stateData?.questions || [],
    createTestHandler,
    // deleteTestHandler,
    updateTestHandler,
  };
};
export const useSingleTest = (testId: string) => {
  console.log(testId, "testId, currentPage");
  const stateData = useSelector((state: any) => state?.testsSlice?.singleTest);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Clear topics before fetching new ones
      // dispatch(clearTests());
      const res: any = await TestsController.getTestQuestionsByTestId(testId);
      console.log(res, "res in getTestQuestionsByTestId");

      // Check if questions are flagged from session
      const session = AuthController.getSession();

      // Handle both cases: res.data is array or res.data has questions property

      dispatch(setSingleTest(res?.data));
    } catch (error) {
      console.log("@Error", error);
    } finally {
      setIsLoading(false);
    }
  }, [testId, dispatch]);

  useEffect(() => {
    if (testId) {
      handleFetchData();
    }
  }, [testId]);

  const handleSubmitTestQuestionAnswer = useCallback(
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

        const resData: any = await TestsController.postTestQuestionAnswer(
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
        console.error("Submit test question answer error:", error);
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
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const resData: any = await TestsController.postEndSession(sessionId);
        console.log(resData, sessionId, "resDatainconsole");
        dispatch(setTestResult(resData?.data));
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
  console.log(stateData, "stateData");
  // Handle both cases: data is array directly or data has questions property
  const testQuestionsArray = Array.isArray(stateData?.data)
    ? stateData.data
    : stateData?.data?.questions || [];

  return {
    isLoading,
    testQuestionsArray,
    handleSubmitTestQuestionAnswer,
    handleEndSession,
    sessionStatus: stateData?.sessionStatus || "",
    paper: stateData?.paper || "",
  };
};
export const useTestResult = (testId: string, queryParams: any) => {
  console.log(testId, queryParams, "testId, queryParams");
  const stateData = useSelector((state: any) => state?.testsSlice?.testResult);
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
  const prevTestIdRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      const isInitialLoad =
        !prevTestIdRef.current || prevTestIdRef.current !== testId;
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
      const res: any = await TestsController.getTestResult(testId, queryParams);
      console.log(res, "res in getTestResult");
      dispatch(setTestResult({ data: res?.data, _id: res?.data?._id }));

      // Update refs after successful fetch
      prevTestIdRef.current = testId;
      prevQueryParamsRef.current = queryParamsString;
    } catch (error) {
      console.log("@Error", error);
    } finally {
      setIsLoading(false);
      setIsParamsLoading(false);
    }
  }, [testId, queryParams, queryParamsString, dispatch]);

  useEffect(() => {
    if (testId) {
      const isInitialLoad =
        !prevTestIdRef.current || prevTestIdRef.current !== testId;
      const isParamsChange =
        prevQueryParamsRef.current !== "" &&
        prevQueryParamsRef.current !== queryParamsString;

      // Fetch on initial load or when queryParams change
      if (isInitialLoad || isParamsChange) {
        handleFetchData();
      }

      // Initialize refs on first render
      if (!prevTestIdRef.current) {
        prevTestIdRef.current = testId;
      }
      if (!prevQueryParamsRef.current) {
        prevQueryParamsRef.current = queryParamsString;
      }
    }
  }, [testId, queryParamsString]);

  console.log(stateData, "stateData");

  return {
    isLoading,
    isParamsLoading,
    testResult: stateData?.data || {},
  };
};
