import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CALLBACK_STATUS } from "../utils/const";
import BlogController from "../controllers/blogController";
import { addNewBlog, clearBlogs, clearSingleBlog, deleteBlog, setBlogs, setSingleBlog, updateBlog } from "../store/Slices/blogSlice";

export const useBlogs = (newQueryParams: any) => {
  const stateBlogsData = useSelector(
    (state: any) => state?.blogSlice?.blogs
  );

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const createBlogHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in create blog");
        const res: any = await BlogController.createBlog(data);
        console.log(res, "res in create blog");
        dispatch(addNewBlog(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to create blog");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const updateBlogHandler = useCallback(
    async (
      id: string,
      data: any,
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        console.log(data, "data in update topic");
        const res: any = await BlogController.updateBlog(id, data);
        console.log(res, "res in update topic");
        dispatch(updateBlog(res?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to update blog");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
  const deleteBlogHandler = useCallback(
    async (id: string, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await BlogController.deleteBlog(id);
        console.log(res, "res delete blog");
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
        dispatch(deleteBlog(id));
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to delete blog");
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
    () => JSON.stringify(stateBlogsData?.queryParams || {}),
    [stateBlogsData?.queryParams]
  );

  // Use ref to track previous query params to prevent infinite loops
  const prevQueryParamsRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Clear topics before fetching new ones
      dispatch(clearBlogs());
      const res: any = await BlogController.getBlogs(newQueryParams);
      console.log(res, "res in get blogs");
      dispatch(
        setBlogs({
          data: res?.blogs || [],
          pagination: res?.pagination || {},
          queryParams: newQueryParams || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
      // Clear topics on error so old data doesn't show
      dispatch(clearBlogs());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  useEffect(() => {
    // Only fetch if query params actually changed
    if (queryParamsString !== prevQueryParamsRef.current) {
      prevQueryParamsRef.current = queryParamsString;

      if (
        !stateBlogsData?.isDataLoaded ||
        queryParamsString !== stateQueryParamsString
      ) {
        handleFetchData();
      }
    }
  }, [
    queryParamsString,
    stateQueryParamsString,
    stateBlogsData?.isDataLoaded,
    handleFetchData,
  ]);

  return {
    isLoading,
    blogs: stateBlogsData?.data || [],
    pagination: stateBlogsData?.pagination || {},
    createBlogHandler,
    updateBlogHandler,
    deleteBlogHandler,
  };
};

export const useSingleBlog = (id?: string | null) => {
  const stateSingleBlogData = useSelector(
    (state: any) => state?.blogSlice?.singleBlog
  );

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleFetchData = useCallback(async () => {
    if (!id) {
      dispatch(clearSingleBlog());
      return;
    }

    try {
      setIsLoading(true);
      const res: any = await BlogController.getBlogById(id);
      // Safely handle different response structures (res.blog, res.data, or top-level res)
      const blogData = res?.blog || res?.data || (res?._id ? res : null);
      dispatch(setSingleBlog(blogData));
    } catch (error) {
      console.log("@Error fetching single blog", error);
      dispatch(clearSingleBlog());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, id]);

  const createBlogHandler = useCallback(
    async (data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await BlogController.createBlog(data);
        dispatch(addNewBlog(res?.data || res?.blog));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        callback && callback(CALLBACK_STATUS.ERROR, error?.message || "Failed to create blog");
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );

  const updateBlogHandler = useCallback(
    async (blogId: string, data: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await BlogController.updateBlog(blogId, data);
        dispatch(updateBlog(res?.data || res?.blog));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        callback && callback(CALLBACK_STATUS.ERROR, error?.message || "Failed to update blog");
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (id) {
      handleFetchData();
    } else {
      dispatch(clearSingleBlog());
    }
    return () => {
      dispatch(clearSingleBlog());
    };
  }, [id, handleFetchData, dispatch]);

  return {
    isLoading,
    blog: stateSingleBlogData?.data,
    isDataLoaded: stateSingleBlogData?.isDataLoaded,
    createBlogHandler,
    updateBlogHandler,
  };
};

// export const useSingleTopicQuestions = (
//   topicId: string,
//   newQueryParams: any
// ) => {
//   const stateData = useSelector(
//     (state: any) => state?.topicSlice?.singleTopicQuestions
//   );
//   const [isLoading, setIsLoading] = useState(false);
//   const dispatch = useDispatch();

//   const prevTopicIdRef = useRef<string>("");
//   // Use ref to track previous query params to detect changes
//   const prevQueryParamsRef = useRef<string>("");

//   // Memoize query params string to detect changes
//   const queryParamsString = useMemo(
//     () => JSON.stringify(newQueryParams || {}),
//     [newQueryParams]
//   );

//   const createQuestionHandler = useCallback(
//     async (data: any, callback: (status: string, data?: any) => void) => {
//       console.log(data, "data in create question");
//       try {
//         callback && callback(CALLBACK_STATUS.LOADING, true);
//         const res: any = await TopicController.createQuestionOfTopic(data);
//         console.log(res, "res in create question");
//         dispatch(setNewQuestion(res?.data));
//         // Increment numberOfQuestions for the topic
//         if (topicId) {
//           dispatch(incrementTopicQuestionCount(topicId));
//         }
//         callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
//       } catch (error: any) {
//         const errorMessage =
//           error?.message ||
//           (typeof error === "string"
//             ? error
//             : "Failed to create question of topic");
//         callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
//       } finally {
//         callback && callback(CALLBACK_STATUS.LOADING, false);
//       }
//     },
//     [topicId, dispatch]
//   );
//   const updateQuestionHandler = useCallback(
//     async (
//       questionId: string,
//       data: any,
//       callback: (status: string, data?: any) => void
//     ) => {
//       try {
//         callback && callback(CALLBACK_STATUS.LOADING, true);
//         const res: any = await TopicController.updateQuestionOfTopic(
//           questionId,
//           data
//         );
//         dispatch(updateQuestion(res?.data));
//         callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
//       } catch (error: any) {
//         const errorMessage =
//           error?.message ||
//           (typeof error === "string" ? error : "Failed to update topic");
//         callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
//       } finally {
//         callback && callback(CALLBACK_STATUS.LOADING, false);
//       }
//     },
//     []
//   );
//   const deleteQuestionByIdHandler = useCallback(
//     async (id: string, callback: (status: string, data?: any) => void) => {
//       try {
//         callback && callback(CALLBACK_STATUS.LOADING, true);
//         const res: any = await TopicController.deleteQuestionById(id);

//         callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
//         dispatch(deleteQuestionById(id));
//         // Decrement numberOfQuestions for the topic
//         if (topicId) {
//           dispatch(decrementTopicQuestionCount(topicId));
//         }
//       } catch (error: any) {
//         const errorMessage =
//           error?.message ||
//           (typeof error === "string" ? error : "Failed to delete topic");
//         callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
//       } finally {
//         callback && callback(CALLBACK_STATUS.LOADING, false);
//       }
//     },
//     [topicId, dispatch]
//   );
//   const handleFetchData = useCallback(async () => {
//     console.log(topicId, "topicId in get questions by topic id");
//     if (!topicId) {
//       dispatch(clearSingleTopicQuestions());
//       return;
//     }

//     try {
//       setIsLoading(true);
//       dispatch(clearSingleTopicQuestions());
//       const res: any = await TopicController.getQuestionsByTopicId(
//         topicId,
//         newQueryParams
//       );
//       console.log(
//         res,
//         "res in get questions by topic idres in get questions by topic id",
//         newQueryParams
//       );
//       dispatch(
//         setSingleTopicQuestions({
//           data: res?.data || [],
//           pagination: res?.pagination || {},
//         })
//       );
//     } catch (error) {
//       console.log("@Error", error);
//       dispatch(clearSingleTopicQuestions());
//     } finally {
//       setIsLoading(false);
//     }
//   }, [dispatch, topicId, newQueryParams]);

//   useEffect(() => {
//     if (topicId) {
//       const topicIdChanged = topicId !== prevTopicIdRef.current;
//       const queryParamsChanged =
//         queryParamsString !== prevQueryParamsRef.current;

//       if (topicIdChanged) {
//         // TopicId changed - clear old data and fetch new data
//         prevTopicIdRef.current = topicId;
//         prevQueryParamsRef.current = queryParamsString;
//         // Clear immediately to prevent showing old data
//         dispatch(clearSingleTopicQuestions());
//         handleFetchData();
//       } else if (queryParamsChanged) {
//         // Query params changed but topicId is the same - fetch with new params
//         prevQueryParamsRef.current = queryParamsString;
//         handleFetchData();
//       } else if (
//         prevTopicIdRef.current === "" &&
//         prevQueryParamsRef.current === ""
//       ) {
//         // Initial load - both refs are empty, fetch data
//         prevTopicIdRef.current = topicId;
//         prevQueryParamsRef.current = queryParamsString;
//         handleFetchData();
//       }
//     } else {
//       // If no topicId, clear the data
//       dispatch(clearSingleTopicQuestions());
//       prevTopicIdRef.current = "";
//       prevQueryParamsRef.current = "";
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [topicId, queryParamsString]);

//   const questionsData = Array.isArray(stateData?.data) ? stateData.data : [];

//   return {
//     deleteQuestionByIdHandler,
//     createQuestionHandler,
//     updateQuestionHandler,
//     isLoading,
//     questions: questionsData,
//     pagination: stateData?.pagination || {},
//     numberOfQuestions: stateData?.numberOfQuestions || 0,
//   };
// };
