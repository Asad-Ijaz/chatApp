"use client";

import NextTopLoader from "nextjs-toploader";
import { Provider } from "react-redux";
import App from "./appProvider";
import store from "../../lib/store";
import { AppTourProvider } from "../../contexts/AppTourContext";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Provider store={store}>
      <NextTopLoader
        showSpinner={false}
        color="#317DF4"
        height={5}
        easing="ease"
        speed={200}
        shadow="0 0 10px #317DF4,0 0 5px #317DF4"
        crawl={true}
        crawlSpeed={200}
        initialPosition={0.08}
      />
      {/* <AppTourProvider> */}
      <App>{children}</App>
      {/* </AppTourProvider> */}
    </Provider>
  );
};
export default Layout;
