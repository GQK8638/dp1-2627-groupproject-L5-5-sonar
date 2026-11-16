import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, test, vi } from "vitest";
import SocialHub from "./SocialHub";

vi.mock("../community/PlayerDirectory", () => ({
    default: () => <div data-testid="community-section">Sección de Usuarios</div>,
}));

vi.mock("../admin/games/ActiveGamesAdmin", () => ({
    default: () => <div data-testid="active-games-section">Sección de Lista de partidas</div>,
}));

describe("SocialHub", () => {
    test("renders header, back link, users tab and switches to games tab on click", async () => {
        const user = userEvent.setup();
        render(
            <MemoryRouter initialEntries={["/social-hub"]}>
                <Routes>
                    <Route path="/social-hub" element={<SocialHub />} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByRole("link", { name: /Menú principal/i })).toHaveAttribute("href", "/");

        const usersTab = screen.getByRole("tab", { name: /Usuarios/i });
        const gamesTab = screen.getByRole("tab", { name: /Lista de partidas/i });

        expect(usersTab).toHaveAttribute("aria-selected", "true");
        expect(gamesTab).toHaveAttribute("aria-selected", "false");
        expect(screen.getByTestId("community-section")).toBeInTheDocument();
        expect(screen.queryByTestId("active-games-section")).not.toBeInTheDocument();

        await user.click(gamesTab);

        expect(usersTab).toHaveAttribute("aria-selected", "false");
        expect(gamesTab).toHaveAttribute("aria-selected", "true");
        expect(screen.getByTestId("active-games-section")).toBeInTheDocument();
        expect(screen.queryByTestId("community-section")).not.toBeInTheDocument();
    });

    test("loads directly into games tab when query param ?tab=games is passed", () => {
        render(
            <MemoryRouter initialEntries={["/social-hub?tab=games"]}>
                <Routes>
                    <Route path="/social-hub" element={<SocialHub />} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByTestId("active-games-section")).toBeInTheDocument();
    });
});
