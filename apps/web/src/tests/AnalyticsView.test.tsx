/// <reference types="@testing-library/jest-dom" />
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import AnalyticsView from "../pages/AnalyticsView";
import { describe, it, expect, vi, test, beforeEach,  } from "vitest";// Mock Recharts (JSDOM doesn't support SVG measurements well)
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  PieChart: ({ children }: any) => <div>{children}</div>,
  Pie: ({ children }: any) => <div>{children}</div>,
  Cell: () => <div />,
  BarChart: ({ children }: any) => <div>{children}</div>,
  Bar: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />,
  LineChart: ({ children }: any) => <div>{children}</div>,
  Line: () => <div />,
}));

describe("AnalyticsView", () => {
  beforeEach(() => {
    render(<AnalyticsView />);
  });
  
  test("renders page title", () => {
    expect(
      screen.getByText(/At-Risk Students Analytics/i)
    ).toBeInTheDocument();
  });

  test("renders summary cards", () => {
    expect(screen.getByText(/Total Students/i)).toBeInTheDocument();
    expect(screen.getByText(/At Risk/i)).toBeInTheDocument();
    expect(screen.getByText(/Average Score/i)).toBeInTheDocument();
    expect(screen.getByText(/Attendance/i)).toBeInTheDocument();
  });

  test("renders search input", () => {
    expect(
      screen.getByPlaceholderText(/Search by name or ID/i)
    ).toBeInTheDocument();
  });

  test("typing in search works", () => {
    const input = screen.getByPlaceholderText(/Search by name or ID/i);

    fireEvent.change(input, {
      target: { value: "Emma" },
    });

    expect(input).toHaveValue("Emma");
  });

  test("renders filter dropdowns", () => {
    expect(screen.getByText("All Classes")).toBeInTheDocument();
    expect(screen.getByText("Risk Level")).toBeInTheDocument();
    expect(screen.getByText("Attendance")).toBeInTheDocument();
  });

  test("Apply button exists", () => {
    expect(screen.getByRole("button", { name: /Apply/i })).toBeInTheDocument();
  });

  test("Reset button exists", () => {
    expect(screen.getByRole("button", { name: /Reset/i })).toBeInTheDocument();
  });

  test("Refresh button exists", () => {
    expect(
      screen.getByRole("button", { name: /Refresh/i })
    ).toBeInTheDocument();
  });

  test("Export CSV button exists", () => {
    expect(
      screen.getByRole("button", { name: /Export CSV/i })
    ).toBeInTheDocument();
  });

  test("renders charts section", () => {
    expect(screen.getByText(/Risk Distribution/i)).toBeInTheDocument();
    expect(screen.getByText(/Subject Performance/i)).toBeInTheDocument();
    expect(screen.getByText(/Performance Trend/i)).toBeInTheDocument();
  });

  test("renders student table", () => {
    expect(screen.getByText(/At-Risk Students/i)).toBeInTheDocument();
    expect(screen.getByText("Student")).toBeInTheDocument();
    expect(screen.getByText("Attendance")).toBeInTheDocument();
    expect(screen.getByText("Average")).toBeInTheDocument();
    expect(screen.getByText("Risk")).toBeInTheDocument();
  });

  test("pagination buttons render", () => {
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
  });

  test("opens student view modal", () => {
    const buttons = screen.getAllByTitle("View Student");

    fireEvent.click(buttons[0]);

    expect(screen.getByText(/Student Details/i)).toBeInTheDocument();
  });

  test("closes student view modal", () => {
    const buttons = screen.getAllByTitle("View Student");

    fireEvent.click(buttons[0]);

    fireEvent.click(screen.getByText(/Close/i));

    expect(
      screen.queryByText(/Student Details/i)
    ).not.toBeInTheDocument();
  });

  test("opens edit student modal", () => {
    const buttons = screen.getAllByTitle("Edit Student");

    fireEvent.click(buttons[0]);

    expect(screen.getByText(/Edit Student/i)).toBeInTheDocument();
  });

  test("save changes button exists in edit modal", () => {
    const buttons = screen.getAllByTitle("Edit Student");

    fireEvent.click(buttons[0]);

    expect(
      screen.getByRole("button", { name: /Save Changes/i })
    ).toBeInTheDocument();
  });

  test("cancel button exists in edit modal", () => {
    const buttons = screen.getAllByTitle("Edit Student");

    fireEvent.click(buttons[0]);

    expect(
      screen.getByRole("button", { name: /Cancel/i })
    ).toBeInTheDocument();
  });

  test("risk summary card renders", () => {
    expect(screen.getByText(/Risk Summary/i)).toBeInTheDocument();
  });
});