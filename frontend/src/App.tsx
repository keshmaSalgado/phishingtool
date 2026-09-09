import { lazy, Suspense } from "react";
import { Activity } from "lucide-react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth";
import AppShell from "./components/AppShell";

