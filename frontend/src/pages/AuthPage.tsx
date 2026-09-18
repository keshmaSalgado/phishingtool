import { ArrowLeft, ArrowRight, Eye, EyeOff, Shield } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getErrorMessage } from "../api";
import { useAuth } from "../auth";

