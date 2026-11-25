import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import useAuth from "../hooks/useAuth";
import PlayerDirectory from "./PlayerDirectory";
import * as communityApi from "../services/community";

vi.mock("../hooks/useAuth");

vi.mock("../services/community", () => ({
    getCommunityUsers: vi.fn(),
    getFriendships: vi.fn(),
    sendFriendRequest: vi.fn(),
}));

describe("PlayerDirectory", () => {
    const mockUsersPage0 = {
        content: [
            { id: 1, username: "DavidCalzado", avatar: "/images/personajes/Amapola.png" },
            { id: 2, username: "LuciaGomez", avatar: null },
            { id: 3, username: "AlvaroRamos", avatar: null },
            { id: 4, username: "MarioPerez", avatar: null },
            { id: 5, username: "SaraFernandez", avatar: null },
            { id: 6, username: "JavierLopez", avatar: null },
        ],
        totalPages: 2,
        totalElements: 8,
        number: 0,
        size: 6,
    };

    const mockUsersPage1 = {
        content: [
            { id: 7, username: "ElenaCastro", avatar: null },
            { id: 8, username: "CarlosRuiz", avatar: null },
        ],
        totalPages: 2,
        totalElements: 8,
        number: 1,
        size: 6,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        useAuth.mockReturnValue({ username: "BYP5449", roles: ["PLAYER"] });
        communityApi.getFriendships.mockResolvedValue([]);
    });

    test("renders header, search bar, and displays list of users with avatars", async () => {
        communityApi.getCommunityUsers.mockResolvedValueOnce(mockUsersPage0);

        render(<PlayerDirectory />);

        expect(screen.getByText("Cargando usuarios…")).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.getByText("DavidCalzado")).toBeInTheDocument();
        });

        expect(screen.getByRole("heading", { name: /Usuarios registrados/i })).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Buscar por nombre de usuario...")).toBeInTheDocument();
        expect(screen.getByText("LuciaGomez")).toBeInTheDocument();
        expect(screen.getByText("JavierLopez")).toBeInTheDocument();

        const avatarImg = screen.getByAltText("Avatar de DavidCalzado");
        expect(avatarImg).toBeInTheDocument();
        expect(avatarImg).toHaveAttribute("src", "/images/personajes/Amapola.png");

        expect(screen.getByText("1 / 2")).toBeInTheDocument();
    });

    test("sends an invitation and shows both pending and received requests", async () => {
        communityApi.getCommunityUsers.mockResolvedValue({
            content: [
                { id: 19, username: "BYP5449" },
                { id: 5, username: "player2" },
                { id: 6, username: "player3" },
            ],
            totalPages: 1,
            totalElements: 3,
        });
        communityApi.getFriendships.mockResolvedValue([
            { sender: "player3", recipient: "BYP5449", status: "PENDING" },
        ]);
        communityApi.sendFriendRequest.mockResolvedValue({
            sender: "BYP5449", recipient: "player2", status: "PENDING",
        });
        const user = userEvent.setup();
        render(<PlayerDirectory />);
        await user.click(await screen.findByText("Solicitudes recibidas (1)"));
        expect(screen.getByText("player3", { selector: "li" })).toHaveTextContent("player3");
        expect(await screen.findByText("BYP5449")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Añadir a BYP5449 como amigo" })).toBeNull();
        await user.click(screen.getByRole("button", { name: "Añadir a player2 como amigo" }));
        expect(communityApi.sendFriendRequest).toHaveBeenCalledWith(5);
        expect(await screen.findByText("Solicitud pendiente")).toBeInTheDocument();
        expect(screen.getByText("Solicitud enviada a player2.")).toBeInTheDocument();
    });

    test("handles search submission and queries backend with search term", async () => {
        communityApi.getCommunityUsers
            .mockResolvedValueOnce(mockUsersPage0)
            .mockResolvedValueOnce({
                content: [{ id: 1, username: "DavidCalzado", avatar: null }],
                totalPages: 1,
                totalElements: 1,
                number: 0,
                size: 6,
            });

        const user = userEvent.setup();
        render(<PlayerDirectory />);

        await waitFor(() => {
            expect(screen.getByText("DavidCalzado")).toBeInTheDocument();
        });

        const searchInput = screen.getByPlaceholderText("Buscar por nombre de usuario...");
        await user.type(searchInput, "David");

        const searchBtn = screen.getByRole("button", { name: "Buscar" });
        await user.click(searchBtn);

        await waitFor(() => {
            expect(communityApi.getCommunityUsers).toHaveBeenLastCalledWith({
                page: 0,
                size: 6,
                search: "David",
            });
        });

        expect(screen.getByText("DavidCalzado")).toBeInTheDocument();
        expect(screen.queryByText("LuciaGomez")).not.toBeInTheDocument();
    });

    test("allows clearing search input", async () => {
        communityApi.getCommunityUsers.mockResolvedValue(mockUsersPage0);

        const user = userEvent.setup();
        render(<PlayerDirectory />);

        await waitFor(() => {
            expect(screen.getByText("DavidCalzado")).toBeInTheDocument();
        });

        const searchInput = screen.getByPlaceholderText("Buscar por nombre de usuario...");
        await user.type(searchInput, "David");

        const clearBtn = screen.getByRole("button", { name: "Limpiar búsqueda" });
        await user.click(clearBtn);

        expect(searchInput).toHaveValue("");
    });

    test("handles pagination next and previous controls", async () => {
        communityApi.getCommunityUsers
            .mockResolvedValueOnce(mockUsersPage0)
            .mockResolvedValueOnce(mockUsersPage1);

        const user = userEvent.setup();
        render(<PlayerDirectory />);

        await waitFor(() => {
            expect(screen.getByText("DavidCalzado")).toBeInTheDocument();
        });

        const nextBtn = screen.getByRole("button", { name: "Página siguiente" });
        expect(nextBtn).toBeEnabled();

        const prevBtn = screen.getByRole("button", { name: "Página anterior" });
        expect(prevBtn).toBeDisabled();

        await user.click(nextBtn);

        await waitFor(() => {
            expect(communityApi.getCommunityUsers).toHaveBeenLastCalledWith({
                page: 1,
                size: 6,
                search: "",
            });
        });

        await waitFor(() => {
            expect(screen.getByText("ElenaCastro")).toBeInTheDocument();
        });
        expect(screen.getByText("2 / 2")).toBeInTheDocument();
        expect(nextBtn).toBeDisabled();
        expect(prevBtn).toBeEnabled();
    });

    test("shows empty message when no users match search", async () => {
        communityApi.getCommunityUsers.mockResolvedValueOnce({
            content: [],
            totalPages: 1,
            totalElements: 0,
            number: 0,
            size: 6,
        });

        render(<PlayerDirectory />);

        await waitFor(() => {
            expect(screen.getByText("No hay usuarios registrados disponibles.")).toBeInTheDocument();
        });
    });

    test("shows error message when request fails", async () => {
        communityApi.getCommunityUsers.mockRejectedValueOnce(new Error("Network Error"));

        render(<PlayerDirectory />);

        await waitFor(() => {
            expect(
                screen.getByText("No se ha podido cargar el listado de usuarios. Inténtalo de nuevo más tarde.")
            ).toBeInTheDocument();
        });
    });
});
