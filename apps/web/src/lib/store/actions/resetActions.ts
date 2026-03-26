import { createAction } from "@reduxjs/toolkit";
import { AppDispatch } from "../index";
import { userLoggedOut } from "../slices/authSlice";
import { clearExams } from "../slices/examsSlice";
import { clearFolders, clearSingleFlashcard } from "../slices/flashCardSlice";
import { clearTumourPracticeSession, clearTumours } from "../slices/tumoursSlice";
import { clearTests } from "../slices/testsSlice";
import { clearDashboardStats } from "../slices/dashboardSlice";

// Root reset action that all slices can listen to
export const resetAllSlices = createAction("root/resetAll");

// Action creator that dispatches all clear actions at once
export const resetStore = (dispatch: AppDispatch) => {
  dispatch(clearDashboardStats());
  dispatch(userLoggedOut());
  dispatch(clearExams());
  dispatch(clearFolders());
  dispatch(clearTumours());
  dispatch(clearTests());
  dispatch(clearSingleFlashcard());
  dispatch(clearTumourPracticeSession());
};
