import "./App.css";
import "./services/axiosConfig";

import AppRoutes from "./routes";
import { BrowserRouter } from "react-router-dom";
import LoadingOverlay from "./components/LoadingOverlay";
import { LoadingProvider } from "./context/LoadingProvider";

function App() {
  return (
    <LoadingProvider>
      <BrowserRouter>
        <AppRoutes />
        <LoadingOverlay />
      </BrowserRouter>
    </LoadingProvider>
  );
}

export default App;
