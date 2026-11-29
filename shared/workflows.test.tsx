// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test } from "vitest"
import { App as Review } from "../review/App"

beforeEach(() => localStorage.clear())
afterEach(cleanup)

test("response review validates and persists a flagged decision, then clears its dispute", () => {
  const { unmount } = render(<Review />)
  fireEvent.click(screen.getByRole("button", { name: "Save final decision" }))
  expect(screen.getByRole("alert").textContent).toBe("Select a verdict.")
  fireEvent.click(screen.getByRole("radio", { name: "Neither" }))
  fireEvent.click(screen.getByRole("button", { name: "Save final decision" }))
  expect(screen.getByRole("alert").textContent).toContain("Add a note")
  fireEvent.click(screen.getByRole("checkbox", { name: "Unsupported claim" }))
  fireEvent.change(screen.getByRole("textbox", { name: /Review note/ }), { target: { value: "Delivery needs clarification." } })
  fireEvent.click(screen.getByRole("button", { name: "Save final decision" }))
  expect(screen.getByText("1 of 3 reviewed")).toBeTruthy()
  unmount()
  render(<Review />)
  expect((screen.getByRole("checkbox", { name: "Unsupported claim" }) as HTMLInputElement).checked).toBe(true)
  fireEvent.click(screen.getByRole("button", { name: "Disputed" }))
  expect(screen.queryByRole("button", { name: /Shipping estimate/ })).toBeNull()
  expect(screen.getByRole("button", { name: /Password help/ })).toBeTruthy()
  expect(screen.queryByRole("button", { name: /Return conditions/ })).toBeNull()
})
