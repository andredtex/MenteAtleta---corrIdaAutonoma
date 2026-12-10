import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { IntervalsDemo } from "../components/intervals-demo";

it("guides a new user through simulated import and optional heart-rate update", () => {
  render(<IntervalsDemo />);
  expect(screen.getByRole("link", { name: "Criar conta grátis no Intervals.icu" })).toHaveAttribute("href", "https://intervals.icu/signup");
  fireEvent.click(screen.getByRole("button", { name: "Simular criação de conta" }));
  fireEvent.click(screen.getByRole("button", { name: "Simular conexão" }));
  fireEvent.change(screen.getByLabelText("Segunda-feira da semana de treino"), { target: { value: "2026-12-14" } });
  const confirm = screen.getByRole("checkbox", { name: /Conferi/ });
  const heartRate = screen.getByRole("checkbox", { name: /Atualizar a FCmáx/ });
  const submit = screen.getByRole("button", { name: "Importar no calendário de demonstração" });
  expect(submit).toBeDisabled();
  expect(heartRate).not.toBeChecked();
  fireEvent.click(confirm);
  fireEvent.click(submit);
  expect(screen.getAllByText(/· Importado/)).toHaveLength(3);
  expect(screen.getByText("FCmáx de corrida: configuração original")).toBeInTheDocument();
  fireEvent.click(heartRate);
  fireEvent.click(confirm);
  fireEvent.click(submit);
  expect(screen.getAllByText(/Já estava no calendário/)).toHaveLength(3);
  expect(screen.getByText("FCmáx de corrida: 167 bpm")).toBeInTheDocument();
});
