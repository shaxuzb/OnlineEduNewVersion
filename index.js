import React from "react";
import { registerRootComponent } from "expo";
import App from "./App";
import AppErrorBoundary from "./src/components/system/AppErrorBoundary";
import { installGlobalErrorHandler } from "./src/utils/globalErrorHandler";

// In release builds every console call still crosses into native logging.
// Debug output is dropped there; warnings and errors stay for diagnostics.
if (!__DEV__) {
  const noop = () => {};
  console.log = noop;
  console.info = noop;
  console.debug = noop;
}

installGlobalErrorHandler();

function Root() {
  return (
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}

registerRootComponent(Root);
