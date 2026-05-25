import { createContext, useEffect, useState } from "react";
import {
  isLoading as isLoadingService,
  subscribeLoadingChange,
} from "../services/loadingService";

export const LoadingContext = createContext({
  isLoading: false,
});

export function LoadingProvider({ children }) {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(isLoadingService());
    const unsubscribe = subscribeLoadingChange(setIsLoading);
    return unsubscribe;
  }, []);

  return (
    <LoadingContext.Provider value={{ isLoading }}>
      {children}
    </LoadingContext.Provider>
  );
}
