import { toast, Id } from "react-toastify";

class ToastController {
  private ACTIVE_LOADING_ID: Id | null = null;

  static success(message: string) {
    toast.success(message);
  }
  static info(message: string) {
    toast.info(message);
  }
  static error(message: string) {
    toast.error(message);
  }
  static warning(message: string) {
    toast.warn(message);
  }

  showProcessing(message: string = `Processing...`) {
    this.ACTIVE_LOADING_ID = toast.loading(message);
  }
  setProcessingMessage(message: string) {
    if (this.ACTIVE_LOADING_ID !== null) {
      toast.update(this.ACTIVE_LOADING_ID, { render: message });
    }
  }
  endProcessing() {
    if (this.ACTIVE_LOADING_ID !== null) {
      toast.dismiss(this.ACTIVE_LOADING_ID);
      this.ACTIVE_LOADING_ID = null;
    }
  }
  endProcessingWithSuccess(message: string) {
    if (this.ACTIVE_LOADING_ID !== null) {
      toast.update(this.ACTIVE_LOADING_ID, {
        type: "success",
        render: message,
        isLoading: false,
        autoClose: 5000,
        closeButton: true,
      });
      this.ACTIVE_LOADING_ID = null;
    }
  }
  endProcessingWithError(message: string) {
    if (this.ACTIVE_LOADING_ID !== null) {
      toast.update(this.ACTIVE_LOADING_ID, {
        type: "error",
        render: message,
        isLoading: false,
        autoClose: 5000,
        closeButton: true,
      });
      this.ACTIVE_LOADING_ID = null;
    }
  }
}
export default ToastController;
