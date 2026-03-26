import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { usePathname } from "next/navigation";

import DashboardController from "../../controllers/dashboardController";
import {
  setStats,
  setOngoingSessions,
  clearDashboardStats,
  removeOngoingSession,
  setFlaggedQuestions,
  clearFlaggedQuestions,
  clearDashboardProgress,
  setExamDate,
} from "../store/slices/dashboardSlice";
import { CALLBACK_STATUS } from "../const";

export const useDashboardStats = (newQueryParams: any) => {
  const stateData = useSelector((state: any) => state?.Dashboard?.stats);

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const pathname = usePathname();
  const prevPathnameRef = useRef<string | null>(null);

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
      // Clear dashboard stats before fetching new ones
      dispatch(clearDashboardStats());
      const res: any = await DashboardController.getStats(newQueryParams);
      console.log(res, "resyyyyy");
      dispatch(setStats(res?.data));
    } catch (error) {
      console.log("@Error", error);
      // Clear dashboard stats on error so old data doesn't show
      dispatch(clearDashboardStats());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);
  const resetDashboardProgress = useCallback(
    async (callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await DashboardController.resetDashboardProgress();
        console.log(res, "res reset dashboard progress");
        // Clear all dashboard data (stats, ongoing sessions, flagged questions)
        dispatch(clearDashboardProgress());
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
    [dispatch]
  );
  useEffect(() => {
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

  // Refetch on mount and when pathname changes
  useEffect(() => {
    const currentPathname = pathname || "";
    const prevPathname = prevPathnameRef.current;

    // On first mount (prevPathname is null) or when pathname changes
    if (prevPathname === null || prevPathname !== currentPathname) {
      prevPathnameRef.current = currentPathname;
      handleFetchData();
    }
  }, [pathname, handleFetchData]);

  console.log(stateData, "stateData");
  return {
    isLoading,
    stats: stateData?.data || {},
    resetDashboardProgress,
  };
};
export const useDashboardOngoingSesstions = (newQueryParams: any) => {
  const stateData = useSelector(
    (state: any) => state?.Dashboard?.ongoingSessions
  );
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const pathname = usePathname();
  const prevPathnameRef = useRef<string | null>(null);

  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams]
  );
  const stateQueryParamsString = useMemo(
    () => JSON.stringify(stateData?.queryParams || {}),
    [stateData?.queryParams]
  );

  const prevQueryParamsRef = useRef<string>("");
  const deleteTestHandler = useCallback(
    async (id: string, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res: any = await DashboardController.deleteOngoingSession(id);
        console.log(res, "res delete topic");
        dispatch(removeOngoingSession(res?.data?._id));
        // Refetch data to ensure consistency with server
        const updatedRes: any = await DashboardController.getOngoingSessions();
        dispatch(setOngoingSessions(updatedRes?.data));
        callback && callback(CALLBACK_STATUS.SUCCESS, res?.message);
      } catch (error: any) {
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Failed to delete topic");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);

      dispatch(clearDashboardStats());
      const res: any = await DashboardController.getOngoingSessions();
      console.log(res, "resyyyyy");
      dispatch(setOngoingSessions(res?.data));
    } catch (error) {
      console.log("@Error", error);

      dispatch(clearDashboardStats());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  // Handle query params changes
  useEffect(() => {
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

  // Refetch on mount and when pathname changes
  useEffect(() => {
    const currentPathname = pathname || "";
    const prevPathname = prevPathnameRef.current;

    // On first mount (prevPathname is null) or when pathname changes
    if (prevPathname === null || prevPathname !== currentPathname) {
      prevPathnameRef.current = currentPathname;
      handleFetchData();
    }
  }, [pathname, handleFetchData]);
  console.log(stateData, "stateDatasssss");
  return {
    isLoading,
    ongoingTests: stateData?.ongoingTests || [],
    ongoingExams: stateData?.ongoingExams || [],
    deleteTestHandler,
  };
};
export const useFlaggedQuestions = (newQueryParams: any) => {
  const stateData = useSelector(
    (state: any) => state?.Dashboard?.flaggedQuestions
  );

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
      const res: any =
        await DashboardController.getFlaggedQuestions(newQueryParams);
      dispatch(
        setFlaggedQuestions({ data: res?.data, queryParams: newQueryParams })
      );
    } catch (error) {
      console.log("@Error", error);
      dispatch(clearFlaggedQuestions());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  useEffect(() => {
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
    flaggedQuestionsData: stateData?.data || {},
  };
};

export const useExamDate = () => {
  const examDate = useSelector((state: any) => state?.Dashboard?.examDate);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleFetchExamDate = useCallback(async () => {
    try {
      setIsLoading(true);
      const res: any = await DashboardController.getExamDate();
      // res is res.data from DefaultController.get
      dispatch(setExamDate(res?.data?.examDate || ""));
    } catch (error) {
      console.log("@Fetch Exam Date Error", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (examDate === null) {
      handleFetchExamDate();
    }
  }, [examDate, handleFetchExamDate]);

  return {
    isLoading,
    examDate,
  };
};
