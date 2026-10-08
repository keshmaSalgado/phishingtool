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
  });

  it("submits the URL to the static scan API and opens its report", async () => {
    scanMock.mockResolvedValue({ id: "scan-123" });
    render(
      <MemoryRouter initialEntries={["/app/scanner"]}>
        <Routes>
          <Route path="/app/scanner" element={<ScannerPage />} />
          <Route path="/app/scan/:scanId" element={<p>Report opened</p>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Website URL"), {
      target: { value: "https://example.com/login" },
    });
    fireEvent.click(screen.getByRole("button", { name: /scan url/i }));

    await waitFor(() => expect(scanMock).toHaveBeenCalledWith("https://example.com/login"));
    expect(await screen.findByText("Report opened")).toBeTruthy();
  });
});
