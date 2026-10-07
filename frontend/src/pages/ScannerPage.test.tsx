import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const { scanMock } = vi.hoisted(() => ({ scanMock: vi.fn() }));
vi.mock("../api", () => ({
  scannerApi: { scan: scanMock },
  getErrorMessage: () => "Request failed",
}));

import ScannerPage from "./ScannerPage";

describe("ScannerPage", () => {
  beforeEach(() => {
    scanMock.mockReset();
