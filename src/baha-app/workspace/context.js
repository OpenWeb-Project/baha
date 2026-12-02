import { readValue, writeValue } from "../storage";
import { createContext, useContext, useEffect, useState } from "react";

export function useLocal(key, initial) {
  const [state, setState] = useState(() => readValue("ws:" + key, initial));
  useEffect(() => {
    writeValue("ws:" + key, state);
  }, [key, state]);
  return [state, setState];
}
export const WorkspaceContext = createContext(null);
export const useSpace = () => useContext(WorkspaceContext);
