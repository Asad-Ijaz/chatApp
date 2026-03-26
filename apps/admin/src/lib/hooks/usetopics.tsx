import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import TopicController from "../controllers/topicController";
import {
  deleteTopic,
  deleteFolder,
  updateTopic,
  addNewTopic,
  setSingleTopicQuestions,
  deleteQuestionById,
  setNewQuestion,
  updateQuestion,
  clearSingleTopicQuestions,
  decrementTopicQuestionCount,
  incrementTopicQuestionCount,
  clearFolders,
  setFolders,
  addNewFolder,
} from "../store/Slices/topicSlice";
import { CALLBACK_STATUS } from "../utils/const";
import McqTopicController from "../controllers/mcqTopicController";

export const useTopics = (newQueryParams: any) => {
  const stateFoldersData = useSelector(
    (state: any) => state?.topicSlice?.folders
  );

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const createFolderHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in create folder");
        const res: any = await TopicController.createFolder(data);
        console.log(res, "res in create folder");
        dispatch(addNewFolder(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to create folder");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const createTopicHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in create topic");
        const res: any = await TopicController.createTopic(data);
        console.log(res, "res in create topic");
        // Ensure folderId is included in the payload if it was in the request
        const topicPayload = {
          ...res?.data,
          folderId:
            res?.data?.folderId ||
            res?.data?.folder?._id ||
            res?.data?.folder?.id ||
            data?.folderId,
        };
        dispatch(addNewTopic(topicPayload));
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
        const res: any = await TopicController.updateTopic(id, data);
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
        const res: any = await TopicController.deleteTopic(id);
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
  const deleteFolderHandler = useCallback(
    async (id: string, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await TopicController.deleteFolder(id);
        console.log(res, "res delete folder");
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
        dispatch(deleteFolder(id));
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to delete folder");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams]
  );
  const stateQueryParamsString = useMemo(
    () => JSON.stringify(stateFoldersData?.queryParams || {}),
    [stateFoldersData?.queryParams]
  );

  // Use ref to track previous query params to prevent infinite loops
  const prevQueryParamsRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Clear topics before fetching new ones
      dispatch(clearFolders());
      const res: any = await TopicController.getFolders(newQueryParams);
      console.log(res, "res in get topics");
      dispatch(
        setFolders({
          data: res?.data || [],
          pagination: res?.pagination || {},
          queryParams: newQueryParams || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
      // Clear topics on error so old data doesn't show
      dispatch(clearFolders());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  useEffect(() => {
    // Only fetch if query params actually changed
    if (queryParamsString !== prevQueryParamsRef.current) {
      prevQueryParamsRef.current = queryParamsString;

      if (
        !stateFoldersData?.isDataLoaded ||
        queryParamsString !== stateQueryParamsString
      ) {
        handleFetchData();
      }
    }
  }, [
    queryParamsString,
    stateQueryParamsString,
    stateFoldersData?.isDataLoaded,
    handleFetchData,
  ]);

  return {
    isLoading,
    folders: stateFoldersData?.data || [],
    pagination: stateFoldersData?.pagination || {},
    createFolderHandler,
    createTopicHandler,
    deleteTopicHandler,
    deleteFolderHandler,
    updateTopicHandler,
  };
};

export const useSingleTopicQuestions = (
  topicId: string,
  newQueryParams: any
) => {
  const stateData = useSelector(
    (state: any) => state?.topicSlice?.singleTopicQuestions
  );
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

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
      console.log(data, "data in create question");
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await TopicController.createQuestionOfTopic(data);
        console.log(res, "res in create question");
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
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await TopicController.updateQuestionOfTopic(
          questionId,
          data
        );
        dispatch(updateQuestion(res?.data));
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
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await TopicController.deleteQuestionById(id);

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
    console.log(topicId, "topicId in get questions by topic id");
    if (!topicId) {
      dispatch(clearSingleTopicQuestions());
      return;
    }

    try {
      setIsLoading(true);
      dispatch(clearSingleTopicQuestions());
      const res: any = await TopicController.getQuestionsByTopicId(
        topicId,
        newQueryParams
      );
      console.log(
        res,
        "res in get questions by topic idres in get questions by topic id",
        newQueryParams
      );
      dispatch(
        setSingleTopicQuestions({
          data: res?.data || [],
          pagination: res?.pagination || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
      dispatch(clearSingleTopicQuestions());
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
        dispatch(clearSingleTopicQuestions());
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
      dispatch(clearSingleTopicQuestions());
      prevTopicIdRef.current = "";
      prevQueryParamsRef.current = "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, queryParamsString]);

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
