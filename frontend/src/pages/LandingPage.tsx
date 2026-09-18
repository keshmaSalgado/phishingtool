import { ArrowRight, ChevronRight, Fingerprint, LockKeyhole, Radar, Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../auth";

const capabilities = [
  { icon: Radar, title: "Static URL analysis", text: "Inspect URL structure without opening the destination or exposing your network." },
  { icon: Fingerprint, title: "Explainable signals", text: "See the URL characteristics behind every score, in plain language." },
  { icon: LockKeyhole, title: "Private by default", text: "External reputation checks are optional and require a deliberate confirmation." },
];

export default function LandingPage() {
  const [url, setUrl] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const motionDuration = reduceMotion ? 0 : 0.45;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
