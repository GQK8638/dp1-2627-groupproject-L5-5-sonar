import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import Home from "./index";
import useAuth from "../hooks/useAuth";

vi.mock("../hooks/useAuth", () => ({
    default: vi.fn(),
}));

describe("Home", () => {
        beforeEach(() => {
            vi.clearAllMocks();
        });

        test("when user is not authenticated, only displays login button and register link", () => {
            useAuth.mockReturnValue({ jwt: null, roles: [], username: null });

            render(
                <BrowserRouter>
                    <Home />
                </BrowserRouter>
            );

            expect(screen.getByRole("button", { name: /Iniciar sesión/i })).toBeInTheDocument();
            expect(screen.getByRole("link", { name: /Regístrate aquí/i })).toHaveAttribute("href", "/register");

            expect(screen.queryByRole("button", { name: /Crear una partida/i })).not.toBeInTheDocument();
            expect(screen.queryByRole("button", { name: /Unirse a una partida/i })).not.toBeInTheDocument();
            expect(screen.queryByRole("link", { name: /Perfil e historial de partidas/i })).not.toBeInTheDocument();
            expect(screen.queryByRole("link", { name: /Usuarios y lista de partidas/i })).not.toBeInTheDocument();
        });

        test("when user is authenticated, displays full interface: play buttons, profile and social buttons", () => {
            useAuth.mockReturnValue({ jwt: "test-token", roles: ["PLAYER"], username: "player1" });

            render(
                <BrowserRouter>
                    <Home />
                </BrowserRouter>
            );

            expect(screen.getByRole("button", { name: /Crear una partida/i })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: /Unirse a una partida/i })).toBeInTheDocument();

            const profileLink = screen.getByRole("link", { name: /Perfil e historial de partidas/i });
            expect(profileLink).toBeInTheDocument();
            expect(profileLink).toHaveAttribute("href", "/user-hub");

            const socialLink = screen.getByRole("link", { name: /Usuarios y lista de partidas/i });
            expect(socialLink).toBeInTheDocument();
            expect(socialLink).toHaveAttribute("href", "/social-hub");

            expect(screen.queryByRole("button", { name: /Iniciar sesión/i })).not.toBeInTheDocument();
        });
    });
