import { useContext } from "react";
import { AuthContext } from "../context/authContexto";

export function useAuth() {
  return useContext(AuthContext);
}