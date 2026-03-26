'use client'
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import BlogController from "../../controllers/blogController";
import { clearBlogs, clearSingleBlog, setBlogs, setSingleBlog, setTumours } from "../store/slices/blogSlice";
// import { clearBlogs, clearSingleBlog, setBlogs, setSingleBlog } from "";

export const useBlogs = (newQueryParams: any) => {
  const stateBlogsData = useSelector(
    (state: any) => state?.blogSlice?.blogs
  );

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

   

  

  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams]
  );
  
  const stateQueryParamsString = useMemo(
    () => JSON.stringify(stateBlogsData?.queryParams || {}),
    [stateBlogsData?.queryParams]
  );

  const prevQueryParamsRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      dispatch(clearBlogs());
      const res: any = await BlogController.getBlogs(newQueryParams);
      console.log(res,'resis')
      dispatch(
        setBlogs({
          data: res?.data?.blogs || [],
          pagination: res?.data?.pagination || {},
          queryParams: newQueryParams || {},
        })
      );
    } catch (error) {
      console.log("@Error fetching blogs", error);
      dispatch(clearBlogs());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  useEffect(() => {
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
    
    handleFetchData,
  ]);

  return {
    isLoading,
    blogs: stateBlogsData?.data || [],
    pagination: stateBlogsData?.pagination || {},
    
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
      const blogData = res?.blog || res?.data || (res?._id ? res : null);
      dispatch(setSingleBlog(blogData));

    } catch (error) {
      console.log("@Error fetching single blog", error);
      dispatch(clearSingleBlog());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, id]);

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
    totalPages:stateSingleBlogData?.pagination?.totalPages,
    isDataLoaded: stateSingleBlogData?.isDataLoaded,
  };
};

export const useTumours = () => {
  const stateTumoursData = useSelector(
    (state: any) => state?.blogSlice?.tumours
  );

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const res: any = await BlogController.getTumour();
      dispatch(setTumours({ data: res?.data || [] }));
    } catch (error) {
      console.log("@Error fetching tumours", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (!stateTumoursData?.isDataLoaded) {
      handleFetchData();
    }
  }, [stateTumoursData?.isDataLoaded, handleFetchData]);

  return {
    isLoading,
    tumours: stateTumoursData?.data || [],
    isDataLoaded: stateTumoursData?.isDataLoaded,
  };
};
