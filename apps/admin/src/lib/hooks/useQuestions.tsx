import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import QuestionController from "../controllers/questionController";
import {
  deleteQuestion,
  setQuestions,
  updateQuestion,
  clearQuestions,
  addNewQuestion,
  setSingleQuestion,
} from "../store/Slices/questionSlice";
import { CALLBACK_STATUS } from "../utils/const";

export const useQuestions = (newQueryParams: any) => {
  const stateData = useSelector(
    (state: any) => state?.questionSlice?.questions
  );
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const deleteQuestionHandler = useCallback(
    async (id: string, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await QuestionController.deleteQuestion(id);

        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
        dispatch(deleteQuestion(id));
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to delete topic");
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
      dispatch(clearQuestions());
      const res: any = await QuestionController.getQuestions(newQueryParams);

      dispatch(
        setQuestions({
          data: res?.data || [],
          pagination: res?.pagination || {},
          queryParams: newQueryParams || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
      dispatch(clearQuestions());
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

  return {
    isLoading,
    questions: stateData?.data || [],
    pagination: stateData?.pagination || {},
    deleteQuestionHandler,
  };
};
export const useSingleQuestion = (id: string | null) => {
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const stateData = useSelector(
    (state: any) => state?.questionSlice?.singleQuestion
  );
  const handleFetchData = useCallback(
    async (questionId: string) => {
      try {
        setIsLoading(true);
        const res: any = await QuestionController.getQuestionById(questionId);

        dispatch(setSingleQuestion(res));
      } catch (error) {
        console.log("@Error", error);
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );

  const createQuestionHandler = useCallback(
    async (
      topicId: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await QuestionController.createQuestion(topicId, data);

        dispatch(addNewQuestion(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to create topic");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const updateQuestionHandler = useCallback(
    async (
      questionId: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await QuestionController.updateQuestion(
          questionId,
          data
        );
        console.log(res, "res update question");
        dispatch(updateQuestion(res?.data));
        dispatch(setSingleQuestion(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to update topic");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );

  useEffect(() => {
    // Fetch data if we have an id and either:
    // 1. We don't have any question data yet, OR
    // 2. The current question data doesn't match the id we're looking for
    if (id) {
      const currentQuestionId = stateData?.data?._id;
      if (!currentQuestionId || currentQuestionId !== id) {
        handleFetchData(id);
      }
    }
  }, [id, handleFetchData, stateData?.data?._id]);

  return {
    question: stateData?.data || null,
    isLoading,
    createQuestionHandler,
    updateQuestionHandler,
  };
};
