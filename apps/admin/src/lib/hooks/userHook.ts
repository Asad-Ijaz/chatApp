import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUsers, setMetrics, setExamDate } from "../store/Slices/UserSlice";
import UserController from "../controllers/userController";

export const useUsers = (newQueryParams: any) => {
  const stateData = useSelector((state: any) => state?.User?.users);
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
      const res: any = await UserController.getUsers(newQueryParams);
console.log(res,'res')
      dispatch(
        setUsers({
          users: res  || [],
          // totalPages: res?.pagination?.totalPages || 1,
          // queryParams: newQueryParams || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  useEffect(() => {
    if (queryParamsString !== prevQueryParamsRef.current) {
      prevQueryParamsRef.current = queryParamsString;

      if (
        !stateData?.users?.length ||
        queryParamsString !== stateQueryParamsString
      ) {
        handleFetchData();
      }
    }
  }, [
    queryParamsString,
    stateQueryParamsString,
    stateData?.users?.length,
    handleFetchData,
  ]);

  return {
    isLoading,
    users: stateData?.users || [],
    pagination: { totalPages: stateData?.totalPages || 1 },
  };
};

 