import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Home from "./index";
import useAuth from "../hooks/useAuth";
import { getFriendsPresence } from "../services/community";

vi.mock("../services/api", () => ({ default: { get: vi.fn().mockResolvedValue({ data: [] }) } }));

vi.mock("../services/community", () => ({
    getFriendsPresence: vi.fn(),
    PRESENCE_INTERVAL_MS: 30_000,
}));

vi.mock("../hooks/useAuth", () => ({
    default: vi.fn(),
}));

describe("Home", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        getFriendsPresence.mockResolvedValue([]);
    });

    afterEach(() => vi.useRealTimers());

    test("when user is not authenticated, only displays login button and register link", () => {
        useAuth.mockReturnValue({ jwt: null, roles: [], username: null });

        render(
            <BrowserRouter>
                <Home />
            </BrowserRouter>
        );

        expect(screen.getByRole("button", { name: /Iniciar sesión/i })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Regístrate aquí/i })).toHaveAttribute("href", "/register");

        expect(screen.queryByRole("button", { name: /^Crear partida$/i })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Unirse/i })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /Gestionar perfil/i })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /Menú social/i })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Invitaciones/ })).toBeNull();
        expect(getFriendsPresence).not.toHaveBeenCalled();
    });

    test("when user is authenticated, displays two-column card and bottom capsule nav", async () => {
        useAuth.mockReturnValue({ jwt: "test-token", roles: ["PLAYER"], username: "player1" });

        render(
            <BrowserRouter>
                <Home />
            </BrowserRouter>
        );

        expect(screen.getByRole("heading", { name: /Crear partida/i })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: /Unirse a partida/i })).toBeInTheDocument();

        expect(await screen.findByRole("button", { name: "Amigos en línea (0)" })).toBeVisible();
        const createGameBtn = screen.getByRole("button", { name: /^Crear partida$/i });
        expect(createGameBtn).toBeInTheDocument();
        expect(createGameBtn.closest("a")).toHaveAttribute("href", "/create-game");

        const joinGameBtn = screen.getByRole("button", { name: /^Unirse/i });
        expect(joinGameBtn).toBeInTheDocument();
        expect(joinGameBtn.closest("a")).toHaveAttribute("href", "/join-game");

        const profileCapsule = screen.getByRole("link", { name: /Gestionar perfil/i });
        expect(profileCapsule).toBeInTheDocument();
        expect(profileCapsule).toHaveAttribute("href", "/user-hub");

        const socialCapsule = screen.getByRole("link", { name: /Menú social/i });
        expect(socialCapsule).toBeInTheDocument();
        expect(socialCapsule).toHaveAttribute("href", "/social-hub");

        const logoutCapsule = screen.getByRole("link", { name: /Cerrar sesión/i });
        expect(logoutCapsule).toBeInTheDocument();
        expect(logoutCapsule).toHaveAttribute("href", "/logout");

        expect(screen.queryByRole("button", { name: /Iniciar sesión/i })).not.toBeInTheDocument();
    });

    test("shows accepted friends, refreshes their status and closes the panel", async () => {
        vi.useFakeTimers();
        useAuth.mockReturnValue({ jwt: "test-token", roles: ["PLAYER"], username: "BYP5449" });
        const online = { username: "NicoAmigo", online: true };
        const offline = { username: "NicoPrueba", online: false };
        getFriendsPresence.mockResolvedValue([online, offline]);
        await act(async () => { render(<BrowserRouter><Home /></BrowserRouter>); });
        const trigger = screen.getByRole("button", { name: "Amigos en línea (1)" });
        await act(async () => { fireEvent.click(trigger); });
        const panel = screen.getByRole("region", { name: "Mis amigos" });
        expect(within(panel).getByText("NicoAmigo").closest("li")).toHaveTextContent("En línea");
        expect(within(panel).getByText("NicoPrueba").closest("li")).toHaveTextContent("Desconectado");
        getFriendsPresence.mockResolvedValue([{ ...online, online: false }, offline]);
        await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
        expect(trigger).toHaveTextContent("Amigos en línea (0)");
        expect(within(panel).getAllByText("Desconectado")).toHaveLength(2);
        await act(async () => { fireEvent.click(within(panel).getByRole("button", { name: "Cerrar" })); });
        expect(panel).not.toBeVisible();
        expect(trigger).toHaveFocus();
    });

    test("distinguishes a failed lookup from an empty friends list", async () => {
        useAuth.mockReturnValue({ jwt: "test-token", roles: ["PLAYER"], username: "BYP5449" });
        getFriendsPresence.mockRejectedValue(new Error("offline"));
        render(<BrowserRouter><Home /></BrowserRouter>);
        const trigger = screen.getByRole("button", { name: "Amigos en línea" });
        fireEvent.click(trigger);
        expect(await screen.findByRole("alert")).toBeVisible();
        expect(trigger).not.toHaveTextContent("(0)");
        fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
        getFriendsPresence.mockResolvedValue([]);
        fireEvent.click(trigger);
        expect(await screen.findByText("Todavía no tienes amigos.")).toBeVisible();
        expect(trigger).toHaveTextContent("(0)");
    });

    test("keeps presence private on the admin home", () => {
        useAuth.mockReturnValue({ jwt: "test-token", roles: ["ADMIN"], username: "admin1" });
        render(<BrowserRouter><Home /></BrowserRouter>);
        expect(screen.queryByRole("button", { name: /Amigos en línea/ })).toBeNull();
        expect(screen.queryByRole("button", { name: /Invitaciones/ })).toBeNull();
        expect(getFriendsPresence).not.toHaveBeenCalled();
    });
});
