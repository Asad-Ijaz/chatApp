import { apiClient } from "../config/api.confi";

class DefaultController {
  static getUrlParams(params: any) {
    const paramsCopy = { ...params }; // Create a shallow copy
    for (let key in paramsCopy) {
      if (Array.isArray(paramsCopy[key])) {
        if (
          typeof paramsCopy[key][0] === "object" &&
          paramsCopy[key][0] !== null
        ) {
          paramsCopy[key] = paramsCopy[key].map((item) => item._id);
        }
        paramsCopy[key] = paramsCopy[key].join(",");
      }
    }
    return new URLSearchParams(paramsCopy).toString();
  }
  static get(url: any, queryParams = {}) {
    return new Promise((resolve, reject) => {
      const queryString = this.getUrlParams(queryParams);
      const separator = url.includes("?") ? "&" : "?";
      apiClient({
        url: `${url}${queryString ? `${separator}${queryString}` : ""}`,
        method: "GET",
      })
        .then((res) => {
          console.log(res, `@GET::${url}`);
          if (
            res?.data?.success ||
            (res?.data?.status === 200 && res?.data?.data) ||
            (res?.status === 200 && res?.data?.data)
          ) {
            resolve(res?.data?.data);
            console.log(res?.data, `@API::${url}`);
          } else {
            reject(res?.data?.error?.message);
            console.log(res?.data, `@API::${url}`);
          }
        })
        .catch(() => {
          reject("Network Error");
        });
    });
  }

  static post(url: string, data: any) {
    return new Promise((resolve, reject) => {
      apiClient({
        url,
        method: "POST",
        data,
      })
        .then((res) => {
          console.log("Full response:", res, `@API::${url}`);
          // Check for success in multiple ways
          if (
            res?.data?.success ||
            (res?.data?.status === 200 && res?.data?.data) ||
            (res?.status === 200 && res?.data?.data)
          ) {
            const responseData = res?.data;
            console.log("Resolving with data:", responseData);
            resolve(responseData);
            console.log(res?.data, `@API::${url}`);
          } else {
            const errorMsg =
              res?.data?.error?.message ||
              res?.data?.message ||
              "Request failed";
            console.log("Rejecting with:", errorMsg);
            reject(errorMsg);
            console.log(res?.data, `@API::${url}`);
          }
        })
        .catch((error) => {
          console.error("API Error:", error);
          reject(
            error?.response?.data?.message || error?.message || "Network Error"
          );
        });
    });
  }

  static put(url: string, data: any) {
    return new Promise((resolve, reject) => {
      apiClient({
        url,
        method: "PUT",
        data,
      })
        .then((res) => {
          if (
            res?.data?.success ||
            (res?.data?.status === 200 && res?.data?.data) ||
            res?.status === 200
          ) {
            console.log(res?.data, "@API::PUT::res data");
            resolve(res?.data);
            console.log(res?.data, `@API::${url}`);
          } else {
            reject(res?.data?.error?.message);
            console.log(res?.data, `@API::${url}`);
          }
        })
        .catch(() => {
          reject("Network Error");
        });
    });
  }
  static delete(url: string) {
    return new Promise((resolve, reject) => {
      apiClient({
        url,
        method: "Delete",
      })
        .then((res) => {
          if (
            res?.data?.success ||
            (res?.data?.status === 200 && res?.data?.data) ||
            res?.status === 200
          ) {
            resolve(res?.data);
            console.log(res?.data, `@API::${url}`);
          } else {
            const errorMsg =
              res?.data?.error?.message ||
              res?.data?.message ||
              "Request failed";
            console.log("Rejecting with:", errorMsg);
            reject(errorMsg);
            console.log(res?.data, `@API::${url}`);
          }
        })
        .catch((error) => {
          console.error("API Error:", error);
          reject(
            error?.response?.data?.message || error?.message || "Network Error"
          );
        });
    });
  }
  static patch(url: string, data: any) {
    return new Promise((resolve, reject) => {
      apiClient({
        url,
        method: "PATCH",
        data,
      })
        .then((res) => {
          if (res?.data?.success) {
            resolve(res?.data?.data);
            console.log(res?.data, `@API::${url}`);
          } else {
            reject(res?.data?.error?.message);
            console.log(res?.data, `@API::${url}`);
          }
        })
        .catch(() => {
          reject("Network Error");
        });
    });
  }
}

export default DefaultController;
