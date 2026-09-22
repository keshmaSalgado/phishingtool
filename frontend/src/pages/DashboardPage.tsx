import { Activity, ArrowRight, ArrowUpRight, CircleAlert, Shield, ShieldCheck, ShieldX, Sparkles, Target } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Area, AreaChart } from "recharts";
import { Link } from "react-router-dom";

import { dashboardApi, getErrorMessage } from "../api";
import type { DashboardStats, HistoryPoint, RiskBucket, Scan } from "../types";
