import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import axios from "./axios-orders";
import App from "./App";

afterEach(() => {
  vi.restoreAllMocks();
});

test("loads ingredients and updates the price when adding one", async () => {
  vi.spyOn(axios, "get").mockResolvedValue({
    data: { salad: 0, bacon: 0, meat: 0, cheese: 0 },
  });

  render(<App />);

  expect(await screen.findByText("$5.00")).toBeInTheDocument();
  const orderButton = screen.getByRole("button", { name: /order now/i });
  expect(orderButton).toBeDisabled();

  fireEvent.click(screen.getAllByRole("button", { name: "Add" })[0]);

  expect(screen.getByText("$5.30")).toBeInTheDocument();
  expect(orderButton).toBeEnabled();
});

test("shows an error message when ingredients fail to load", async () => {
  vi.spyOn(axios, "get").mockRejectedValue(new Error("network"));

  render(<App />);

  expect(
    await screen.findByText(/ingredients could not be loaded/i)
  ).toBeInTheDocument();
});
