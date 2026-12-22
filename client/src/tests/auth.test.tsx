import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";

const { loginMock, signupMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  signupMock: vi.fn(),
}));

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({
    login: loginMock,
    signup: signupMock,
  }),
}));

function renderAuthPage(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={<h1>Dashboard</h1>}
        />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  loginMock.mockReset();
  signupMock.mockReset();

  loginMock.mockResolvedValue(undefined);
  signupMock.mockResolvedValue(undefined);
});

describe("Login Page", () => {
  it("should render the login form", () => {
    renderAuthPage("/login");

    expect(
      screen.getByRole("heading", { name: "Welcome back" })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Email address")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Password", { exact: true })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Sign in" })
    ).toBeInTheDocument();
  });

  it("should validate empty login fields", async () => {
    const user = userEvent.setup();

    renderAuthPage("/login");

    await user.click(
      screen.getByRole("button", { name: "Sign in" })
    );

    await waitFor(() => {
      expect(
        screen.getByLabelText("Email address")
      ).toHaveAttribute("aria-invalid", "true");

      expect(
        screen.getByLabelText("Password", { exact: true })
      ).toHaveAttribute("aria-invalid", "true");
    });

    expect(loginMock).not.toHaveBeenCalled();
  });

  it("should reject an invalid email", async () => {
    const user = userEvent.setup();

    renderAuthPage("/login");

    await user.type(
      screen.getByLabelText("Email address"),
      "invalid-email"
    );

    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      "Test@12345"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign in" })
    );

    await waitFor(() => {
      expect(
        screen.getByLabelText("Email address")
      ).toHaveAttribute("aria-invalid", "true");
    });

    expect(loginMock).not.toHaveBeenCalled();
  });

  it("should login and navigate to the dashboard", async () => {
    const user = userEvent.setup();

    renderAuthPage("/login");

    await user.type(
      screen.getByLabelText("Email address"),
      "demo@example.com"
    );

    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      "Demo@12345"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign in" })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Dashboard",
      })
    ).toBeInTheDocument();

    expect(loginMock).toHaveBeenCalledWith({
      email: "demo@example.com",
      password: "Demo@12345",
    });
  });

  it("should display an authentication error", async () => {
    const user = userEvent.setup();

    loginMock.mockRejectedValueOnce(
      new Error("Invalid email or password")
    );

    renderAuthPage("/login");

    await user.type(
      screen.getByLabelText("Email address"),
      "demo@example.com"
    );

    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      "Wrong@12345"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign in" })
    );

    expect(
      await screen.findByText("Invalid email or password")
    ).toBeInTheDocument();
  });

  it("should navigate to the signup page", async () => {
    const user = userEvent.setup();

    renderAuthPage("/login");

    await user.click(
      screen.getByRole("link", { name: "Create account" })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Create your account",
      })
    ).toBeInTheDocument();
  });
});

describe("Signup Page", () => {
  it("should render the signup form", () => {
    renderAuthPage("/signup");

    expect(
      screen.getByLabelText("Full name")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Email address")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Password", { exact: true })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Confirm password")
    ).toBeInTheDocument();
  });

  it("should validate empty signup fields", async () => {
    const user = userEvent.setup();

    renderAuthPage("/signup");

    await user.click(
      screen.getByRole("button", { name: "Create account" })
    );

    await waitFor(() => {
      expect(
        screen.getByLabelText("Full name")
      ).toHaveAttribute("aria-invalid", "true");

      expect(
        screen.getByLabelText("Email address")
      ).toHaveAttribute("aria-invalid", "true");
    });

    expect(signupMock).not.toHaveBeenCalled();
  });

  it("should reject mismatched passwords", async () => {
    const user = userEvent.setup();

    renderAuthPage("/signup");

    await user.type(
      screen.getByLabelText("Full name"),
      "Test User"
    );

    await user.type(
      screen.getByLabelText("Email address"),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      "Test@12345"
    );

    await user.type(
      screen.getByLabelText("Confirm password"),
      "Different@123"
    );

    await user.click(
      screen.getByRole("button", { name: "Create account" })
    );

    await waitFor(() => {
      expect(
        screen.getByLabelText("Confirm password")
      ).toHaveAttribute("aria-invalid", "true");
    });

    expect(signupMock).not.toHaveBeenCalled();
  });

  it("should register and navigate to the dashboard", async () => {
    const user = userEvent.setup();

    renderAuthPage("/signup");

    await user.type(
      screen.getByLabelText("Full name"),
      "Test User"
    );

    await user.type(
      screen.getByLabelText("Email address"),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      "Test@12345"
    );

    await user.type(
      screen.getByLabelText("Confirm password"),
      "Test@12345"
    );

    await user.click(
      screen.getByRole("button", { name: "Create account" })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Dashboard",
      })
    ).toBeInTheDocument();

    expect(signupMock).toHaveBeenCalledWith({
      name: "Test User",
      email: "test@example.com",
      password: "Test@12345",
    });
  });

  it("should display a registration error", async () => {
    const user = userEvent.setup();

    signupMock.mockRejectedValueOnce(
      new Error("Email already registered")
    );

    renderAuthPage("/signup");

    await user.type(
      screen.getByLabelText("Full name"),
      "Test User"
    );

    await user.type(
      screen.getByLabelText("Email address"),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      "Test@12345"
    );

    await user.type(
      screen.getByLabelText("Confirm password"),
      "Test@12345"
    );

    await user.click(
      screen.getByRole("button", { name: "Create account" })
    );

    expect(
      await screen.findByText("Email already registered")
    ).toBeInTheDocument();
  });

  it("should navigate back to the login page", async () => {
    const user = userEvent.setup();

    renderAuthPage("/signup");

    await user.click(
      screen.getByRole("link", { name: "Sign in" })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
  });
});
