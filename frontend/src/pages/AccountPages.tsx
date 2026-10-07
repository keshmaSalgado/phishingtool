import { ArrowRight, Bell, CircleHelp, KeyRound, LockKeyhole, LogOut, Mail, Shield, SlidersHorizontal, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../auth";

export function ProfilePage() {
  const { user, signOut } = useAuth();
