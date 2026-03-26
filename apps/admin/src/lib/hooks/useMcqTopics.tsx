import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import TopicController from "../controllers/topicController";
// import {
//   deleteTopic,
//   setTopics,
//   updateTopic,
//   clearTopics,
//   addNewTopic,
//   setSingleTopicQuestions,
//   deleteQuestionById,
//   setNewQuestion,
//   updateQuestion,
// } from "../store/Slices/topicSlice";
import { CALLBACK_STATUS } from "../utils/const";
import QuestionController from "../controllers/questionController";
import McqTopicController from "../controllers/mcqTopicController";
import {
  clearMcqTopics,
  setMcqTopics,
  addNewTopic,
  updateTopic,
  deleteTopic,
  setSingleTopic,
  setSingleTopicQuestions,
  deleteQuestionById,
  setNewQuestion,
  updateQuestion,
  clearMcqQuestionsOfTopic,
  decrementTopicQuestionCount,
  incrementTopicQuestionCount,
} from "../store/Slices/mcqTopicSlice";

export const useMcqTopics = (newQueryParams: any) => {
  const stateData = useSelector((state: any) => state?.mcqTopicSlice?.topics);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const createTopicHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in create topic");
        const res: any = await McqTopicController.createTopic(data);
        console.log(res, "res in create topic");
        dispatch(addNewTopic(res?.data));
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
  const updateTopicHandler = useCallback(
    async (
      id: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in update topic");
        const res: any = await McqTopicController.updateTopic(id, data);
        console.log(res, "res in update topic");
        dispatch(updateTopic(res?.data));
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
  const deleteTopicHandler = useCallback(
    async (id: string, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await McqTopicController.deleteTopic(id);
        console.log(res, "res delete topic");
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
        dispatch(deleteTopic(id));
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
      // Clear topics before fetching new ones
      dispatch(clearMcqTopics());
      const res: any = await McqTopicController.getTopics(newQueryParams);
      console.log(res, "res in get mcq topics");
      dispatch(
        setMcqTopics({
          data: res?.data || [],
          pagination: res?.pagination || {},
          queryParams: newQueryParams || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
      // Clear topics on error so old data doesn't show
      dispatch(clearMcqTopics());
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
  console.log(stateData, "stateData in useMcqTopics");
  return {
    isLoading,
    topics: stateData?.data || [],
    pagination: stateData?.pagination || {},
    createTopicHandler,
    deleteTopicHandler,
    updateTopicHandler,
  };
};

export const useSingleMcqTopicQuestions = (
  topicId: string,
  newQueryParams: any
) => {
  console.log(topicId, "topicId in useSingleTopicQuestions");
  const stateData = useSelector(
    (state: any) => state?.mcqTopicSlice?.singleTopicQuestions
  );
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();

  // Use ref to track previous topicId to prevent unnecessary fetches
  const prevTopicIdRef = useRef<string>("");
  // Use ref to track previous query params to detect changes
  const prevQueryParamsRef = useRef<string>("");

  // Memoize query params string to detect changes
  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams]
  );

  const createQuestionHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await McqTopicController.createQuestionOfTopic(data);
        dispatch(setNewQuestion(res?.data));
        // Increment numberOfQuestions for the topic
        if (topicId) {
          dispatch(incrementTopicQuestionCount(topicId));
        }
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string"
            ? error
            : "Failed to create question of topic");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [topicId, dispatch]
  );
  const updateQuestionHandler = useCallback(
    async (
      questionId: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      console.log(
        questionId,
        data,
        "questionId and data in update question handler"
      );
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await McqTopicController.updateQuestionOfTopic(
          questionId,
          data
        );
        console.log(res, "res update question");
        dispatch(updateQuestion(res?.data));
        // dispatch(setSingleQuestion(res?.data));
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
  const deleteQuestionByIdHandler = useCallback(
    async (id: string, callback: (status: string, data?: any) => void) => {
      console.log(id, "id in delete question by id");
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await McqTopicController.deleteQuestionById(id);
        console.log(res, "res delete topic");
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
        dispatch(deleteQuestionById(id));
        // Decrement numberOfQuestions for the topic
        if (topicId) {
          dispatch(decrementTopicQuestionCount(topicId));
        }
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to delete topic");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [topicId, dispatch]
  );
  const handleFetchData = useCallback(async () => {
    if (!topicId) {
      // Clear data if topicId is invalid
      dispatch(clearMcqQuestionsOfTopic());
      return;
    }

    try {
      setIsLoading(true);
      // Clear previous topic's data immediately before fetching
      dispatch(clearMcqQuestionsOfTopic());
      const res: any = await McqTopicController.getQuestionsByTopicId(
        topicId,
        newQueryParams
      );
      console.log(res, "res in get single topic question", newQueryParams);
      dispatch(
        setSingleTopicQuestions({
          data: res?.data || [],
          pagination: res?.pagination || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
      // Clear data on error to prevent showing stale data
      dispatch(clearMcqQuestionsOfTopic());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, topicId, newQueryParams]);
  
  useEffect(() => {
    if (topicId) {
      const topicIdChanged = topicId !== prevTopicIdRef.current;
      const queryParamsChanged =
        queryParamsString !== prevQueryParamsRef.current;

      if (topicIdChanged) {
        // TopicId changed - clear old data and fetch new data
        prevTopicIdRef.current = topicId;
        prevQueryParamsRef.current = queryParamsString;
        // Clear immediately to prevent showing old data
        dispatch(clearMcqQuestionsOfTopic());
        handleFetchData();
      } else if (queryParamsChanged) {
        // Query params changed but topicId is the same - fetch with new params
        prevQueryParamsRef.current = queryParamsString;
        handleFetchData();
      } else if (
        prevTopicIdRef.current === "" &&
        prevQueryParamsRef.current === ""
      ) {
        // Initial load - both refs are empty, fetch data
        prevTopicIdRef.current = topicId;
        prevQueryParamsRef.current = queryParamsString;
        handleFetchData();
      }
    } else {
      // If no topicId, clear the data
      dispatch(clearMcqQuestionsOfTopic());
      prevTopicIdRef.current = "";
      prevQueryParamsRef.current = "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, queryParamsString]);
  console.log(stateData, "stateData in useSingleTopicQuestions");

  // Return data - preserve existing data if it exists
  // Only return empty array if data is explicitly loaded and empty
  const questionsData = Array.isArray(stateData?.data) ? stateData.data : [];

  return {
    deleteQuestionByIdHandler,
    createQuestionHandler,
    updateQuestionHandler,
    isLoading,
    questions: questionsData,
    pagination: stateData?.pagination || {},
    numberOfQuestions: stateData?.numberOfQuestions || 0,
  };
};
