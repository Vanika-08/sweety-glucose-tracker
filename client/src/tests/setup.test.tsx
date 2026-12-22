import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

function TestComponent() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h1>Sweety Glucose Tracker</h1>

      <p>Count: {count}</p>

      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

describe("Frontend testing environment", () => {
  it("should render a React component", () => {
    render(<TestComponent />);

    expect(
      screen.getByRole("heading", {
        name: "Sweety Glucose Tracker",
      })
    ).toBeInTheDocument();
  });

  it("should handle user interactions", async () => {
    const user = userEvent.setup();

    render(<TestComponent />);

    await user.click(
      screen.getByRole("button", {
        name: "Increment",
      })
    );

    expect(
      screen.getByText("Count: 1")
    ).toBeInTheDocument();
  });

  it("should support browser local storage", () => {
    localStorage.setItem("test_key", "test_value");

    expect(localStorage.getItem("test_key"))
      .toBe("test_value");
  });
});
