import { describe, it, expect, beforeEach } from "vitest";
import { useUserStore } from "@/store/user";
import { type User } from "@/types";

// Mock user data
const mockUser: User = {
  id: "1",
  name: "Juan Pérez",
  email: "juan@example.com",
  creation_timestamp: new Date("2025-01-01T00:00:00.000Z"),
  profile_image: "https://example.com/profile.jpg",
  onboarding_completed: true,
};
describe("useUserStore", () => {
  beforeEach(() => {
    // Clean store for each test
    useUserStore.getState().deleteUser();
  });

  it("debe tener un estado inicial correcto", () => {
    const { user } = useUserStore.getState();
    expect(user).toBeNull();
  });

  it("debe establecer un usuario correctamente", () => {
    const { setUser } = useUserStore.getState();

    setUser(mockUser);

    const { user } = useUserStore.getState();
    expect(user).toEqual(mockUser);
  });

  it("debe eliminar un usuario correctamente", () => {
    const { setUser, deleteUser } = useUserStore.getState();

    // Set initial user
    setUser(mockUser);
    expect(useUserStore.getState().user).toEqual(mockUser);

    // Delete user
    deleteUser();
    expect(useUserStore.getState().user).toBeNull();
  });

  it("debe actualizar el usuario cuando se establece uno nuevo", () => {
    const { setUser } = useUserStore.getState();

    // Set initial user
    setUser(mockUser);

    // Create new user
    const newUser: User = {
      ...mockUser,
      id: "2",
      name: "María García",
      email: "maria@example.com",
    };

    setUser(newUser);

    const { user } = useUserStore.getState();
    expect(user).toEqual(newUser);
    expect(user?.name).toBe("María García");
  });
});
