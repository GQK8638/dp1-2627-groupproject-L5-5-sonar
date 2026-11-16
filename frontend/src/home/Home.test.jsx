import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, expect, test } from "vitest";
import Home from "./index";

describe("Home", () => {
    test("renders play buttons and flanking profile and social action buttons", () => {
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
    });
});
