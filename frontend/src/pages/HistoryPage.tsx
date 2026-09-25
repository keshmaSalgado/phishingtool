import { ArrowDownUp, ArrowRight, CalendarDays, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getErrorMessage, scannerApi } from "../api";
import type { Scan, ScanHistory } from "../types";

