import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, test, vi } from "vitest";
import UserHub from "./UserHub";
import useAuth from "../hooks/useAuth";
import api from "../services/api";

vi.mock("../hooks/useAuth", () => ({ default: vi.fn(() => ({ roles: [], username: null })) }));
vi.mock("../services/api", () => ({ default: { get: vi.fn() } }));

vi.mock("../profile/Profile", () => ({
    default: () => <div data-testid="profile-section">Sección de Perfil</div>,
}));

vi.mock("../game/GameHistory", () => ({
    default: () => <div data-testid="history-section">Sección de Historial de partidas</div>,
}));

describe("UserHub", () => {
    test("renders header, back link, profile tab and switches to history tab on click", async () => {
        const user = userEvent.setup();
        render(
            <MemoryRouter initialEntries={["/user-hub"]}>
                <Routes>
                    <Route path="/user-hub" element={<UserHub />} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByRole("link", { name: /Menú principal/i })).toHaveAttribute("href", "/");

        const profileTab = screen.getByRole("tab", { name: /Perfil/i });
        const historyTab = screen.getByRole("tab", { name: /Historial de partidas/i });

        expect(profileTab).toHaveAttribute("aria-selected", "true");
        expect(historyTab).toHaveAttribute("aria-selected", "false");
        expect(screen.getByTestId("profile-section")).toBeInTheDocument();
        expect(screen.queryByTestId("history-section")).not.toBeInTheDocument();

        await user.click(historyTab);

        expect(profileTab).toHaveAttribute("aria-selected", "false");
        expect(historyTab).toHaveAttribute("aria-selected", "true");
        expect(screen.getByTestId("history-section")).toBeInTheDocument();
        expect(screen.queryByTestId("profile-section")).not.toBeInTheDocument();
    });

    test("loads directly into history tab when query param ?tab=history is passed", () => {
        render(
            <MemoryRouter initialEntries={["/user-hub?tab=history"]}>
                <Routes>
                    <Route path="/user-hub" element={<UserHub />} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByTestId("history-section")).toBeInTheDocument();
    });
});

test("Nico puede abrir Logros y consultar el detalle de una tarjeta", async () => {
    useAuth.mockReturnValue({ roles: ["PLAYER"], username: "BYP5449" });
    api.get.mockResolvedValueOnce({ data: [{
        id: 3, name: "Caso resuelto", description: "Resuelve tu primer misterio.",
        metric: "GAMES_WON", threshold: 1,
    }] });
    const user = userEvent.setup();
    render(<MemoryRouter><UserHub /></MemoryRouter>);

    await user.click(screen.getByRole("tab", { name: "Logros" }));
    expect(await screen.findByText("Partidas ganadas · 1")).toBeVisible();
    const card = screen.getByText("Caso resuelto");
    await user.click(card);
    expect(screen.getByText("Resuelve tu primer misterio.")).toBeVisible();
    expect(api.get).toHaveBeenCalledWith("/achievements", expect.any(Object));
});

test("informa al jugador cuando el catálogo está vacío", async () => {
    useAuth.mockReturnValue({ roles: ["PLAYER"], username: "BYP5449" });
    api.get.mockResolvedValueOnce({ data: [] });
    render(<MemoryRouter initialEntries={["/user-hub?tab=achievements"]}><UserHub /></MemoryRouter>);
    expect(await screen.findByText("Todavía no hay logros disponibles.")).toBeVisible();
});

test("informa del error si falla la consulta", async () => {
    useAuth.mockReturnValue({ roles: ["PLAYER"], username: "BYP5449" });
    api.get.mockRejectedValueOnce(new Error("offline"));
    render(<MemoryRouter initialEntries={["/user-hub?tab=achievements"]}><UserHub /></MemoryRouter>);
    expect(await screen.findByRole("alert")).toHaveTextContent("No se ha podido cargar");
});

test("la pestaña de logros solo está disponible para jugadores", () => {
    useAuth.mockReturnValue({ roles: ["ADMIN"], username: "admin" });
    render(<MemoryRouter initialEntries={["/user-hub?tab=achievements"]}><UserHub /></MemoryRouter>);
    expect(screen.queryByRole("tab", { name: "Logros" })).toBeNull();
    expect(screen.getByTestId("profile-section")).toBeVisible();
});
