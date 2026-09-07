import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { authApi, getErrorMessage } from "./api";
import type { User } from "./types";

interface AuthContextValue {
  user: User | null;
